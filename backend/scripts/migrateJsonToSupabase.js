import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data');
const VARIATIONS_FILE = path.join(DATA_DIR, 'variations.json');
const CATEGORIES_META_FILE = path.join(DATA_DIR, 'categories_meta.json');

const {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_SERVICE_ROLE_KEY,
  CASHIER_EMAIL,
  CASHIER_PASSWORD
} = process.env;

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  console.error('SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY wajib diisi di backend/.env');
  process.exit(1);
}

function toSlug(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function getDbClient() {
  if (SUPABASE_SERVICE_ROLE_KEY) {
    console.info('Menggunakan SUPABASE_SERVICE_ROLE_KEY untuk migrasi.');
    return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  }

  const email = CASHIER_EMAIL || process.argv[2];
  const password = CASHIER_PASSWORD || process.argv[3];
  if (!email || !password) {
    console.error(
      'SUPABASE_SERVICE_ROLE_KEY tidak ditemukan. Jalankan dengan: node scripts/migrateJsonToSupabase.js <email_kasir> <password_kasir>'
    );
    process.exit(1);
  }

  const authClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data, error } = await authClient.auth.signInWithPassword({ email, password });
  if (error || !data?.session?.access_token) {
    console.error('Gagal login sebagai kasir:', error?.message || 'Session tidak tersedia');
    process.exit(1);
  }

  console.info('Login kasir berhasil untuk migrasi:', email);
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: { headers: { Authorization: `Bearer ${data.session.access_token}` } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

async function migrateCategoriesMeta(db) {
  const report = { updated: 0, skipped: 0, failed: 0 };
  const { data: cats, error: catErr } = await db.from('categories').select('*').order('id');
  if (catErr) {
    console.error('Gagal membaca tabel categories:', catErr.message);
    return { ...report, error: catErr.message };
  }

  let fileMeta = {};
  if (fs.existsSync(CATEGORIES_META_FILE)) {
    try {
      fileMeta = JSON.parse(fs.readFileSync(CATEGORIES_META_FILE, 'utf8')) || {};
    } catch (err) {
      console.warn('categories_meta.json tidak valid:', err.message);
    }
  }

  for (const cat of cats || []) {
    const meta = fileMeta[cat.id] || fileMeta[String(cat.id)] || {};
    const nextSlug = cat.slug || meta.slug || toSlug(cat.name);
    const nextIcon = cat.icon || meta.icon || 'utensils';
    const nextActive =
      typeof cat.is_active === 'boolean'
        ? cat.is_active
        : meta.status
          ? meta.status !== 'inactive'
          : true;
    const nextSort =
      typeof cat.sort_order === 'number' && cat.sort_order !== 0
        ? cat.sort_order
        : typeof meta.sortOrder === 'number'
          ? meta.sortOrder
          : cat.id * 10;

    const { error: updErr } = await db
      .from('categories')
      .update({
        slug: nextSlug,
        icon: nextIcon,
        is_active: nextActive,
        sort_order: nextSort,
        updated_at: new Date().toISOString()
      })
      .eq('id', cat.id);

    if (updErr) {
      console.error(`Gagal update kategori #${cat.id} (${cat.name}):`, updErr.message);
      report.failed += 1;
    } else {
      report.updated += 1;
    }
  }

  return report;
}

async function migrateVariations(db) {
  const report = {
    groupsMigrated: 0,
    groupsFailed: 0,
    optionsMigrated: 0,
    optionsFailed: 0,
    relationsMigrated: 0,
    relationsSkippedInvalidMenu: 0,
    relationsFailed: 0
  };

  if (!fs.existsSync(VARIATIONS_FILE)) {
    console.warn('File variations.json tidak ditemukan, melewati migrasi variasi.');
    return report;
  }

  const groups = JSON.parse(fs.readFileSync(VARIATIONS_FILE, 'utf8'));
  if (!Array.isArray(groups)) {
    console.error('Format variations.json bukan array.');
    return report;
  }

  // Ambil daftar ID menu valid agar relasi menu_addons hanya mengacu ke menu yang ada
  const { data: menuRows, error: menuErr } = await db.from('menu').select('id');
  if (menuErr) {
    console.error('Gagal membaca tabel menu:', menuErr.message);
    return report;
  }
  const validMenuIds = new Set((menuRows || []).map((m) => Number(m.id)));

  for (let gi = 0; gi < groups.length; gi++) {
    const g = groups[gi];
    const groupId = String(g.id || toSlug(g.name));
    const groupPayload = {
      id: groupId,
      name: String(g.name || groupId).trim(),
      description: String(g.description || '').trim(),
      icon: String(g.icon || (groupId === 'spice_level' ? 'flame' : groupId === 'add_ons' ? 'plus-circle' : groupId === 'side_menus' ? 'cupsoda' : 'layers')),
      selection_type: g.type === 'multiple' ? 'multiple' : 'single',
      is_required: Boolean(g.required),
      is_active: g.status !== 'inactive',
      sort_order: Number(g.sortOrder) || gi + 1,
      updated_at: new Date().toISOString()
    };

    const { error: grpErr } = await db
      .from('addon_groups')
      .upsert(groupPayload, { onConflict: 'id' });

    if (grpErr) {
      console.error(`Gagal migrasi grup "${groupId}":`, grpErr.message);
      report.groupsFailed += 1;
      continue;
    }
    report.groupsMigrated += 1;

    const options = Array.isArray(g.options) ? g.options : [];
    for (let oi = 0; oi < options.length; oi++) {
      const o = options[oi];
      const optionKey = String(o.id || toSlug(o.name));
      const optionPayload = {
        group_id: groupId,
        option_key: optionKey,
        name: String(o.name || optionKey).trim(),
        description: String(o.desc || o.description || '').trim(),
        price: Number(o.price) >= 0 ? Number(o.price) : 0,
        icon: String(o.icon || 'sparkles'),
        image_url: o.image_url ? String(o.image_url).trim() : null,
        group_type: groupId,
        is_active: o.status !== 'inactive',
        sort_order: Number(o.sortOrder) || oi + 1,
        updated_at: new Date().toISOString()
      };

      const { data: savedOpt, error: optErr } = await db
        .from('addons')
        .upsert(optionPayload, { onConflict: 'group_id,option_key' })
        .select('id')
        .single();

      if (optErr || !savedOpt) {
        console.error(`Gagal migrasi opsi "${groupId}/${optionKey}":`, optErr?.message);
        report.optionsFailed += 1;
        continue;
      }
      report.optionsMigrated += 1;

      const productIds = Array.isArray(o.productIds)
        ? Array.from(new Set(o.productIds.map(Number).filter((n) => Number.isInteger(n) && n > 0)))
        : [];

      const validRelations = [];
      for (const pid of productIds) {
        if (!validMenuIds.has(pid)) {
          report.relationsSkippedInvalidMenu += 1;
          continue;
        }
        validRelations.push({ menu_id: pid, addon_id: savedOpt.id });
      }

      if (validRelations.length > 0) {
        const { error: relErr } = await db
          .from('menu_addons')
          .upsert(validRelations, { onConflict: 'menu_id,addon_id' });

        if (relErr) {
          console.error(`Gagal migrasi relasi menu_addons untuk "${optionKey}":`, relErr.message);
          report.relationsFailed += validRelations.length;
        } else {
          report.relationsMigrated += validRelations.length;
        }
      }
    }
  }

  return report;
}

async function run() {
  const db = await getDbClient();
  console.log('--- Memulai Migrasi Kategori & Variasi ke Supabase ---');
  const catReport = await migrateCategoriesMeta(db);
  const varReport = await migrateVariations(db);

  console.log('\n=== LAPORAN MIGRASI ===');
  console.log('Kategori:', catReport);
  console.log('Variasi & Add On:', varReport);
}

run().catch((err) => {
  console.error('Migrasi gagal:', err);
  process.exit(1);
});
