import React from 'react';
import { Check, CheckCircle2, Package, Printer, Utensils, X } from 'lucide-react';
import { Status } from '../shared/StatusBadge.jsx';
import { money } from '../../utils/formatCurrency.js';
import { fmtDate } from '../../utils/formatDate.js';
import { spiceLabel } from '../../utils/cartStorage.js';

export function CashierOrderDetailModal({ order, onClose, onUpdateStatus, onPrintReceipt }) {
  if (!order) return null;

  const total =
    (order.order_items || []).reduce(
      (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 0),
      0
    ) || Number(order.total || 0);

  const paymentStatus = order.status === 'completed' ? 'paid' : 'pending';

  return (
    <div className="cat-modal-backdrop" onClick={onClose} style={{ zIndex: 9999 }}>
      <div
        className="cat-modal-content p-6"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '640px', width: '92%', maxHeight: '90vh', overflowY: 'auto' }}
      >
        <div className="flex items-center justify-between pb-4 border-b">
          <div>
            <div className="flex items-center gap-2">
              <span className="eyebrow" style={{ margin: 0 }}>DETAIL PESANAN</span>
              <Status status={order.status} />
            </div>
            <h3 className="heading" style={{ fontSize: '20px', marginTop: '4px', margin: 0 }}>
              {order.order_code}
            </h3>
            <span className="text-caption text-muted">
              {fmtDate(order.ordered_at)} · Saluran: {(order.sales_channel || 'website').toUpperCase()}
            </span>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="checkout-profile-box mt-4">
          <div className="checkout-profile-row">
            <strong>{order.customer_name || 'Pelanggan'}</strong>
            <span>Nama Pemesan</span>
          </div>
          {order.customer_phone && (
            <div className="checkout-profile-row">
              <strong>{order.customer_phone}</strong>
              <span>Nomor Telepon</span>
            </div>
          )}
          {order.address && (
            <div className="checkout-profile-row">
              <strong>{order.address}</strong>
              <span>Alamat Pengantaran</span>
            </div>
          )}
        </div>

        <div className="mt-4">
          <span className="eyebrow">DAFTAR MENU PESANAN</span>
          <div className="order-items mt-2">
            {(order.order_items || []).map((item) => {
              const isAyamGeprek = item.menu?.categories?.name === 'Ayam Geprek';
              const itemTotal = Number(item.unit_price || 0) * Number(item.quantity || 0);

              return (
                <div
                  className="cashier-order-item"
                  key={item.id}
                  style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,0.05)' }}
                >
                  <div>
                    <strong style={{ fontSize: '14px' }}>
                      {item.menu?.name || 'Menu'} × {item.quantity}
                    </strong>
                    {isAyamGeprek && (
                      <small style={{ display: 'block', color: 'var(--muted)', marginTop: '2px' }}>
                        Level Sambal: {spiceLabel(item.spice_level)}
                      </small>
                    )}
                    {item.notes && (
                      <small style={{ color: 'var(--accent)', display: 'block', marginTop: '3px', fontWeight: 500 }}>
                        {item.notes}
                      </small>
                    )}
                  </div>
                  <b style={{ fontSize: '14px' }}>{money(itemTotal)}</b>
                </div>
              );
            })}
          </div>
        </div>

        {order.order_notes && (
          <div className="cashier-order-note mt-3">
            <strong>Catatan Keseluruhan:</strong>
            <span>{order.order_notes}</span>
          </div>
        )}

        <div className="cashier-payment-info mt-4">
          <div>
            <span>Metode Bayar</span>
            <strong>{(order.payment_method || '-').toUpperCase()}</strong>
          </div>
          <div>
            <span>Status Bayar</span>
            <strong className={paymentStatus === 'paid' ? 'payment-paid' : 'payment-pending'}>
              {paymentStatus === 'paid' ? 'LUNAS' : 'MENUNGGU'}
            </strong>
          </div>
          <div>
            <span>Total Pembayaran</span>
            <strong style={{ color: 'var(--accent)', fontSize: '16px' }}>{money(total)}</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t mt-5">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onPrintReceipt && onPrintReceipt(order)}
          >
            <Printer size={15} /> Cetak Struk
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {order.status === 'pending' && (
              <>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => onUpdateStatus(order, 'cancelled')}
                >
                  Tolak Pesanan
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onUpdateStatus(order, 'confirmed')}
                >
                  <Check size={15} /> Terima Pesanan
                </button>
              </>
            )}

            {order.status === 'confirmed' && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onUpdateStatus(order, 'preparing')}
              >
                <Utensils size={15} /> Mulai Siapkan
              </button>
            )}

            {order.status === 'preparing' && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onUpdateStatus(order, 'ready')}
              >
                <Package size={15} /> Tandai Siap Diambil
              </button>
            )}

            {order.status === 'ready' && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onUpdateStatus(order, 'completed')}
              >
                <CheckCircle2 size={15} /> Selesaikan & Lunas
              </button>
            )}

            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
