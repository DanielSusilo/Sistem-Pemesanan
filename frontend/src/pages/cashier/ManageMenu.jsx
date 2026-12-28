import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, Layers, Pencil, Plus, Search, Tags, Trash2, X } from 'lucide-react';
import { renderAppIcon } from '../../IconPicker.jsx';
import { Empty } from '../../components/shared/EmptyState.jsx';
import { money } from '../../utils/formatCurrency.js';

function CategoryIcon({ icon, name, size = 16, className = '' }) {
  return renderAppIcon(icon, { size, className, fallbackName: name });
}
export function CashierMenu({
  api,
  show
}) {
  const [menu, setMenu] = useState(() => api.getCached('/cashier/menu') || []);
  const [categories, setCategories] = useState(() => api.getCached('/categories') || []);
  const [loadingMenu, setLoadingMenu] = useState(() => !api.getCached('/cashier/menu'));
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('all'); // 'all' | 'active' | 'inactive'
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const emptyForm = {
    categoryId: '',
    name: '',
    description: '',
    price: '',
    isActive: true,
    image: null
  };

  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async (force = false) => {
    const [m, c] = await Promise.all([
      api.swr('/cashier/menu', { force, onUpdate: (d) => d && setMenu(d) }),
      api.swr('/categories', { force, onUpdate: (d) => d && setCategories(d) })
    ]);
    setMenu(m || []);
    setCategories(c || []);
    setLoadingMenu(false);
  };

  useEffect(() => {
    load(false).catch((e) => {
      setLoadingMenu(false);
      show(e.message, 'error');
    });
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
      categoryId: categories.length > 0 ? String(categories[0].id) : ''
    });
    setPreview('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      categoryId: String(item.category_id || ''),
      name: item.name,
      description: item.description || '',
      price: item.price,
      isActive: item.is_active,
      image: null
    });
    setPreview(item.image_url || '');
    setModalOpen(true);
  };

  const imageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      show('Gunakan JPG, PNG, atau WEBP.', 'error');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      show('Ukuran gambar maksimal 3 MB.', 'error');
      return;
    }

    setForm((current) => ({ ...current, image: file }));
    setPreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      show('Nama menu wajib diisi.', 'error');
      return;
    }
    if (!form.categoryId) {
      show('Pilih kategori menu terlebih dahulu.', 'error');
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      show('Harga menu harus lebih besar dari 0.', 'error');
      return;
    }

    setSaving(true);
    try {
      const body = new FormData();
      body.append('categoryId', form.categoryId);
      body.append('name', form.name.trim());
      body.append('description', form.description.trim());
      body.append('price', form.price);
      body.append('isActive', String(form.isActive));

      if (form.image) {
        body.append('image', form.image);
      }

      const result = await api(
        editing ? `/cashier/menu/${editing.id}` : '/cashier/menu',
        {
          method: editing ? 'PUT' : 'POST',
          body
        }
      );

      show(editing ? `${result.name} berhasil diperbarui.` : `${result.name} berhasil ditambahkan.`);
      setModalOpen(false);
      await load(true);
    } catch (error) {
      show(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (item) => {
    try {
      await api(`/cashier/menu/${item.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !item.is_active })
      });
      show(item.is_active ? `${item.name} dinonaktifkan.` : `${item.name} diaktifkan.`);
      await load(true);
    } catch (error) {
      show(error.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setSaving(true);
    try {
      const res = await api(`/cashier/menu/${deleteConfirm.id}`, {
        method: 'DELETE'
      });
      show(res.message || `Menu "${deleteConfirm.name}" berhasil dihapus.`);
      setDeleteConfirm(null);
      await load(true);
    } catch (error) {
      show(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Filter search + category + status
  const filteredMenu = menu.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    const matchName = !q || item.name.toLowerCase().includes(q) || (item.description || '').toLowerCase().includes(q);
    const matchCategory = selectedCategory === 'Semua' || (item.categories?.name || '').toLowerCase() === selectedCategory.toLowerCase();
    const matchStatus = selectedStatus === 'all' || (selectedStatus === 'active' ? item.is_active : !item.is_active);
    return matchName && matchCategory && matchStatus;
  });

  return (
    <div className="flex flex-col p-6 gap-6">
      {/* TOOLBAR COMPACT & RAPI */}
      <div className="cashier-menu-toolbar">
        <div className="cashier-menu-topbar">
          <div>
            <span className="eyebrow">KATALOG RESTORAN</span>
            <h2 className="heading" style={{ fontSize: '24px', margin: '2px 0 0' }}>
              Kelola Menu ({filteredMenu.length} produk)
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/kasir/kategori" className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '13px' }}>
              <Tags size={15} /> Kategori Menu
            </Link>
            <Link to="/kasir/variasi" className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '13px' }}>
              <Layers size={15} /> Variasi Menu
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openAdd}
              style={{ padding: '8px 16px', fontSize: '13px' }}
            >
              <Plus size={16} /> + Tambah Menu
            </button>
          </div>
        </div>

        {/* Search Bar & Filter Options */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="cashier-search-bar">
            <Search size={16} className="text-muted" />
            <input
              type="text"
              placeholder="Cari nama menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', display: 'flex' }}
                aria-label="Bersihkan"
              >
                <X size={15} className="text-muted" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="btn btn-secondary"
              style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', outline: 'none' }}
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif Saja</option>
              <option value="inactive">Nonaktif Saja</option>
            </select>
          </div>
        </div>

        {/* Filter Chips per Kategori */}
        <div className="category-chips-scroll" style={{ paddingBottom: '4px' }}>
          <button
            type="button"
            className={`category-chip ${selectedCategory === 'Semua' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('Semua')}
          >
            <CategoryIcon name="Semua" size={14} />
            Semua ({menu.length})
          </button>
          {categories.map((c) => {
            const count = menu.filter((m) => String(m.category_id) === String(c.id) || (m.categories?.name || '').toLowerCase() === c.name.toLowerCase()).length;
            return (
              <button
                type="button"
                key={c.id}
                className={`category-chip ${selectedCategory.toLowerCase() === c.name.toLowerCase() ? 'active' : ''}`}
                onClick={() => setSelectedCategory(c.name)}
              >
                <CategoryIcon icon={c.icon} name={c.name} size={14} />
                {c.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* DAFTAR MENU GRID (2-kolom di mobile, 3-4 kolom di desktop) */}
      <div className="cashier-menu-grid">
        {filteredMenu.map((item) => (
          <article className="cashier-menu-card" key={item.id}>
            <div className="cashier-card-img">
              {item.image_url ? (
                <img src={item.image_url} alt={item.name} loading="lazy" />
              ) : (
                <span style={{ fontSize: '38px' }}>🍗</span>
              )}
              <span
                className={`cashier-status-badge ${item.is_active ? 'cat-badge-active' : 'cat-badge-inactive'}`}
              >
                {item.is_active ? '● Aktif' : '● Nonaktif'}
              </span>
            </div>

            <div className="product-card-body">
              <span className="product-card-cat">
                {item.categories?.name || 'Tanpa Kategori'}
              </span>

              <h3 className="product-card-title" title={item.name}>
                {item.name}
              </h3>

              <strong className="product-card-price mb-2" style={{ display: 'block' }}>
                {money(item.price)}
              </strong>

              <div className="cashier-card-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '6px 10px', fontSize: '12px', flex: 1 }}
                  onClick={() => openEdit(item)}
                >
                  <Pencil size={12} /> Edit
                </button>
                <button
                  type="button"
                  className={`btn ${item.is_active ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ padding: '6px 8px', fontSize: '11.5px', whiteSpace: 'nowrap' }}
                  onClick={() => toggle(item)}
                  title={item.is_active ? 'Nonaktifkan menu' : 'Aktifkan menu'}
                >
                  {item.is_active ? 'Off' : 'On'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '6px 8px', color: 'var(--danger)', fontSize: '12px' }}
                  onClick={() => setDeleteConfirm(item)}
                  title="Hapus menu"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </article>
        ))}

        {filteredMenu.length === 0 && (
          <div className="card p-8 text-center text-muted" style={{ gridColumn: '1 / -1' }}>
            <Search size={32} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
            <strong style={{ display: 'block', fontSize: '16px', color: 'var(--text)' }}>
              Tidak ada menu yang sesuai
            </strong>
            <p className="text-caption mt-1">
              Coba sesuaikan kata kunci pencarian atau reset filter kategori/status.
            </p>
          </div>
        )}
      </div>

      {/* MODAL FORM TAMBAH / EDIT MENU */}
      {modalOpen && (
        <div className="cat-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="cat-modal-content p-6" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div className="flex items-center justify-between pb-4 border-b">
              <div>
                <span className="eyebrow">{editing ? 'PERBARUI' : 'TAMBAH'}</span>
                <h3 className="heading" style={{ fontSize: '18px', margin: 0 }}>
                  {editing ? 'Edit Menu' : 'Tambah Menu Baru'}
                </h3>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>

            <form className="form-stack mt-4" onSubmit={submit}>
              <label>
                Nama Menu
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Ayam Geprek Sambal Matah"
                  required
                />
              </label>

              <label>
                Kategori
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  required
                >
                  <option value="">Pilih kategori</option>
                  {categories
                    .filter((category) => category.status !== 'inactive' && category.isActive !== false)
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                </select>
              </label>

              <label>
                Harga (Rp)
                <input
                  type="number"
                  min="500"
                  step="500"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="Contoh: 18000"
                  required
                />
              </label>

              <label>
                Deskripsi Singkat
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Deskripsikan menu, rasa, dan kelebihannya..."
                />
              </label>

              <div className="upload-field">
                <span>Foto Produk</span>
                <label className="upload-box">
                  <ImagePlus size={22} />
                  <strong>Pilih foto makanan</strong>
                  <small>JPG, PNG, WEBP · Maks. 3 MB</small>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={imageChange} />
                </label>
              </div>

              {preview && (
                <div className="preview-box">
                  <img src={preview} alt="Preview" />
                  <button type="button" className="preview-remove" onClick={() => { setPreview(''); setForm({ ...form, image: null }); }}>
                    <X size={15} />
                  </button>
                </div>
              )}

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Menu aktif & dapat dipesan oleh pelanggan
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Menu'}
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
                  background: '#FEE2E2',
                  color: 'var(--danger)',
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
                  Hapus Menu?
                </h3>
                <span className="text-caption text-muted">
                  Menu: <strong>{deleteConfirm.name}</strong>
                </span>
              </div>
            </div>

            <p className="text-body mb-5" style={{ color: 'var(--text-muted)' }}>
              Apakah Anda yakin ingin menghapus <strong>"{deleteConfirm.name}"</strong>? Jika menu ini pernah dipesan, sistem akan menonaktifkannya secara aman tanpa merusak riwayat transaksi.
            </p>

            <div className="flex justify-end gap-3">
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
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
