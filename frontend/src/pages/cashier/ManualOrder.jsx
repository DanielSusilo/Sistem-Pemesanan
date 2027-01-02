import React, { useState, useEffect, useCallback } from 'react';
import { Minus, Plus, RefreshCw, Search, ShoppingBag, ShoppingCart, Trash2, UtensilsCrossed, X } from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader.jsx';
import { Empty } from '../../components/shared/EmptyState.jsx';
import { renderAppIcon } from '../../IconPicker.jsx';
import { money } from '../../utils/formatCurrency.js';
export function ManualOrder({
  api,
  show
}) {
  const [menu, setMenu] = useState(() => api.getCached('/cashier/menu') || []);
  const [categories, setCategories] = useState(() => api.getCached('/categories') || []);
  const [loadingMenu, setLoadingMenu] = useState(() => !api.getCached('/cashier/menu'));
  const [loadError, setLoadError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState({});
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [salesChannel, setSalesChannel] = useState('offline');
  const [method, setMethod] = useState('cash');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (force = false) => {
    if (!api.getCached('/cashier/menu') || force) {
      setLoadingMenu(true);
    }
    setLoadError('');

    try {
      const [menuData, catData] = await Promise.all([
        api.swr('/cashier/menu', {
          force,
          onUpdate: (data) => {
            setMenu(Array.isArray(data) ? data : []);
            setLoadingMenu(false);
          }
        }),
        api.swr('/categories', {
          force,
          onUpdate: (data) => setCategories(Array.isArray(data) ? data : [])
        }).catch(() => [])
      ]);

      setMenu(Array.isArray(menuData) ? menuData : []);
      if (Array.isArray(catData)) {
        setCategories(catData);
      }
    } catch (e) {
      const msg = e?.message || 'Gagal memuat daftar menu.';
      setLoadError(msg);
      show(msg, 'error');
    } finally {
      setLoadingMenu(false);
    }
  }, [api, show]);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const activeCategories = categories.filter(
    (c) => c.status !== 'inactive' && c.isActive !== false
  );
  const activeMenu = menu.filter((m) => m.is_active);
  const filteredMenu = activeMenu.filter((m) => {
    const matchesCat =
      selectedCategory === 'Semua' ||
      (m.categories?.name || '').toLowerCase() === selectedCategory.toLowerCase();
    if (!matchesCat) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (m.name || '').toLowerCase().includes(q);
  });

  const add = (item, delta) => {
    setCart((current) => {
      const existing =
        current[item.id] || {
          quantity: 0,
          spiceLevel: 'sedang'
        };

      const quantity = Math.max(
        0,
        Number(existing.quantity || 0) +
          delta
      );

      const next = {
        ...current
      };

      if (!quantity) {
        delete next[item.id];
      } else {
        next[item.id] = {
          ...existing,
          quantity
        };
      }

      return next;
    });
  };

  const updateSpice = (
    id,
    value
  ) => {
    setCart((current) => ({
      ...current,
      [id]: {
        ...(current[id] || {
          quantity: 1
        }),
        spiceLevel: value
      }
    }));
  };

  const entries =
    Object.entries(cart)
      .map(([id, item]) => ({
        m: menu.find(
          (x) => x.id === Number(id)
        ),
        q: Number(
          item?.quantity || 0
        ),
        spiceLevel:
          item?.spiceLevel || 'sedang'
      }))
      .filter(
        (x) => x.m && x.q > 0
      );

  const total = entries.reduce(
    (sum, item) =>
      sum +
      Number(item.m.price) *
        item.q,
    0
  );

  const save = async () => {
    if (!entries.length) {
      show(
        'Tambahkan minimal satu menu.',
        'error'
      );
      return;
    }

    setSaving(true);

    try {
      const result = await api(
        '/cashier/orders',
        {
          method: 'POST',
          body: JSON.stringify({
            customerName:
              name ||
              'Pelanggan Offline',
            customerPhone:
              phone || null,
            orderNotes:
              orderNotes.trim() || null,
            salesChannel,
            paymentMethod: method,
            paymentStatus: 'paid',
            items: entries.map((item) => {
              const isAyamGeprek =
                item.m.categories?.name ===
                'Ayam Geprek';

              return {
                menuId: item.m.id,
                quantity: item.q,
                spiceLevel:
                  isAyamGeprek
                    ? item.spiceLevel
                    : 'sedang'
              };
            })
          })
        }
      );

      show(
        `Transaksi ${result.order_code} berhasil disimpan.`
      );

      setCart({});
      setName('');
      setPhone('');
      setOrderNotes('');
      setSalesChannel('offline');
      setMethod('cash');
    } catch (error) {
      show(
        error.message,
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen]);

  const removeFromCart = (id) => {
    setCart((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const totalItems = entries.reduce((sum, item) => sum + item.q, 0);

  return (
    <>
      <div className="flex flex-col p-4 md:p-6 gap-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <PageHeader
            eyebrow="OFFLINE TRANSACTION"
            title="Input Manual Kasir"
            description="Pilih menu untuk ditambahkan ke keranjang, lalu buka keranjang untuk menyelesaikan transaksi."
          />

          <button
            type="button"
            className="manual-cart-trigger"
            onClick={() => setCartOpen(true)}
            aria-label={`Buka keranjang pesanan (${totalItems} item)`}
          >
            <ShoppingCart size={20} />
            <span className="manual-cart-trigger-label">Keranjang</span>
            <span className={`manual-cart-badge ${totalItems > 0 ? 'has-items' : ''}`}>
              {totalItems}
            </span>
          </button>
        </div>

        {/* FULL-WIDTH MENU SELECTION */}
        <section className="card p-4 md:p-5">
          <div className="card-header flex-wrap gap-3">
            <div>
              <span className="eyebrow">QUICK MENU</span>
              <h3>Pilih Menu</h3>
            </div>
            <div className="search-wrapper" style={{ minWidth: '220px', flex: '0 1 280px' }}>
              <Search size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari menu..."
                aria-label="Cari menu"
              />
            </div>
          </div>

          <div className="category-chips-scroll" style={{ marginBottom: '16px' }}>
            <button
              type="button"
              className={`category-chip ${selectedCategory === 'Semua' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('Semua')}
            >
              {renderAppIcon('grid', { size: 14, fallbackName: 'Semua' })}
              Semua
            </button>
            {activeCategories.map((c) => (
              <button
                type="button"
                key={c.id}
                className={`category-chip ${selectedCategory.toLowerCase() === c.name.toLowerCase() ? 'active' : ''}`}
                onClick={() => setSelectedCategory(c.name)}
              >
                {renderAppIcon(c.icon, { size: 14, fallbackName: c.name })}
                {c.name}
              </button>
            ))}
          </div>

          {loadingMenu && activeMenu.length === 0 ? (
            <div className="manual-menu manual-menu-wide">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div
                  key={n}
                  className="manual-card"
                  style={{ pointerEvents: 'none', opacity: 0.7 }}
                >
                  <div
                    className="skeleton"
                    style={{ width: '100%', height: '96px', borderRadius: '10px' }}
                  />
                  <div
                    className="skeleton"
                    style={{ width: '80%', height: '14px', marginTop: '8px', borderRadius: '6px' }}
                  />
                  <div
                    className="skeleton"
                    style={{ width: '50%', height: '12px', marginTop: '4px', borderRadius: '6px' }}
                  />
                </div>
              ))}
            </div>
          ) : loadError && activeMenu.length === 0 ? (
            <div
              className="card p-6 text-center flex flex-col items-center gap-3"
              style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '14px' }}
            >
              <p style={{ color: '#B91C1C', fontSize: '14px', margin: 0 }}>{loadError}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => loadData(true)}
              >
                <RefreshCw size={14} /> Coba Lagi
              </button>
            </div>
          ) : filteredMenu.length === 0 ? (
            <Empty
              title="Menu tidak tersedia"
              text={
                searchQuery.trim()
                  ? `Tidak ada menu yang cocok dengan "${searchQuery}".`
                  : selectedCategory === 'Semua'
                    ? 'Belum ada menu aktif yang dapat dipilih.'
                    : `Belum ada menu aktif pada kategori ${selectedCategory}.`
              }
              icon={<UtensilsCrossed />}
            />
          ) : (
            <div className="manual-menu manual-menu-wide">
              {filteredMenu.map((m) => {
                const inCartQty = Number(cart[m.id]?.quantity || 0);
                return (
                  <button
                    type="button"
                    key={m.id}
                    className="manual-card"
                    style={{ position: 'relative' }}
                    onClick={() => add(m, 1)}
                  >
                    {inCartQty > 0 && (
                      <span className="manual-card-qty-pill">{inCartQty}x</span>
                    )}
                    <div>
                      {m.image_url ? (
                        <img src={m.image_url} alt={m.name} />
                      ) : (
                        '🍗'
                      )}
                    </div>
                    <b>{m.name}</b>
                    <span>{money(m.price)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="manual-drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside
            className="manual-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Keranjang Pesanan"
            onClick={(e) => e.stopPropagation()}
          >
            {/* STICKY HEADER */}
            <div className="manual-drawer-header">
              <div className="flex items-center gap-2">
                <ShoppingCart size={18} style={{ color: '#F97316' }} />
                <div>
                  <span className="eyebrow" style={{ fontSize: '10px', display: 'block' }}>
                    MANUAL ORDER
                  </span>
                  <h3 style={{ margin: 0, fontSize: '17px' }}>Keranjang Pesanan</h3>
                </div>
                <span className="count-badge">{totalItems} item</span>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setCartOpen(false)}
                aria-label="Tutup keranjang"
              >
                <X size={18} />
              </button>
            </div>

            {/* SCROLLABLE BODY */}
            <div className="manual-drawer-body">
              <div className="form-stack">
                <div className="flex flex-col gap-3">
                  <span className="form-caption">Detail Pelanggan</span>
                  <label>
                    Nama Pelanggan
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Pelanggan Offline"
                    />
                  </label>

                  <label>
                    Telepon
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                    />
                  </label>
                </div>

                <div>
                  <span className="form-caption" style={{ display: 'block', marginBottom: '8px' }}>
                    Daftar Menu Dipilih
                  </span>
                  <div className="manual-items">
                    {entries.map((item) => {
                      const isAyamGeprek = item.m.categories?.name === 'Ayam Geprek';
                      const subtotalItem = Number(item.m.price) * item.q;

                      return (
                        <div className="manual-item" key={item.m.id}>
                          <div className="manual-item-main">
                            <b>{item.m.name}</b>
                            <small>
                              {money(item.m.price)} × {item.q} = <strong>{money(subtotalItem)}</strong>
                            </small>
                          </div>

                          <div className="manual-options">
                            {isAyamGeprek && (
                              <label>
                                Level
                                <select
                                  value={item.spiceLevel}
                                  onChange={(e) => updateSpice(item.m.id, e.target.value)}
                                >
                                  <option value="tidak_pedas">Tidak Pedas</option>
                                  <option value="sedang">Sedang</option>
                                  <option value="pedas">Pedas</option>
                                  <option value="extra_pedas">Extra Pedas</option>
                                </select>
                              </label>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="qty">
                              <button type="button" onClick={() => add(item.m, -1)} aria-label="Kurangi jumlah">
                                <Minus size={12} />
                              </button>
                              <b>{item.q}</b>
                              <button type="button" onClick={() => add(item.m, 1)} aria-label="Tambah jumlah">
                                <Plus size={12} />
                              </button>
                            </div>
                            <button
                              type="button"
                              className="icon-danger"
                              onClick={() => removeFromCart(item.m.id)}
                              aria-label={`Hapus ${item.m.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {!entries.length && (
                      <Empty
                        title="Belum ada item"
                        text="Klik menu di halaman utama untuk menambahkan pesanan."
                        icon={<ShoppingBag />}
                      />
                    )}
                  </div>
                </div>

                <div className="order-note-field">
                  <label>Catatan Pesanan</label>
                  <textarea
                    rows="2"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Contoh: sambal dipisah, nasi sedikit, jangan pakai timun..."
                    maxLength={300}
                  />
                </div>

                <div>
                  <span className="form-caption">Sumber Penjualan</span>
                  <div className="payment-grid">
                    <button
                      type="button"
                      className={salesChannel === 'offline' ? 'selected' : ''}
                      onClick={() => setSalesChannel('offline')}
                    >
                      OFFLINE
                    </button>
                    <button
                      type="button"
                      className={salesChannel === 'shopeefood' ? 'selected' : ''}
                      onClick={() => setSalesChannel('shopeefood')}
                    >
                      SHOPEEFOOD
                    </button>
                  </div>
                </div>

                <div>
                  <span className="form-caption">Metode Pembayaran</span>
                  <div className="payment-grid">
                    {['cash', 'qris', 'transfer'].map((paymentMethod) => (
                      <button
                        type="button"
                        key={paymentMethod}
                        className={method === paymentMethod ? 'selected' : ''}
                        onClick={() => setMethod(paymentMethod)}
                      >
                        {paymentMethod.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* STICKY FOOTER */}
            <div className="manual-drawer-footer">
              <div className="summary-box" style={{ padding: '12px 14px' }}>
                <span>Total Pembayaran</span>
                <strong>{money(total)}</strong>
              </div>

              <button
                type="button"
                className="btn btn-primary full"
                style={{ minHeight: '46px', fontSize: '14.5px', fontWeight: 700 }}
                onClick={async () => {
                  await save();
                  setCartOpen(false);
                }}
                disabled={saving || !entries.length}
              >
                {saving ? 'Menyimpan...' : 'Simpan Transaksi Manual'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
