import { money } from './formatCurrency.js';
import { fmtDate } from './formatDate.js';
import { spiceLabel } from './cartStorage.js';

export const labels = {
  pending: 'Menunggu',
  confirmed: 'Diterima',
  preparing: 'Sedang Disiapkan',
  ready: 'Siap Diambil',
  completed: 'Selesai',
  cancelled: 'Ditolak'
};

export const paymentState = (order) =>
  order?.status === 'completed' ? 'paid' : 'pending';

export const paymentLabel = (order) =>
  order?.status === 'completed' ? 'Lunas' : 'Menunggu Pembayaran';

export const STAR_LABELS = {
  1: 'Sangat Buruk',
  2: 'Buruk',
  3: 'Cukup',
  4: 'Baik',
  5: 'Sangat Baik'
};

export function esc(x) {
  return String(x ?? '').replace(
    /[&<>"']/g,
    (m) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[m])
  );
}

export function printReceipt(order) {
  const total =
    Number(order.total || 0) > 0
      ? Number(order.total)
      : (order.order_items || []).reduce(
          (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 0),
          0
        );

  const itemsHtml = (order.order_items || [])
    .map(
      (i) => `
        <div class="row">
          <div>
            <strong>${esc(i.menu?.name || 'Menu')} × ${i.quantity}</strong>
            ${
              i.menu?.categories?.name === 'Ayam Geprek'
                ? `<div class="sub">Level: ${esc(spiceLabel(i.spice_level))}</div>`
                : ''
            }
            ${i.notes ? `<div class="sub">${esc(i.notes)}</div>` : ''}
          </div>
          <div><strong>${money(Number(i.unit_price || 0) * Number(i.quantity || 0))}</strong></div>
        </div>
      `
    )
    .join('');

  const w = window.open('', '_blank', 'width=420,height=700');
  if (!w) {
    alert('Izinkan pop-up browser untuk mencetak struk.');
    return;
  }

  w.document.write(`
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Struk ${esc(order.order_code)}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111827; padding: 20px; max-width: 340px; margin: auto; }
          h2 { margin: 0; font-size: 18px; text-align: center; }
          p { margin: 4px 0; font-size: 12px; color: #555; text-align: center; }
          hr { border: 0; border-top: 1px dashed #ccc; margin: 14px 0; }
          .meta { font-size: 12px; margin-bottom: 6px; display: flex; justify-content: space-between; gap: 10px; }
          .row { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; margin: 8px 0; }
          .sub { font-size: 11px; color: #666; }
          .total { display: flex; justify-content: space-between; font-size: 16px; font-weight: bold; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h2>Ayam Geprek Dapoer Sari</h2>
        <p>Struk Pesanan Pelanggan</p>
        <hr />
        <div class="meta"><span>No. Pesanan</span><strong>${esc(order.order_code)}</strong></div>
        <div class="meta"><span>Tanggal</span><span>${esc(fmtDate(order.ordered_at))}</span></div>
        <div class="meta"><span>Pelanggan</span><span>${esc(order.customer_name || '-')}</span></div>
        <div class="meta"><span>Pembayaran</span><span>${esc((order.payment_method || '-').toUpperCase())} (${esc(paymentLabel(order))})</span></div>
        <hr />
        ${itemsHtml}
        <hr />
        <div class="total"><span>TOTAL</span><span>${money(total)}</span></div>
        <hr />
        <p>Terima kasih telah memesan!</p>
        <button onclick="window.print()" style="width:100%;padding:10px;margin-top:12px;">Cetak Struk</button>
      </body>
    </html>
  `);
  w.document.close();
}
