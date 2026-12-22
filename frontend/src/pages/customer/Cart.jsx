import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Minus, Plus, ShoppingBag, Trash2, WalletCards } from 'lucide-react';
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

  return (
    <>
      <div className="flex flex-col p-6 gap-6">
        <PageHeader
          eyebrow="KERANJANG & CHECKOUT"
          title="Checkout Pesanan"
          description="Cek pilihan variasi, atur pembayaran, dan kirim pesanan."
        />

        <div className="checkout-layout">
          <section className="card">
            <div className="card-header">
              <div>
                <span className="eyebrow">YOUR ORDER</span>
                <h3>Keranjang</h3>
              </div>
              <span className="count-badge">
                {entries.reduce((sum, item) => sum + item.quantity, 0)} item
              </span>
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
                        <button type="button" onClick={() => updateQty(item.key, -1)}>
                          <Minus size={13} />
                        </button>
                        <b>{item.quantity}</b>
                        <button type="button" onClick={() => updateQty(item.key, 1)}>
                          <Plus size={13} />
                        </button>
                      </div>

                      <div className="cart-item-price">{money(itemTotal)}</div>

                      <button
                        type="button"
                        className="icon-danger"
                        onClick={() => removeItem(item.key)}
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

          <aside className="card checkout-side">
            <span className="eyebrow">CUSTOMER DETAILS</span>
            <h3>Detail Pesanan</h3>

            <div className="form-stack">
              <div className="checkout-profile-box">
                <div className="checkout-profile-head">
                  <div>
                    <span className="eyebrow">DATA PELANGGAN</span>
                    <h4>Informasi Pengiriman</h4>
                  </div>
                  <Link to="/pengaturan" className="profile-edit-link">Ubah</Link>
                </div>

                <div className="checkout-profile-row">
                  <strong>{profile.full_name || 'Belum diisi'}</strong>
                  <span>Nama pelanggan</span>
                </div>
                <div className="checkout-profile-row">
                  <strong>{profile.phone || 'Belum diisi'}</strong>
                  <span>Nomor telepon</span>
                </div>
                <div className="checkout-profile-row">
                  <strong>{profile.address || 'Belum diisi'}</strong>
                  <span>Alamat</span>
                </div>

                <div className="checkout-location">
                  <MapPin size={15} />
                  <div>
                    <strong>Lokasi Pemesan</strong>
                    <span>
                      {profile.latitude !== null &&
                      profile.latitude !== undefined &&
                      profile.longitude !== null &&
                      profile.longitude !== undefined
                        ? `${Number(profile.latitude).toFixed(6)}, ${Number(profile.longitude).toFixed(6)}`
                        : 'Lokasi belum ditentukan'}
                    </span>
                    {profile.latitude !== null &&
                      profile.latitude !== undefined &&
                      profile.longitude !== null &&
                      profile.longitude !== undefined && (
                        <a
                          href={`https://www.google.com/maps?q=${profile.latitude},${profile.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Lihat titik di Google Maps
                        </a>
                      )}
                  </div>
                </div>
              </div>

              <div className="order-note-field">
                <label>Catatan Umum Pesanan</label>
                <textarea
                  rows="3"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Contoh: antar ke pintu, hubungi sebelum tiba..."
                  maxLength={300}
                />
                <small>Catatan tambahan untuk keseluruhan pesanan.</small>
              </div>

              <div>
                <span className="form-caption">Metode Pembayaran</span>
                <div className="payment-grid">
                  {['cash', 'qris', 'transfer'].map((method) => (
                    <button
                      type="button"
                      key={method}
                      className={paymentMethod === method ? 'selected' : ''}
                      onClick={() => setPaymentMethod(method)}
                    >
                      <WalletCards size={15} />
                      {method === 'cash' ? 'CASH' : method === 'qris' ? 'QRIS' : 'TRANSFER'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="summary-box">
                <span>Total Pesanan</span>
                <strong>{money(total)}</strong>
              </div>

              <button
                className="btn btn-primary full"
                onClick={checkout}
                disabled={submitting || !entries.length}
              >
                {submitting ? 'Mengirim...' : 'Checkout Pesanan'}
              </button>
            </div>
          </aside>
        </div>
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
