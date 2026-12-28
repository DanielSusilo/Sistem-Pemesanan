import React, { useState, useEffect } from 'react';
import { Pencil, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import { IconPickerField, renderAppIcon } from '../../IconPicker.jsx';

function CategoryIcon({ icon, name, size = 16, className = '' }) {
  return renderAppIcon(icon, { size, className, fallbackName: name });
}
export function CashierCategories({
  api,
  show
}) {
  const [categories, setCategories] = useState(() => api.getCached('/cashier/categories') || []);
  const [loading, setLoading] = useState(() => !api.getCached('/cashier/categories'));
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [previewCat, setPreviewCat] = useState('Semua');

  const slugify = (text) =>
    (text || '')
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const emptyForm = {
    name: '',
    slug: '',
    icon: 'utensils',
    isActive: true,
    sortOrder: 0
  };

  const [form, setForm] = useState(emptyForm);

  const load = async (force = false) => {
    if (!categories.length) setLoading(true);
    try {
      const data = await api.swr('/cashier/categories', {
        force,
        onUpdate: (d) => {
          if (d) setCategories(d);
          setLoading(false);
        }
      });
      setCategories(data || []);
    } catch (err) {
      const msg = err?.message || 'Gagal menyimpan kategori.';
      setModalError(msg);
      show(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(false);
  }, []);

  const openAdd = () => {
    setEditingCat(null);
    setModalError('');
    setForm({
      name: '',
      slug: '',
      icon: 'utensils',
      isActive: true,
      sortOrder: (categories.length + 1) * 10
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setModalError('');
    setForm({
      name: cat.name,
      slug: cat.slug || slugify(cat.name),
      icon: cat.icon || 'utensils',
      isActive: cat.status !== 'inactive',
      sortOrder: cat.sortOrder ?? 0
    });
    setModalOpen(true);
  };

  const onNameChange = (val) => {
    if (!editingCat) {
      setForm((prev) => ({
        ...prev,
        name: val,
        slug: slugify(val)
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        name: val
      }));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setModalError('');
    const cleanName = form.name.trim();
    if (!cleanName) {
      const msg = 'Nama kategori wajib diisi.';
      setModalError(msg);
      show(msg, 'error');
      return;
    }
    if (cleanName.length < 2) {
      const msg = 'Nama kategori minimal 2 karakter.';
      setModalError(msg);
      show(msg, 'error');
      return;
    }

    const duplicate = categories.find(
      (c) =>
        c.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        (!editingCat || c.id !== editingCat.id)
    );
    if (duplicate) {
      const msg = `Kategori "${cleanName}" sudah ada.`;
      setModalError(msg);
      show(msg, 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: cleanName,
        slug: form.slug.trim() || slugify(cleanName),
        icon: form.icon || 'utensils',
        isActive: Boolean(form.isActive),
        sortOrder: Number(form.sortOrder) || 0
      };

      if (editingCat) {
        const updated = await api(`/cashier/categories/${editingCat.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (updated?.id) {
          setCategories((prev) =>
            prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c))
          );
        }
        show(`Kategori "${payload.name}" berhasil diperbarui.`);
      } else {
        const created = await api('/cashier/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (created?.id) {
          setCategories((prev) => [...prev, created]);
        }
        show(`Kategori "${payload.name}" berhasil ditambahkan.`);
      }

      if (typeof api.invalidate === 'function') {
        api.invalidate(['/cashier/categories', '/categories']);
      }
      setModalOpen(false);
      await load(true);
    } catch (err) {
      const msg = err?.message || 'Gagal menyimpan kategori.';
      setModalError(msg);
      show(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.menuCount > 0) {
      show(
        `Kategori "${deleteConfirm.name}" tidak dapat dihapus karena masih digunakan oleh ${deleteConfirm.menuCount} menu.`,
        'error'
      );
      setDeleteConfirm(null);
      return;
    }

    setSaving(true);
    try {
      await api(`/cashier/categories/${deleteConfirm.id}`, {
        method: 'DELETE'
      });
      setCategories((prev) => prev.filter((c) => c.id !== deleteConfirm.id));
      if (typeof api.invalidate === 'function') {
        api.invalidate(['/cashier/categories', '/categories']);
      }
      show(`Kategori "${deleteConfirm.name}" berhasil dihapus.`);
      setDeleteConfirm(null);
      await load(true);
    } catch (err) {
      const msg = err?.message || 'Gagal menyimpan kategori.';
      setModalError(msg);
      show(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const filtered = categories.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.slug && c.slug.toLowerCase().includes(q))
    );
  });

  const activeCategories = categories.filter((c) => c.status !== 'inactive');

  return (
    <div className="flex flex-col p-6 gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="eyebrow">MANAJEMEN KATEGORI</span>
          <h2 className="heading" style={{ fontSize: '26px', margin: '4px 0' }}>
            Kategori Menu
          </h2>
          <p className="text-body text-muted">
            Kelola kategori produk untuk menu kasir dan navigasi aplikasi customer.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openAdd}
          style={{ whiteSpace: 'nowrap' }}
        >
          <Plus size={16} /> Tambah Kategori
        </button>
      </div>

      {/* PREVIEW TAMPILAN CUSTOMER */}
      <section className="card p-5" style={{ background: '#FFFFFF' }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles size={18} style={{ color: '#F97316' }} />
            <h4 className="heading" style={{ fontSize: '16px', margin: 0 }}>
              Preview Tampilan Customer
            </h4>
          </div>
          <span className="text-caption text-muted">
            {activeCategories.length} kategori aktif ditampilkan ke pelanggan
          </span>
        </div>

        <p className="text-caption text-muted mb-3">
          Simulasi chips kategori di halaman pemesanan pelanggan:
        </p>

        <div className="cat-preview-box">
          <div className="category-chips-scroll">
            <button
              type="button"
              className={`category-chip ${previewCat === 'Semua' ? 'active' : ''}`}
              onClick={() => setPreviewCat('Semua')}
            >
              <CategoryIcon name="Semua" size={15} />
              Semua
            </button>
            {activeCategories.map((c) => (
              <button
                type="button"
                key={c.id}
                className={`category-chip ${previewCat === c.name ? 'active' : ''}`}
                onClick={() => setPreviewCat(c.name)}
              >
                <CategoryIcon icon={c.icon} name={c.name} size={15} />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* DAFTAR KATEGORI */}
      <section className="card p-5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-4">
          <div className="bg-background flex items-center gap-2 p-2" style={{ borderRadius: '12px', minWidth: '260px', flex: 1, maxWidth: '400px' }}>
            <Search size={16} className="text-muted ml-2" />
            <input
              type="text"
              className="w-full bg-background border-0"
              style={{ outline: 'none', padding: '4px' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kategori atau slug..."
            />
            {search && (
              <button
                type="button"
                className="btn-icon"
                style={{ minHeight: '22px', minWidth: '22px' }}
                onClick={() => setSearch('')}
              >
                <X size={13} className="text-muted" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-caption text-muted">
              Total: <strong>{categories.length}</strong> kategori
            </span>
            <button className="btn btn-secondary" onClick={load} disabled={loading}>
              Refresh
            </button>
          </div>
        </div>

        {/* DESKTOP TABLE */}
        <div className="cat-table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>No</th>
                <th style={{ width: '70px' }}>Icon</th>
                <th>Nama Kategori</th>
                <th>Slug URL</th>
                <th>Jumlah Menu</th>
                <th>Urutan</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cat, idx) => (
                <tr key={cat.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: '#FFF7ED',
                        color: '#F97316',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <CategoryIcon icon={cat.icon} name={cat.name} size={18} />
                    </div>
                  </td>
                  <td>
                    <strong style={{ fontSize: '14.5px' }}>{cat.name}</strong>
                  </td>
                  <td>
                    <code style={{ fontSize: '12px', background: '#F1F5F9', padding: '2px 6px', borderRadius: '6px' }}>
                      {cat.slug || slugify(cat.name)}
                    </code>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: '9999px',
                        background: cat.menuCount > 0 ? '#E0F2FE' : '#F1F5F9',
                        color: cat.menuCount > 0 ? '#0369A1' : '#64748B',
                        fontSize: '12px',
                        fontWeight: 600
                      }}
                    >
                      {cat.menuCount} menu
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '13px', color: '#475569' }}>
                      {cat.sortOrder ?? 0}
                    </span>
                  </td>
                  <td>
                    {cat.status === 'inactive' ? (
                      <span className="cat-badge-inactive">● Nonaktif</span>
                    ) : (
                      <span className="cat-badge-active">● Aktif</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                        onClick={() => openEdit(cat)}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                        onClick={() => setDeleteConfirm(cat)}
                      >
                        <Trash2 size={13} /> Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                    {loading ? 'Memuat data kategori...' : 'Tidak ada kategori yang ditemukan.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARD LIST */}
        <div className="cat-card-grid">
          {filtered.map((cat) => (
            <div
              key={cat.id}
              className="card p-4"
              style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: '#FFF7ED',
                      color: '#F97316',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <CategoryIcon icon={cat.icon} name={cat.name} size={20} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '15px' }}>{cat.name}</strong>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>
                      slug: {cat.slug || slugify(cat.name)}
                    </div>
                  </div>
                </div>
                {cat.status === 'inactive' ? (
                  <span className="cat-badge-inactive">Nonaktif</span>
                ) : (
                  <span className="cat-badge-active">Aktif</span>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: '#E5E7EB' }}>
                <span style={{ fontSize: '12.5px', color: '#64748B' }}>
                  Jumlah Menu: <strong>{cat.menuCount}</strong> · Urutan: <strong>{cat.sortOrder ?? 0}</strong>
                </span>

                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '6px 10px', fontSize: '12px' }}
                    onClick={() => openEdit(cat)}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ padding: '6px 10px', fontSize: '12px' }}
                    onClick={() => setDeleteConfirm(cat)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="card p-6 text-center text-muted">
              {loading ? 'Memuat kategori...' : 'Tidak ada kategori yang ditemukan.'}
            </div>
          )}
        </div>
      </section>

      {/* MODAL TAMBAH / EDIT KATEGORI */}
      {modalOpen && (
        <div className="cat-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="cat-modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: '#E5E7EB' }}>
              <div>
                <span className="eyebrow">{editingCat ? 'PERBARUI' : 'TAMBAH'}</span>
                <h3 className="heading" style={{ fontSize: '20px', margin: 0 }}>
                  {editingCat ? 'Edit Kategori' : 'Tambah Kategori Baru'}
                </h3>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submit} className="form-stack mt-4">
              {modalError && (
                <div
                  role="alert"
                  style={{
                    background: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#B91C1C',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 500
                  }}
                >
                  {modalError}
                </div>
              )}
              <label>
                Nama Kategori
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => onNameChange(e.target.value)}
                  placeholder="Contoh: Paket Nasi, Cemilan, dll"
                  required
                />
              </label>

              <label>
                Slug URL (identitas URL)
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="paket-nasi"
                  required
                />
                <small style={{ color: '#64748B', marginTop: '2px' }}>
                  Format ramah URL untuk filter customer.
                </small>
              </label>

              <IconPickerField
                label="Ikon Kategori"
                value={form.icon}
                targetName={form.name || 'Kategori Menu'}
                onChange={(iconKey) => setForm((prev) => ({ ...prev, icon: iconKey }))}
                modalTitle="Pilih Ikon Kategori"
              />

              <label>
                Urutan Tampilan (Angka terkecil tampil paling depan)
                <input
                  type="number"
                  min="0"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                />
              </label>

              <label className="check-row" style={{ marginTop: '4px' }}>
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Kategori aktif & tampil di menu pelanggan
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: '#E5E7EB', marginTop: '12px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Menyimpan...' : editingCat ? 'Simpan Perubahan' : 'Tambah Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {deleteConfirm && (
        <div className="cat-modal-backdrop" onClick={() => setDeleteConfirm(null)}>
          <div className="cat-modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-3">
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  background: deleteConfirm.menuCount > 0 ? '#FEF3C7' : '#FEE2E2',
                  color: deleteConfirm.menuCount > 0 ? '#D97706' : '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Trash2 size={22} />
              </div>
              <div>
                <h3 className="heading" style={{ fontSize: '18px', margin: 0 }}>
                  {deleteConfirm.menuCount > 0 ? 'Kategori Tidak Dapat Dihapus' : 'Hapus Kategori?'}
                </h3>
                <span className="text-caption text-muted">
                  Kategori: <strong>{deleteConfirm.name}</strong>
                </span>
              </div>
            </div>

            {deleteConfirm.menuCount > 0 ? (
              <div className="text-body mb-5" style={{ color: '#475569', lineHeight: 1.5 }}>
                Kategori ini masih digunakan oleh{' '}
                <strong style={{ color: '#DC2626' }}>{deleteConfirm.menuCount} menu</strong>.
                Sistem tidak mengizinkan penghapusan kategori yang masih memiliki menu aktif.
                Silakan edit menu terkait dan pindahkan ke kategori lain terlebih dahulu.
              </div>
            ) : (
              <div className="text-body mb-5" style={{ color: '#475569', lineHeight: 1.5 }}>
                Apakah Anda yakin ingin menghapus kategori <strong>"{deleteConfirm.name}"</strong>?
                Tindakan ini tidak dapat dibatalkan.
              </div>
            )}

            <div className="flex justify-end gap-3">
              {deleteConfirm.menuCount > 0 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setDeleteConfirm(null)}
                >
                  Mengerti
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setDeleteConfirm(null)}
                    disabled={saving}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={remove}
                    disabled={saving}
                  >
                    {saving ? 'Menghapus...' : 'Ya, Hapus'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   CASHIER MENU
========================================================= */
