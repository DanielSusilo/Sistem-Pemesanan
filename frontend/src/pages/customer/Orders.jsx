import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Check, Eye, MapPin, Pencil, ReceiptText, RefreshCw, Star, X } from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader.jsx';
import { Empty } from '../../components/shared/EmptyState.jsx';
import { OrderPeriodFilterBar, OrderSkeletonList } from '../../components/shared/OrderPeriodFilterBar.jsx';
import { OrderReviewModal } from '../../components/customer/OrderReviewModal.jsx';
import { money } from '../../utils/formatCurrency.js';
import { fmtDate, getJakartaDateKey, groupOrdersByJakartaDate } from '../../utils/formatDate.js';
import { spiceLabel } from '../../utils/cartStorage.js';
import { labels, paymentLabel } from '../../utils/orderHelpers.js';

export function CustomerOrderDetailModal({ order, onClose }) {
  if (!order) return null;
  const total =
    Number(order.total || 0) > 0
      ? Number(order.total)
      : (order.order_items || []).reduce(
          (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 0),
          0
        );

  return (
    <div className="review-modal-backdrop" onClick={onClose}>
      <div className="review-modal-panel" onClick={(e) => e.stopPropagation()}>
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
            <span className="eyebrow" style={{ fontSize: '11px' }}>{order.order_code}</span>
            <h3 className="heading" style={{ margin: 0, fontSize: '18px' }}>Detail Pesanan</h3>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <span className="text-caption text-muted">{fmtDate(order.ordered_at)}</span>
            <span className={`status-chip ${order.status}`}>{labels[order.status] || order.status}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
            {(order.order_items || []).map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', padding: '8px 0', borderBottom: '1px dashed #F1F5F9' }}>
                <div>
                  <strong style={{ fontSize: '13.5px', color: '#111827', display: 'block' }}>
                    {item.menu?.name || 'Menu'} × {item.quantity}
                  </strong>
                  {item.menu?.categories?.name === 'Ayam Geprek' && (
                    <small style={{ color: '#64748B', display: 'block' }}>
                      Level Sambal: {spiceLabel(item.spice_level)}
                    </small>
                  )}
                  {item.notes && (
                    <small style={{ color: '#EA580C', display: 'block' }}>{item.notes}</small>
                  )}
                </div>
                <strong style={{ fontSize: '13.5px', color: '#111827', whiteSpace: 'nowrap' }}>
                  {money(Number(item.unit_price || 0) * Number(item.quantity || 0))}
                </strong>
              </div>
            ))}
          </div>

          {order.order_notes && (
            <div className="customer-order-note">
              <strong>Catatan Pesanan</strong>
              <span>{order.order_notes}</span>
            </div>
          )}

          {order.address && (
            <div className="order-address">
              <MapPin size={14} />
              {order.address}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid #E5E7EB' }}>
            <span style={{ fontSize: '13px', color: '#475569' }}>
              {(order.payment_method || '-').toUpperCase()} · {paymentLabel(order)}
            </span>
            <strong style={{ fontSize: '16px', color: '#F97316' }}>{money(total)}</strong>
          </div>
        </div>

        <div style={{ padding: '14px 20px', borderTop: '1px solid #E5E7EB', background: '#F8FAFC', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

export function CustomerOrderCard({ order, myReview, onOpenReview, onOpenDetail }) {
  const storedTotal = Number(order?.total || 0);
  const total =
    storedTotal > 0
      ? storedTotal
      : (order?.order_items || []).reduce(
          (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 0),
          0
        );

  const flow = ['pending', 'confirmed', 'preparing', 'ready', 'completed'];
  const activeIndex = flow.indexOf(order.status);

  return (
    <article className="order-card">
      <div className="order-card-head">
        <div>
          <span className="eyebrow">{order.order_code}</span>
          <h3>{fmtDate(order.ordered_at)}</h3>
        </div>
        <span className={`status-chip ${order.status}`}>
          {labels[order.status] || order.status}
        </span>
      </div>

      {order.status !== 'cancelled' && (
        <div className="status-timeline">
          {flow.map((step, index) => (
            <div
              className={`timeline-step ${index <= activeIndex ? 'done' : ''}`}
              key={step}
            >
              <div className="timeline-dot">
                {(index < activeIndex || order.status === 'completed') && <Check size={11} />}
              </div>
              <span>{labels[step]}</span>
            </div>
          ))}
        </div>
      )}

      <div className="order-items-preview">
        {(order.order_items || []).map((item) => (
          <div className="order-history-item" key={item.id}>
            <div>
              <strong>
                {item.menu?.name || 'Menu'} × {item.quantity}
              </strong>
              {item.menu?.categories?.name === 'Ayam Geprek' && (
                <small>Level Sambal: {spiceLabel(item.spice_level)}</small>
              )}
              {item.notes && (
                <small style={{ color: 'var(--accent)', display: 'block', marginTop: '2px' }}>
                  {item.notes}
                </small>
              )}
            </div>
            <strong>{money(Number(item.unit_price) * item.quantity)}</strong>
          </div>
        ))}
      </div>

      {order.order_notes && (
        <div className="customer-order-note">
          <strong>Catatan Pesanan</strong>
          <span>{order.order_notes}</span>
        </div>
      )}

      <div className="order-card-footer">
        <span>
          {(order.payment_method || '-').toUpperCase()} · {paymentLabel(order)}
        </span>
        <strong>{money(total)}</strong>
      </div>

      {onOpenDetail && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: '12px' }}
            onClick={onOpenDetail}
          >
            <Eye size={13} /> Lihat Detail
          </button>
        </div>
      )}

      {order.address && (
        <div className="order-address">
          <MapPin size={14} />
          {order.address}
        </div>
      )}

      {order.status === 'completed' && (
        <div className="order-completed-review-box">
          {myReview ? (
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Star size={16} fill="#F59E0B" color="#F59E0B" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#9A3412' }}>
                  Penilaianmu: {myReview.rating}/5 · Terima kasih sudah menilai!
                </span>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '12px' }}
                onClick={onOpenReview}
              >
                <Pencil size={13} /> Edit Penilaian
              </button>
            </div>
          ) : (
            <>
              <p style={{ margin: 0, fontSize: '13px', color: '#7C2D12', lineHeight: 1.5 }}>
                Pesanan kamu sudah selesai! Terima kasih sudah memesan di Ayam Geprek Dapoer Sari. Yuk, berikan penilaian untuk membantu kami menjadi lebih baik.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '8px 16px', fontSize: '13px' }}
                  onClick={onOpenReview}
                >
                  <Star size={15} fill="#FFFFFF" color="#FFFFFF" /> Beri Penilaian
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
}

export function CustomerOrders({ api, show, recSummary, onRefreshRecommendations }) {
  const [orders, setOrders] = useState(() => api.getCached('/my/orders?period=last_30_days') || []);
  const [loading, setLoading] = useState(() => !api.getCached('/my/orders?period=last_30_days'));
  const [loadError, setLoadError] = useState('');
  const [reviewOrder, setReviewOrder] = useState(null);
  const [detailOrder, setDetailOrder] = useState(null);
  const inFlightRef = useRef(false);

  const [period, setPeriod] = useState('last_30_days');
  const [draftStart, setDraftStart] = useState('');
  const [draftEnd, setDraftEnd] = useState('');
  const [appliedStart, setAppliedStart] = useState('');
  const [appliedEnd, setAppliedEnd] = useState('');
  const [customError, setCustomError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const previousRef = useRef({});

  const notifyStatus = useCallback(
    (order) => {
      if (order.status === 'preparing') {
        show(`Pesanan ${order.order_code} sedang disiapkan.`);
      }
      if (order.status === 'ready') {
        show(`Pesanan ${order.order_code} sudah siap diambil.`);
      }
      if (order.status === 'cancelled') {
        show(`Pesanan ${order.order_code} ditolak kasir.`, 'error');
      }
    },
    [show]
  );

  const buildOrdersUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (period === 'custom') {
      if (appliedStart && appliedEnd) {
        params.set('period', 'custom');
        params.set('startDate', appliedStart);
        params.set('endDate', appliedEnd);
      } else {
        params.set('period', 'last_30_days');
      }
    } else {
      params.set('period', period);
    }
    if (statusFilter && statusFilter !== 'all') {
      params.set('status', statusFilter);
    }
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    }
    return `/my/orders?${params.toString()}`;
  }, [period, appliedStart, appliedEnd, statusFilter, searchQuery]);

  const load = useCallback(
    async (notifyChange = true, showLoader = false) => {
      if (inFlightRef.current) return;
      const url = buildOrdersUrl();
      const cached = api.getCached(url);
      if (cached && showLoader) {
        setOrders(cached);
        setLoading(false);
      } else if (showLoader && !cached) {
        setLoading(true);
      }
      inFlightRef.current = true;
      setLoadError('');
      try {
        const data = await api(url, { skipCache: !showLoader });
        const list = Array.isArray(data) ? data : [];

        if (notifyChange && orders.length) {
          list.forEach((order) => {
            const old = previousRef.current[order.id];
            if (old && old !== order.status) {
              notifyStatus(order);
            }
            previousRef.current[order.id] = order.status;
          });
        } else {
          list.forEach((order) => {
            previousRef.current[order.id] = order.status;
          });
        }

        setOrders(list);
      } catch (error) {
        if (!cached) {
          setLoadError(error.message || 'Gagal memuat riwayat pesanan.');
        }
        if (showLoader && !cached) show(error.message, 'error');
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [api, buildOrdersUrl, notifyStatus, orders.length, show]
  );

  useEffect(() => {
    load(false, true);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        load(true, false);
      }
    }, 10000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        load(true, false);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  const handleSelectPeriod = (nextPeriod) => {
    setCustomError('');
    setPeriod(nextPeriod);
    if (nextPeriod === 'custom' && !draftStart && !draftEnd) {
      const todayStr = getJakartaDateKey(new Date().toISOString());
      setDraftStart(todayStr);
      setDraftEnd(todayStr);
    }
  };

  const handleApplyCustom = () => {
    if (!draftStart || !draftEnd) {
      setCustomError('Silakan pilih Tanggal Mulai dan Tanggal Selesai.');
      return;
    }
    if (draftStart > draftEnd) {
      setCustomError('Tanggal mulai tidak boleh melebihi tanggal selesai.');
      return;
    }
    setCustomError('');
    setAppliedStart(draftStart);
    setAppliedEnd(draftEnd);
  };

  const handleResetCustom = () => {
    setCustomError('');
    setDraftStart('');
    setDraftEnd('');
    setAppliedStart('');
    setAppliedEnd('');
    setPeriod('last_30_days');
  };

  const groupedOrders = useMemo(() => groupOrdersByJakartaDate(orders), [orders]);

  return (
    <div className="flex flex-col p-4 md:p-6 gap-5">
      <PageHeader
        eyebrow="ORDER TRACKING"
        title="Riwayat Pesanan"
        description="Pantau status pesanan aktif dan temukan riwayat pesananmu berdasarkan periode waktu."
      />

      <OrderPeriodFilterBar
        period={period}
        onSelectPeriod={handleSelectPeriod}
        draftStart={draftStart}
        draftEnd={draftEnd}
        onDraftStartChange={setDraftStart}
        onDraftEndChange={setDraftEnd}
        appliedStart={appliedStart}
        appliedEnd={appliedEnd}
        onApplyCustom={handleApplyCustom}
        onResetCustom={handleResetCustom}
        customError={customError}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {loading ? (
        <OrderSkeletonList count={3} />
      ) : loadError ? (
        <div className="card p-6 text-center flex flex-col items-center gap-3">
          <p className="text-body" style={{ color: '#DC2626', margin: 0 }}>{loadError}</p>
          <button type="button" className="btn btn-primary" onClick={() => load(false, true)}>
            <RefreshCw size={15} /> Coba Lagi
          </button>
        </div>
      ) : orders.length === 0 ? (
        <Empty
          title="Belum ada pesanan pada periode ini"
          text="Coba ubah filter periode waktu, status, atau kata kunci pencarian."
          icon={<ReceiptText size={28} />}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {groupedOrders.map((group) => (
            <div key={group.key} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="order-date-group-header">
                <span className="order-date-group-title">{group.label}</span>
                <span className="text-caption text-muted">{group.items.length} pesanan</span>
              </div>
              <div className="order-history-list">
                {group.items.map((order) => (
                  <CustomerOrderCard
                    key={order.id}
                    order={order}
                    myReview={recSummary?.myReviewedOrders?.[order.id] || null}
                    onOpenReview={() => setReviewOrder(order)}
                    onOpenDetail={() => setDetailOrder(order)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {detailOrder && (
        <CustomerOrderDetailModal order={detailOrder} onClose={() => setDetailOrder(null)} />
      )}

      {reviewOrder && (
        <OrderReviewModal
          order={reviewOrder}
          existingReview={recSummary?.myReviewedOrders?.[reviewOrder.id] || null}
          api={api}
          show={show}
          onClose={() => setReviewOrder(null)}
          onSubmitted={() => {
            setReviewOrder(null);
            if (onRefreshRecommendations) onRefreshRecommendations();
          }}
        />
      )}
    </div>
  );
}
