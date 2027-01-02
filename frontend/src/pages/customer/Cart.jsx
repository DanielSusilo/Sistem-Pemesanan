import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Minus, Pencil, Plus, ShoppingBag, Trash2, User, WalletCards } from 'lucide-react';
import { VariationModal, CustomizationSummary } from '../../VariationModal.jsx';
import { PageHeader } from '../../components/shared/PageHeader.jsx';
import { Empty } from '../../components/shared/EmptyState.jsx';
import { money } from '../../utils/formatCurrency.js';
import { loadCart, normalizeCart, saveCart } from '../../utils/cartStorage.js';

export function CustomerCart({ api, profile, show }) {
  const [menu, setMenu] = useState(() => api.getCached('/menu') || []);
  const [cart, setCart] = useState(normalizeCart(loadCart()));
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editKey, setEditKey] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .swr('/menu', { onUpdate: (data) => setMenu(data || []) })
      .catch((e) => show(e.message, 'error'));
  }, [api, show]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  const entries = Object.entries(cart)
    .map(([key, item]) => {
      const productId = Number(item?.productId || key.split('_')[0]);
      const menuItem = menu.find((m) => m.id === productId);
      return {
        key,
        menu: menuItem,
        productId,
        quantity: Number(item?.quantity || 0),
        spiceLevel: item?.spiceLevel || 'sedang',
        toppings: item?.toppings || [],
        addOns: item?.addOns || [],
        sideMenu: item?.sideMenu || null,
        selectedOptions: item?.selectedOptions || [],
        notes: item?.notes || '',
        totalPrice: Number(item?.totalPrice || 0)
      };
    })
    .filter((item) => item.menu && item.quantity > 0);

  const total = entries.reduce((sum, item) => {
    if (item.totalPrice > 0) return sum + item.totalPrice;
    return sum + Number(item.menu.price) * item.quantity;
  }, 0);

  const removeItem = (key) => {
    setCart((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    show('Item dihapus dari keranjang.');
  };

  const updateQty = (key, delta) => {
    setCart((current) => {
      const existing = current[key] || { quantity: 0 };
      const quantity = Math.max(0, Number(existing.quantity || 0) + delta);
      const next = { ...current };
      if (quantity === 0) {
        delete next[key];
      } else {
        const perItem = existing.totalPrice
          ? existing.totalPrice / (existing.quantity || 1)
          : Number(menu.find((m) => m.id === existing.productId || m.id === Number(key.split('_')[0]))?.price || 0);
        next[key] = { ...existing, quantity, totalPrice: perItem * quantity };
      }
      return next;
    });
  };

  const handleEditConfirm = (varData) => {
    setCart((current) => ({
      ...current,
      [editKey]: {
        quantity: varData.quantity,
        spiceLevel: varData.spiceLevel,
        toppings: varData.toppings,
        addOns: varData.addOns || [],
        sideMenu: varData.sideMenu,
        selectedOptions: varData.selectedOptions || [],
        notes: varData.notes,
        totalPrice: varData.totalPrice,
        productId: varData.productId
      }
    }));
    show('Variasi pesanan diperbarui.');
    setEditKey(null);
  };

  const checkout = async () => {
    if (!entries.length) {
      show('Keranjang masih kosong.', 'error');
      return;
    }
    if (!profile.full_name?.trim()) {
      show('Nama pelanggan belum lengkap. Isi di Pengaturan.', 'error');
      navigate('/pengaturan');
      return;
    }
    if (!profile.phone?.trim()) {
      show('Nomor telepon belum diisi. Lengkapi di Pengaturan.', 'error');
      navigate('/pengaturan');
      return;
    }
    if (!profile.address?.trim()) {
      show('Alamat belum diisi. Lengkapi di Pengaturan.', 'error');
      navigate('/pengaturan');
      return;
    }

    setSubmitting(true);
    try {
      const result = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: profile.full_name,
          customerPhone: profile.phone,
          address: profile.address,
          latitude: profile.latitude ?? null,
          longitude: profile.longitude ?? null,
          orderNotes: orderNotes.trim() || null,
          salesChannel: 'website',
          paymentMethod,
          items: entries.map((item) => ({
            menuId: item.menu.id,
            quantity: item.quantity,
            spiceLevel: item.spiceLevel || 'sedang',
            selectedOptions: item.selectedOptions || [],
            addOns: item.addOns || [],
            notes:
              [
                item.selectedOptions?.length
                  ? `Variasi: ${item.selectedOptions
                      .map((o) => `${o.name}${Number(o.price) > 0 ? ` (+Rp${Number(o.price).toLocaleString('id-ID')})` : ''}`)
                      .join(', ')}`
                  : '',
                item.toppings?.length ? `Topping: ${item.toppings.map((t) => t.name).join(', ')}` : '',
                item.addOns?.length ? `Add On: ${item.addOns.map((a) => a.name).join(', ')}` : '',
                item.sideMenu?.name ? `Minuman: ${item.sideMenu.name}` : '',
                item.notes ? item.notes : ''
              ]
                .filter(Boolean)
                .join(' | ') || null
          }))
        })
      });

      setCart({});
      saveCart({});
      setOrderNotes('');
      show(`Pesanan ${result.order_code} berhasil dikirim ke kasir.`);
      navigate('/pesanan');
    } catch (error) {
      show(error.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const editEntry = editKey ? entries.find((e) => e.key === editKey) : null;
  const totalItemsCount = entries.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div className="flex flex-col p-4 md:p-6 gap-5" style={{ maxWidth: '920px', width: '100%', margin: '0 auto' }}>
        <PageHeader
          eyebrow="PEMESANAN"
          title="Keranjang dan Checkout"
          description="Periksa produk pilihan Anda, tambahkan catatan, pilih metode pembayaran, lalu checkout."
        />

        {/* 1. DETAIL PELANGGAN RINGKAS */}
        <section className="card p-4 md:p-5" style={{ background: '#FFFFFF' }}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: '#FFF7ED',
                  color: '#F97316',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <User size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <span className="eyebrow" style={{ fontSize: '10.5px', display: 'block' }}>
                  DETAIL PELANGGAN
                </span>
                <strong style={{ fontSize: '15px', color: '#111827', display: 'block' }}>
                  {profile?.full_name || 'Nama belum diisi'}
                </strong>
                <span style={{ fontSize: '13px', color: '#64748B', display: 'block' }}>
                  {profile?.phone || 'Nomor telepon belum diisi'}
                </span>
              </div>
            </div>

            <Link
              to="/pengaturan"
              className="btn btn-secondary"
              style={{ padding: '7px 14px', fontSize: '12.5px', flexShrink: 0 }}
            >
              <Pencil size={13} /> Ubah
            </Link>
          </div>
        </section>

        {/* 2. DAFTAR KERANJANG (BAGIAN UTAMA) */}
        <section className="card p-4 md:p-5" style={{ background: '#FFFFFF' }}>
          <div className="card-header">
            <div>
              <span className="eyebrow">DAFTAR PESANAN</span>
              <h3>Produk Dipilih</h3>
            </div>
            <span className="count-badge">{totalItemsCount} item</span>
          </div>

          {entries.length ? (
            <div className="cart-list">
              {entries.map((item) => {
                const itemTotal =
                  item.totalPrice > 0 ? item.totalPrice : Number(item.menu.price) * item.quantity;

                return (
                  <div className="cart-row" key={item.key}>
                    <div className="cart-image">
                      {item.menu.image_url ? (
                        <img src={item.menu.image_url} alt={item.menu.name} />
                      ) : (
                        '🍗'
                      )}
                    </div>

                    <div className="cart-row-var">
                      <strong>{item.menu.name}</strong>
                      <span className="cart-unit-price-inline">{money(item.menu.price)} / item</span>

                      <CustomizationSummary
                        spiceLevel={item.spiceLevel}
                        toppings={item.toppings}
                        addOns={item.addOns}
                        sideMenu={item.sideMenu}
                        selectedOptions={item.selectedOptions}
                        notes={item.notes}
                      />

                      <button
                        type="button"
                        className="cart-edit-btn"
                        onClick={() => setEditKey(item.key)}
                      >
                        Edit Variasi
                      </button>
                    </div>

                    <div className="qty-controls">
                      <button type="button" onClick={() => updateQty(item.key, -1)} aria-label="Kurangi jumlah">
                        <Minus size={13} />
                      </button>
                      <b>{item.quantity}</b>
                      <button type="button" onClick={() => updateQty(item.key, 1)} aria-label="Tambah jumlah">
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="cart-item-price">{money(itemTotal)}</div>

                    <button
                      type="button"
                      className="icon-danger"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Hapus ${item.menu.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <Empty
              title="Keranjang kosong"
              text="Pilih menu dan tentukan variasi untuk mulai membuat pesanan."
              icon={<ShoppingBag size={27} />}
            />
          )}
        </section>

        {/* 3. CATATAN PEMESANAN */}
        <section className="card p-4 md:p-5" style={{ background: '#FFFFFF' }}>
          <div className="order-note-field">
            <label htmlFor="cart-order-notes" style={{ fontSize: '15px', fontWeight: 700, color: '#111827' }}>
              Catatan Pemesanan
            </label>
            <textarea
              id="cart-order-notes"
              rows="3"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Tulis catatan tambahan untuk pesanan Anda..."
              maxLength={300}
            />
            <small>Opsional — contoh: sambal dipisah, jangan terlalu pedas, tanpa bawang.</small>
          </div>
        </section>

        {/* 4. METODE PEMBAYARAN */}
        <section className="card p-4 md:p-5 flex flex-col gap-3" style={{ background: '#FFFFFF' }}>
          <div>
            <span className="eyebrow" style={{ fontSize: '10.5px' }}>PEMBAYARAN</span>
            <h3 style={{ margin: '2px 0 0', fontSize: '16px' }}>Metode Pembayaran</h3>
          </div>
          <div className="payment-grid">
            {[
              { id: 'cash', label: 'CASH', desc: 'Bayar tunai di kasir' },
              { id: 'qris', label: 'QRIS', desc: 'Scan QRIS instan' },
              { id: 'transfer', label: 'TRANSFER', desc: 'Transfer bank' }
            ].map((m) => {
              const isSelected = paymentMethod === m.id;
              return (
                <button
                  type="button"
                  key={m.id}
                  className={isSelected ? 'selected' : ''}
                  onClick={() => setPaymentMethod(m.id)}
                  aria-pressed={isSelected}
                  style={{ justifyContent: 'space-between', padding: '12px 14px' }}
                >
                  <span className="flex items-center gap-2">
                    <WalletCards size={16} />
                    <span>{m.label}</span>
                  </span>
                  {isSelected && <Check size={15} />}
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. RINGKASAN PEMBAYARAN & TOMBOL CHECKOUT */}
        <section className="card p-4 md:p-5 flex flex-col gap-4" style={{ background: '#FFFFFF' }}>
          <div>
            <span className="eyebrow" style={{ fontSize: '10.5px' }}>RINGKASAN</span>
            <h3 style={{ margin: '2px 0 0', fontSize: '16px' }}>Ringkasan Pembayaran</h3>
          </div>

          <div className="flex flex-col gap-2" style={{ fontSize: '14px', color: '#475569' }}>
            <div className="flex items-center justify-between">
              <span>Subtotal Pesanan ({totalItemsCount} item)</span>
              <strong style={{ color: '#111827' }}>{money(total)}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Biaya Tambahan</span>
              <span style={{ color: '#16A34A', fontWeight: 600 }}>Gratis</span>
            </div>
          </div>

          <div className="summary-box">
            <span>Total Pembayaran</span>
            <strong>{money(total)}</strong>
          </div>

          <button
            type="button"
            className="btn btn-primary full"
            style={{ minHeight: '50px', fontSize: '15px', fontWeight: 700 }}
            onClick={checkout}
            disabled={submitting || !entries.length}
          >
            {submitting ? 'Memproses Pesanan...' : 'Checkout Pesanan'}
          </button>
        </section>
      </div>

      {editKey && editEntry && (
        <VariationModal
          product={editEntry.menu}
          initial={{
            spiceLevel: editEntry.spiceLevel,
            toppings: editEntry.toppings,
            addOns: editEntry.addOns,
            sideMenu: editEntry.sideMenu,
            selectedOptions: editEntry.selectedOptions,
            notes: editEntry.notes,
            quantity: editEntry.quantity
          }}
          onConfirm={handleEditConfirm}
          onClose={() => setEditKey(null)}
          isEdit
          api={api}
        />
      )}
    </>
  );
}
