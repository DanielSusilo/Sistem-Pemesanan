import React, { useState, useEffect, useCallback } from 'react';
import { Minus, Plus, RefreshCw, ShoppingBag, UtensilsCrossed } from 'lucide-react';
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
  const filteredMenu = activeMenu.filter(
    (m) =>
      selectedCategory === 'Semua' ||
      (m.categories?.name || '').toLowerCase() === selectedCategory.toLowerCase()
  );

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

  return (
    <div className="flex flex-col p-6 gap-6">
      <PageHeader
        eyebrow="OFFLINE TRANSACTION"
        title="Input Manual Kasir"
        description="Input pesanan langsung seperti transaksi kasir offline."
      />

      <div className="manual-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <span className="eyebrow">
                QUICK MENU
              </span>
              <h3>Pilih Menu</h3>
            </div>
          </div>

          <div className="category-chips-scroll" style={{ marginBottom: '12px' }}>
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
            <div className="manual-menu">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="manual-card"
                  style={{ pointerEvents: 'none', opacity: 0.7 }}
                >
                  <div
                    className="skeleton"
                    style={{ width: '100%', height: '84px', borderRadius: '10px' }}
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
                selectedCategory === 'Semua'
                  ? 'Belum ada menu aktif yang dapat dipilih.'
                  : `Belum ada menu aktif pada kategori ${selectedCategory}.`
              }
              icon={<UtensilsCrossed />}
            />
          ) : (
            <div className="manual-menu">
              {filteredMenu.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  className="manual-card"
                  onClick={() =>
                    add(m, 1)
                  }
                >
                  <div>
                    {m.image_url ? (
                      <img
                        src={m.image_url}
                        alt={m.name}
                      />
                    ) : (
                      '🍗'
                    )}
                  </div>
                  <b>{m.name}</b>
                  <span>
                    {money(m.price)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <span className="eyebrow">
                MANUAL ORDER
              </span>
              <h3>Ringkasan Pesanan</h3>
            </div>
          </div>

          <div className="form-stack">
            <label>
              Nama Pelanggan
              <input
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
                placeholder="Pelanggan Offline"
              />
            </label>

            <label>
              Telepon
              <input
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value
                  )
                }
                placeholder="08xxxxxxxxxx"
              />
            </label>

            <div className="manual-items">
              {entries.map((item) => {
                const isAyamGeprek =
                  item.m.categories?.name ===
                  'Ayam Geprek';

                return (
                  <div
                    className="manual-item"
                    key={item.m.id}
                  >
                    <div className="manual-item-main">
                      <b>{item.m.name}</b>
                      <small>
                        {money(item.m.price)}
                      </small>
                    </div>

                    <div className="manual-options">
                      {isAyamGeprek && (
                        <label>
                          Level
                          <select
                            value={
                              item.spiceLevel
                            }
                            onChange={(e) =>
                              updateSpice(
                                item.m.id,
                                e.target.value
                              )
                            }
                          >
                            <option value="tidak_pedas">
                              Tidak Pedas
                            </option>
                            <option value="sedang">
                              Sedang
                            </option>
                            <option value="pedas">
                              Pedas
                            </option>
                            <option value="extra_pedas">
                              Extra Pedas
                            </option>
                          </select>
                        </label>
                      )}
                    </div>

                    <div className="qty">
                      <button
                        type="button"
                        onClick={() =>
                          add(item.m, -1)
                        }
                      >
                        <Minus size={12} />
                      </button>

                      <b>{item.q}</b>

                      <button
                        type="button"
                        onClick={() =>
                          add(item.m, 1)
                        }
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {!entries.length && (
                <Empty
                  title="Belum ada item"
                  text="Klik menu untuk menambahkan pesanan."
                  icon={<ShoppingBag />}
                />
              )}
            </div>

            <div className="order-note-field">
              <label>Catatan Pesanan</label>
              <textarea
                rows="3"
                value={orderNotes}
                onChange={(e) =>
                  setOrderNotes(
                    e.target.value
                  )
                }
                placeholder="Contoh: sambal dipisah, nasi sedikit, jangan pakai timun..."
                maxLength={300}
              />
              <small>
                Catatan berlaku untuk seluruh pesanan.
              </small>
            </div>

            <div>
              <span className="form-caption">
                Sumber Penjualan
              </span>

              <div className="payment-grid">
                <button
                  type="button"
                  className={
                    salesChannel === 'offline'
                      ? 'selected'
                      : ''
                  }
                  onClick={() =>
                    setSalesChannel('offline')
                  }
                >
                  OFFLINE
                </button>

                <button
                  type="button"
                  className={
                    salesChannel === 'shopeefood'
                      ? 'selected'
                      : ''
                  }
                  onClick={() =>
                    setSalesChannel('shopeefood')
                  }
                >
                  SHOPEEFOOD
                </button>
              </div>
            </div>

            <div>
              <span className="form-caption">
                Metode Pembayaran
              </span>

              <div className="payment-grid">
                {[
                  'cash',
                  'qris',
                  'transfer'
                ].map((paymentMethod) => (
                  <button
                    type="button"
                    key={paymentMethod}
                    className={
                      method === paymentMethod
                        ? 'selected'
                        : ''
                    }
                    onClick={() =>
                      setMethod(paymentMethod)
                    }
                  >
                    {paymentMethod.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="summary-box">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>

            <button
              type="button"
              className="btn btn-primary full"
              onClick={save}
              disabled={saving}
            >
              {saving
                ? 'Menyimpan...'
                : 'Simpan Transaksi Manual'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
