import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutGrid,
  Drumstick,
  CupSoda,
  PlusCircle,
  Utensils,
  Cookie,
  CakeSlice,
  Flame,
  Leaf,
  Droplet,
  Salad,
  Citrus,
  Coffee,
  Egg,
  Milk,
  GlassWater,
  Soup,
  Beef,
  Pizza,
  ChefHat,
  Sparkles,
  Package,
  Tags,
  Layers,
  Star,
  Zap,
  Search,
  Check,
  X
} from 'lucide-react';

export const ICON_CATALOG = [
  { key: 'grid', label: 'Semua Menu', keywords: 'grid semua menu all', component: LayoutGrid },
  { key: 'drumstick', label: 'Ayam', keywords: 'ayam geprek daging paha drumstick', component: Drumstick },
  { key: 'cupsoda', label: 'Minuman', keywords: 'minuman es teh soda cup', component: CupSoda },
  { key: 'plus-circle', label: 'Add On', keywords: 'add on tambahan ekstra plus', component: PlusCircle },
  { key: 'utensils', label: 'Paket Nasi', keywords: 'paket nasi makan pendamping utensils bowl', component: Utensils },
  { key: 'cookie', label: 'Snack', keywords: 'snack camilan cemilan cookie', component: Cookie },
  { key: 'cake', label: 'Dessert', keywords: 'dessert kue manis cake', component: CakeSlice },
  { key: 'flame', label: 'Pedas / Lava', keywords: 'pedas flame api sambal hot lava', component: Flame },
  { key: 'zap', label: 'Extra Pedas', keywords: 'extra pedas level tinggi zap', component: Zap },
  { key: 'leaf', label: 'Tidak Pedas', keywords: 'tidak pedas daun leaf segar', component: Leaf },
  { key: 'pizza', label: 'Keju', keywords: 'keju cheese mozzarella pizza topping', component: Pizza },
  { key: 'droplet', label: 'Mayonaise', keywords: 'mayonaise saus cream droplet', component: Droplet },
  { key: 'salad', label: 'Sambal Matah', keywords: 'sambal matah lalapan sayur salad', component: Salad },
  { key: 'citrus', label: 'Es Jeruk', keywords: 'es jeruk lemon citrus buah', component: Citrus },
  { key: 'coffee', label: 'Kopi / Hangat', keywords: 'kopi teh hangat coffee', component: Coffee },
  { key: 'egg', label: 'Telur', keywords: 'telur ceplok dadar egg', component: Egg },
  { key: 'milk', label: 'Susu / Milo', keywords: 'susu milo creamy milk', component: Milk },
  { key: 'glass-water', label: 'Air Mineral', keywords: 'air putih es gelas glass water', component: GlassWater },
  { key: 'soup', label: 'Kuah / Sambal', keywords: 'kuah sop sambal mangkok soup', component: Soup },
  { key: 'beef', label: 'Lauk / Daging', keywords: 'daging lauk beef', component: Beef },
  { key: 'chef-hat', label: 'Spesial Chef', keywords: 'chef spesial menu unggulan', component: ChefHat },
  { key: 'sparkles', label: 'Spesial / Promo', keywords: 'spesial promo baru sparkles', component: Sparkles },
  { key: 'package', label: 'Paket Box', keywords: 'paket box kotak kemasan package', component: Package },
  { key: 'tags', label: 'Label / Kategori', keywords: 'tag label kategori', component: Tags },
  { key: 'layers', label: 'Variasi / Komplit', keywords: 'variasi komplit lengkap layers', component: Layers },
  { key: 'star', label: 'Favorit', keywords: 'bintang favorit populer star', component: Star }
];

const EMOJI_TO_KEY = {
  '🔥': 'flame',
  '🔥🔥': 'flame',
  '🔥🔥🔥': 'zap',
  '🌶': 'flame',
  '🌶️': 'flame',
  '🌿': 'leaf',
  '🧀': 'pizza',
  '🥛': 'droplet',
  '🌋': 'flame',
  '🥚': 'egg',
  '🧋': 'cupsoda',
  '🍊': 'citrus',
  '🍋': 'citrus',
  '🍗': 'drumstick',
  '✨': 'sparkles',
  '🚫': 'layers'
};

const ALIAS_TO_KEY = {
  layoutgrid: 'grid',
  plus: 'plus-circle',
  addon: 'plus-circle',
  bowl: 'utensils',
  cup: 'cupsoda',
  soda: 'cupsoda',
  cakeslice: 'cake',
  tag: 'tags',
  flames: 'zap',
  cheese: 'pizza'
};

export function resolveIconEntry(iconKey, fallbackName = '') {
  const raw = String(iconKey || '').trim();
  if (raw && EMOJI_TO_KEY[raw]) {
    return ICON_CATALOG.find((i) => i.key === EMOJI_TO_KEY[raw]) || ICON_CATALOG[4];
  }

  const normalized = raw.toLowerCase();
  const mappedKey = ALIAS_TO_KEY[normalized] || normalized;
  const direct = ICON_CATALOG.find((i) => i.key === mappedKey);
  if (direct) return direct;

  const n = String(fallbackName || '').toLowerCase();
  if (n === 'semua') return ICON_CATALOG.find((i) => i.key === 'grid');
  if (n.includes('ayam')) return ICON_CATALOG.find((i) => i.key === 'drumstick');
  if (n.includes('minum') || n.includes('teh')) return ICON_CATALOG.find((i) => i.key === 'cupsoda');
  if (n.includes('jeruk') || n.includes('lemon')) return ICON_CATALOG.find((i) => i.key === 'citrus');
  if (n.includes('kopi')) return ICON_CATALOG.find((i) => i.key === 'coffee');
  if (n.includes('tidak pedas')) return ICON_CATALOG.find((i) => i.key === 'leaf');
  if (n.includes('extra pedas')) return ICON_CATALOG.find((i) => i.key === 'zap');
  if (n.includes('pedas') || n.includes('lava')) return ICON_CATALOG.find((i) => i.key === 'flame');
  if (n.includes('keju')) return ICON_CATALOG.find((i) => i.key === 'pizza');
  if (n.includes('mayo')) return ICON_CATALOG.find((i) => i.key === 'droplet');
  if (n.includes('matah')) return ICON_CATALOG.find((i) => i.key === 'salad');
  if (n.includes('telur')) return ICON_CATALOG.find((i) => i.key === 'egg');
  if (n.includes('snack') || n.includes('camilan')) return ICON_CATALOG.find((i) => i.key === 'cookie');
  if (n.includes('dessert') || n.includes('kue')) return ICON_CATALOG.find((i) => i.key === 'cake');
  if (n.includes('add on') || n.includes('addon') || n.includes('tambahan')) {
    return ICON_CATALOG.find((i) => i.key === 'plus-circle');
  }
  return ICON_CATALOG.find((i) => i.key === 'utensils');
}

export function renderAppIcon(iconKey, { size = 18, color, className = '', fallbackName = '' } = {}) {
  const entry = resolveIconEntry(iconKey, fallbackName);
  const Comp = entry?.component || Utensils;
  return <Comp size={size} color={color} className={className} strokeWidth={2} />;
}

export function IconPreview({ icon, label, size = 24, active = true }) {
  const entry = resolveIconEntry(icon, label);
  return (
    <div className="icon-preview-box">
      <div
        className="icon-preview-circle"
        style={{
          background: active ? '#FFF7ED' : '#F1F5F9',
          color: active ? '#F97316' : '#64748B',
          border: `1px solid ${active ? '#FED7AA' : '#E5E7EB'}`
        }}
      >
        {renderAppIcon(icon, { size, fallbackName: label })}
      </div>
      <div style={{ minWidth: 0 }}>
        <strong style={{ display: 'block', fontSize: '13.5px', color: '#111827' }}>
          {label || entry?.label || 'Preview Ikon'}
        </strong>
        <span style={{ fontSize: '11.5px', color: '#64748B' }}>
          Ikon: {entry?.label} ({entry?.key})
        </span>
      </div>
    </div>
  );
}

export function IconGrid({ icons, selectedKey, onSelect }) {
  return (
    <div className="icon-picker-grid">
      {icons.map((item) => {
        const Comp = item.component;
        const isSelected = selectedKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            className={`icon-picker-item ${isSelected ? 'selected' : ''}`}
            onClick={() => onSelect(item.key)}
            title={item.label}
          >
            {isSelected && (
              <span className="icon-picker-check" aria-hidden="true">
                <Check size={10} color="#FFFFFF" strokeWidth={3} />
              </span>
            )}
            <Comp
              size={22}
              color={isSelected ? '#F97316' : '#64748B'}
              strokeWidth={2}
            />
            <span className="icon-picker-item-label">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function IconPickerModal({
  isOpen,
  value,
  targetName,
  title = 'Pilih Ikon',
  onSelect,
  onClose
}) {
  const [search, setSearch] = useState('');
  const [draftKey, setDraftKey] = useState(() => resolveIconEntry(value, targetName).key);

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setDraftKey(resolveIconEntry(value, targetName).key);
    }
  }, [isOpen, value, targetName]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ICON_CATALOG;
    return ICON_CATALOG.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [search]);

  if (!isOpen) return null;

  return (
    <div className="review-modal-backdrop" style={{ zIndex: 100005 }} onClick={onClose}>
      <div
        className="review-modal-panel"
        style={{ maxWidth: '640px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #E5E7EB'
          }}
        >
          <div>
            <span className="eyebrow" style={{ fontSize: '11px' }}>ICON PICKER</span>
            <h3 className="heading" style={{ margin: 0, fontSize: '18px' }}>{title}</h3>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94A3B8',
                pointerEvents: 'none'
              }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari ikon..."
              style={{
                width: '100%',
                height: '44px',
                padding: '0 14px 0 38px',
                borderRadius: '10px',
                border: '1.5px solid #E5E7EB',
                fontSize: '13.5px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Grid */}
          {filtered.length > 0 ? (
            <IconGrid icons={filtered} selectedKey={draftKey} onSelect={setDraftKey} />
          ) : (
            <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
              Ikon "{search}" tidak ditemukan.
            </div>
          )}

          {/* Preview */}
          <div>
            <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Preview Ikon Terpilih
            </span>
            <IconPreview icon={draftKey} label={targetName} size={26} active />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px',
            padding: '14px 20px',
            borderTop: '1px solid #E5E7EB',
            background: '#F8FAFC'
          }}
        >
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onSelect(draftKey);
              onClose();
            }}
          >
            Gunakan Ikon
          </button>
        </div>
      </div>
    </div>
  );
}

export function IconPickerField({
  label = 'Ikon',
  value,
  targetName,
  onChange,
  modalTitle = 'Pilih Ikon'
}) {
  const [open, setOpen] = useState(false);
  const resolved = resolveIconEntry(value, targetName);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{label}</span>
      <div className="icon-picker-field-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: '#FFF7ED',
              border: '1px solid #FED7AA',
              color: '#F97316',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {renderAppIcon(value, { size: 20, fallbackName: targetName })}
          </div>
          <div style={{ minWidth: 0 }}>
            <strong style={{ display: 'block', fontSize: '13px', color: '#111827' }}>
              {resolved.label}
            </strong>
            <span style={{ fontSize: '11.5px', color: '#64748B' }}>
              Key: {resolved.key}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '8px 14px', fontSize: '12.5px', whiteSpace: 'nowrap' }}
          onClick={() => setOpen(true)}
        >
          Pilih Ikon
        </button>
      </div>

      <IconPickerModal
        isOpen={open}
        value={value}
        targetName={targetName}
        title={modalTitle}
        onSelect={onChange}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
