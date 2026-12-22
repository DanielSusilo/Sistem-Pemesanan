import React, { useState, useEffect, useCallback } from 'react';
import { Check, CheckCircle2, Clock3, Eye, MapPin, Package, Printer, ReceiptText, RefreshCw, Utensils } from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader.jsx';
import { Empty } from '../../components/shared/EmptyState.jsx';
import { Status } from '../../components/shared/StatusBadge.jsx';
import { OrderPeriodFilterBar, OrderSkeletonList } from '../../components/shared/OrderPeriodFilterBar.jsx';
import { CashierOrderDetailModal } from '../../components/cashier/OrderDetailModal.jsx';
import { money } from '../../utils/formatCurrency.js';
import { fmtDate, getJakartaDateKey, groupOrdersByJakartaDate } from '../../utils/formatDate.js';
import { spiceLabel } from '../../utils/cartStorage.js';
import { labels, printReceipt } from '../../utils/orderHelpers.js';
export function CashierOrders({
  api,
  show
}) {
  const [activeOrders, setActiveOrders] = useState(() => api.getCached('/cashier/orders') || []);
  const [historyOrders, setHistoryOrders] = useState(() => api.getCached('/cashier/orders?period=today') || []);
  const [activeLoading, setActiveLoading] = useState(() => !api.getCached('/cashier/orders'));
  const [historyLoading, setHistoryLoading] = useState(() => !api.getCached('/cashier/orders?period=today'));
  const [historyError, setHistoryError] = useState('');
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'history'
  const [selectedOrder, setSelectedOrder] = useState(null);
  const activeInFlightRef = React.useRef(false);

  // History filter states
  const [period, setPeriod] = useState('today');
  const [draftStart, setDraftStart] = useState('');
  const [draftEnd, setDraftEnd] = useState('');
  const [appliedStart, setAppliedStart] = useState('');
  const [appliedEnd, setAppliedEnd] = useState('');
  const [customError, setCustomError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const calculateOrderTotal = (order) => {
    const storedTotal = Number(order?.total || 0);
    if (storedTotal > 0) return storedTotal;
    return (order?.order_items || []).reduce(
      (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 0),
      0
    );
  };

  const loadActive = React.useCallback(async () => {
    if (activeInFlightRef.current) return;
    activeInFlightRef.current = true;
    try {
      const data = await api('/cashier/orders', { skipCache: true });
      setActiveOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      if (!activeOrders.length) show(error.message, 'error');
    } finally {
      activeInFlightRef.current = false;
      setActiveLoading(false);
    }
  }, [api, show, activeOrders.length]);

  const buildHistoryUrl = React.useCallback(() => {
    const params = new URLSearchParams();
    if (period === 'custom') {
      if (appliedStart && appliedEnd) {
        params.set('period', 'custom');
        params.set('startDate', appliedStart);
        params.set('endDate', appliedEnd);
      } else {
        params.set('period', 'today');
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
    return `/cashier/orders?${params.toString()}`;
  }, [period, appliedStart, appliedEnd, statusFilter, searchQuery]);

  const loadHistory = React.useCallback(
    async (showLoader = false) => {
      if (showLoader) setHistoryLoading(true);
      setHistoryError('');
      try {
        const data = await api(buildHistoryUrl());
        const list = Array.isArray(data) ? data : [];
        setHistoryOrders(list);
      } catch (error) {
        setHistoryError(error.message || 'Gagal memuat riwayat pesanan.');
      } finally {
        setHistoryLoading(false);
      }
    },
    [api, buildHistoryUrl]
  );

  useEffect(() => {
    loadActive();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadActive();
      }
    }, 10000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        loadActive();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [loadActive]);

  useEffect(() => {
    loadHistory(true);
  }, [loadHistory]);

  const load = async () => {
    await Promise.all([loadActive(), loadHistory(false)]);
  };


  const updateStatus =
    async (
      order,
      status
    ) => {

      try {

        await api(
          `/cashier/orders/${order.id}/status`,
          {
            method:
              'PATCH',

            body:
              JSON.stringify({
                status
              })
          }
        );


        show(
          `${order.order_code} berhasil diubah menjadi ${labels[status]}.`
        );


        await load();

      } catch(error) {

        show(
          error.message,
          'error'
        );

      }
    };


  const cancelOrder =
    async (
      order
    ) => {

      const yakin =
        window.confirm(
          `Tolak pesanan ${order.order_code}?`
        );

      if (!yakin) {
        return;
      }

      await updateStatus(
        order,
        'cancelled'
      );
    };


  const completeOrder =
    async (
      order
    ) => {

      try {

        await api(
          `/cashier/orders/${order.id}/status`,
          {
            method:
              'PATCH',

            body:
              JSON.stringify({
                status:
                  'completed'
              })
          }
        );


        show(
          `Pesanan ${order.order_code} berhasil diselesaikan dan pembayaran dinyatakan lunas.`
        );


        await load();

      } catch(error) {

        show(
          error.message,
          'error'
        );

      }

    };


  if (activeLoading && activeOrders.length === 0) {
    return (
      <div className="flex flex-col p-6 gap-6">
        <PageHeader
          eyebrow="ORDER MANAGEMENT"
          title="Kelola Pesanan"
          description="Terima, proses, dan selesaikan pesanan pelanggan."
        />
        <OrderSkeletonList count={3} />
      </div>
    );
  }

  const pendingCount = activeOrders.filter((o) => o.status === 'pending').length;
  const processingCount = activeOrders.filter((o) => ['confirmed', 'preparing'].includes(o.status)).length;
  const readyCount = activeOrders.filter((o) => o.status === 'ready').length;
  const completedCount = activeOrders.filter((o) => o.status === 'completed').length;

  const activeQueueOrders = activeOrders.filter((o) =>
    ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)
  );

  // Riwayat pesanan menampilkan pesanan selesai & dibatalkan (atau sesuai filter status jika dipilih spesifik)
  const filteredHistoryOrders =
    statusFilter === 'all'
      ? historyOrders.filter((o) => ['completed', 'cancelled'].includes(o.status))
      : historyOrders;

  const groupedHistory = groupOrdersByJakartaDate(filteredHistoryOrders);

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
    setPeriod('today');
  };

  return (
    <div className="flex flex-col p-4 md:p-6 gap-6">

      <PageHeader
        eyebrow="ORDER MANAGEMENT"
        title="Kelola Pesanan"
        description="Terima, siapkan, dan pantau pesanan aktif maupun riwayat pesanan pelanggan."
      />

      <div className="order-filter-summary">
        <div className="order-filter-card">
          <span>Menunggu</span>
          <strong>{pendingCount}</strong>
        </div>
        <div className="order-filter-card">
          <span>Diproses</span>
          <strong>{processingCount}</strong>
        </div>
        <div className="order-filter-card">
          <span>Siap Diambil</span>
          <strong>{readyCount}</strong>
        </div>
        <div className="order-filter-card">
          <span>Selesai</span>
          <strong>{completedCount}</strong>
        </div>
      </div>

      {/* PEMISAHAN PESANAN AKTIF VS RIWAYAT PESANAN */}
      <div className="cashier-section-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'active'}
          className={`cashier-section-tab ${activeTab === 'active' ? 'active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          <Clock3 size={16} />
          Pesanan Aktif ({activeQueueOrders.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          className={`cashier-section-tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <ReceiptText size={16} />
          Riwayat Pesanan
        </button>
      </div>

      {activeTab === 'active' ? (
        activeQueueOrders.length === 0 ? (
          <Empty
            title="Tidak ada pesanan aktif"
            text="Semua pesanan sudah selesai. Cek tab Riwayat Pesanan untuk melihat transaksi sebelumnya."
            icon={<CheckCircle2 size={28} />}
          />
        ) : (
          <div className="order-board">
            {activeQueueOrders.map((order) => {
              const total = calculateOrderTotal(order);
              const paymentStatus = order.status === 'completed' ? 'paid' : 'pending';


              return (

                <article
                  className="cashier-order"
                  key={
                    order.id
                  }
                >

                  <div className="cashier-order-head">

                    <div>

                      <span className="eyebrow">
                        {
                          order.order_code
                        }
                      </span>

                      <h3>
                        {
                          order.customer_name ||
                          'Pelanggan'
                        }
                      </h3>

                      <small>
                        {
                          fmtDate(
                            order.ordered_at
                          )
                        }
                      </small>

                    </div>


                    <Status
                      status={
                        order.status
                      }
                    />

                  </div>


                  <div className="order-items">

                    {(
                      order.order_items ||
                      []
                    ).map(
                      (item) => {

                        const isAyamGeprek =
                          item.menu
                            ?.categories
                            ?.name ===
                          'Ayam Geprek';


                        const itemTotal =
                          Number(
                            item.unit_price ||
                            0
                          ) *
                          Number(
                            item.quantity ||
                            0
                          );


                        return (

                          <div
                            className="cashier-order-item"
                            key={
                              item.id
                            }
                          >

                            <div>

                              <strong>
                                {
                                  item.menu?.name ||
                                  'Menu'
                                }

                                {' × '}

                                {
                                  item.quantity
                                }
                              </strong>


                              {isAyamGeprek && (
                                <small>
                                  Level Sambal:{' '}
                                  {
                                    spiceLabel(
                                      item.spice_level
                                    )
                                  }
                                </small>
                              )}

                              {item.notes && (
                                <small style={{ color: 'var(--accent)', display: 'block', marginTop: '2px' }}>
                                  {item.notes}
                                </small>
                              )}

                            </div>


                            <b>
                              {
                                money(
                                  itemTotal
                                )
                              }
                            </b>

                          </div>

                        );
                      }
                    )}

                  </div>


                  {order.order_notes && (

                    <div className="cashier-order-note">

                      <strong>
                        Catatan Pesanan
                      </strong>

                      <span>
                        {
                          order.order_notes
                        }
                      </span>

                    </div>

                  )}


                  {order.address && (

                    <div className="address-line">

                      <MapPin
                        size={13}
                      />

                      <span>
                        {
                          order.address
                        }
                      </span>

                    </div>

                  )}


                  <div className="cashier-payment-info">

                    <div>

                      <span>
                        Metode Pembayaran
                      </span>

                      <strong>
                        {
                          (
                            order.payment_method ||
                            '-'
                          ).toUpperCase()
                        }
                      </strong>

                    </div>


                    <div>

                      <span>
                        Status Pembayaran
                      </span>

                      <strong
                        className={
                          paymentStatus ===
                          'paid'
                            ? 'payment-paid'
                            : 'payment-pending'
                        }
                      >
                        {
                          paymentStatus ===
                          'paid'
                            ? 'LUNAS'
                            : 'MENUNGGU'
                        }
                      </strong>

                    </div>


                    <div>

                      <span>
                        Total
                      </span>

                      <strong>
                        {
                          money(
                            total
                          )
                        }
                      </strong>

                    </div>

                  </div>


                  <div className="cashier-actions">

                    {order.status ===
                      'pending' && (

                      <>

                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() =>
                            updateStatus(
                              order,
                              'confirmed'
                            )
                          }
                        >

                          <Check
                            size={14}
                          />

                          Terima Pesanan

                        </button>


                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() =>
                            cancelOrder(
                              order
                            )
                          }
                        >

                          Tolak

                        </button>

                      </>
                    )}


                    {order.status ===
                      'confirmed' && (

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                          updateStatus(
                            order,
                            'preparing'
                          )
                        }
                      >

                        <Utensils
                          size={14}
                        />

                        Mulai Siapkan

                      </button>
                    )}


                    {order.status ===
                      'preparing' && (

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                          updateStatus(
                            order,
                            'ready'
                          )
                        }
                      >

                        <Package
                          size={14}
                        />

                        Siap Diambil

                      </button>
                    )}


                    {order.status ===
                      'ready' && (

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                          completeOrder(
                            order
                          )
                        }
                      >

                        <CheckCircle2
                          size={14}
                        />

                        Selesaikan & Lunas

                      </button>
                    )}


                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye size={14} />
                      Detail
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() =>
                        printReceipt(
                          order
                        )
                      }
                    >

                      <Printer
                        size={14}
                      />

                      Struk

                    </button>

                  </div>

                </article>

              );

            }
          )}

        </div>
        )
      ) : (
        /* TAB RIWAYAT PESANAN KASIR */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
            statusOptions={[
              { value: 'all', label: 'Semua Riwayat (Selesai & Batal)' },
              { value: 'completed', label: 'Selesai' },
              { value: 'cancelled', label: 'Dibatalkan' },
              { value: 'pending', label: 'Menunggu' },
              { value: 'processing', label: 'Diproses' },
              { value: 'ready', label: 'Siap Diambil' }
            ]}
          />

          {historyLoading ? (
            <OrderSkeletonList count={4} />
          ) : historyError ? (
            <div className="card p-6 text-center flex flex-col items-center gap-3">
              <p className="text-body" style={{ color: '#DC2626', margin: 0 }}>{historyError}</p>
              <button type="button" className="btn btn-primary" onClick={() => loadHistory(true)}>
                <RefreshCw size={15} /> Coba Lagi
              </button>
            </div>
          ) : filteredHistoryOrders.length === 0 ? (
            <Empty
              title="Belum ada pesanan pada periode ini"
              text="Coba pilih rentang waktu atau kata kunci pencarian lain."
              icon={<ReceiptText size={28} />}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {groupedHistory.map((group) => (
                <div key={group.key} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div className="order-date-group-header">
                    <span className="order-date-group-title">{group.label}</span>
                    <span className="text-caption text-muted">{group.items.length} pesanan</span>
                  </div>

                  {/* DESKTOP TABLE */}
                  <div className="card var-desktop-table" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="table-scroll">
                      <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E5E7EB' }}>
                            <th style={{ padding: '12px 14px', textAlign: 'left' }}>No. Pesanan</th>
                            <th style={{ padding: '12px 14px', textAlign: 'left' }}>Pelanggan</th>
                            <th style={{ padding: '12px 14px', textAlign: 'left' }}>Tanggal & Waktu</th>
                            <th style={{ padding: '12px 14px', textAlign: 'left' }}>Produk</th>
                            <th style={{ padding: '12px 14px', textAlign: 'center' }}>Item</th>
                            <th style={{ padding: '12px 14px', textAlign: 'right' }}>Total</th>
                            <th style={{ padding: '12px 14px', textAlign: 'center' }}>Metode</th>
                            <th style={{ padding: '12px 14px', textAlign: 'center' }}>Status</th>
                            <th style={{ padding: '12px 14px', textAlign: 'right' }}>Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.items.map((order) => {
                            const total = calculateOrderTotal(order);
                            const itemCount = (order.order_items || []).reduce(
                              (sum, it) => sum + Number(it.quantity || 0),
                              0
                            );
                            const productPreview = (order.order_items || [])
                              .map((it) => `${it.menu?.name || 'Menu'} ×${it.quantity}`)
                              .join(', ');
                            return (
                              <tr key={order.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                <td style={{ padding: '12px 14px', fontWeight: 700, color: '#111827', whiteSpace: 'nowrap' }}>
                                  {order.order_code}
                                </td>
                                <td style={{ padding: '12px 14px', color: '#111827', fontWeight: 600 }}>
                                  {order.customer_name || 'Pelanggan'}
                                </td>
                                <td style={{ padding: '12px 14px', fontSize: '12.5px', color: '#64748B', whiteSpace: 'nowrap' }}>
                                  {fmtDate(order.ordered_at)}
                                </td>
                                <td style={{ padding: '12px 14px', fontSize: '12.5px', color: '#374151', maxWidth: '220px' }}>
                                  <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {productPreview || '-'}
                                  </span>
                                </td>
                                <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: 600 }}>
                                  {itemCount}
                                </td>
                                <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700, color: '#F97316', whiteSpace: 'nowrap' }}>
                                  {money(total)}
                                </td>
                                <td style={{ padding: '12px 14px', textAlign: 'center', fontSize: '12px', fontWeight: 600 }}>
                                  {(order.payment_method || '-').toUpperCase()}
                                </td>
                                <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                                  <Status status={order.status} />
                                </td>
                                <td style={{ padding: '12px 14px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                  <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ padding: '6px 12px', fontSize: '12px' }}
                                    onClick={() => setSelectedOrder(order)}
                                  >
                                    <Eye size={13} /> Detail Pesanan
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* MOBILE & TABLET CARDS */}
                  <div className="var-mobile-cards" style={{ gap: '10px' }}>
                    {group.items.map((order) => {
                      const total = calculateOrderTotal(order);
                      const itemCount = (order.order_items || []).reduce(
                        (sum, it) => sum + Number(it.quantity || 0),
                        0
                      );
                      return (
                        <div
                          key={order.id}
                          className="card"
                          style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                            <div>
                              <span className="eyebrow" style={{ fontSize: '11px' }}>{order.order_code}</span>
                              <strong style={{ display: 'block', fontSize: '14.5px', color: '#111827' }}>
                                {order.customer_name || 'Pelanggan'}
                              </strong>
                              <small style={{ color: '#64748B' }}>{fmtDate(order.ordered_at)}</small>
                            </div>
                            <Status status={order.status} />
                          </div>

                          <div style={{ fontSize: '12.5px', color: '#374151' }}>
                            {(order.order_items || []).map((it) => `${it.menu?.name || 'Menu'} ×${it.quantity}`).join(', ')}
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid #F1F5F9' }}>
                            <div>
                              <span style={{ fontSize: '12px', color: '#64748B', display: 'block' }}>
                                {itemCount} item · {(order.payment_method || '-').toUpperCase()}
                              </span>
                              <strong style={{ color: '#F97316', fontSize: '14.5px' }}>{money(total)}</strong>
                            </div>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                              onClick={() => setSelectedOrder(order)}
                            >
                              <Eye size={13} /> Detail Pesanan
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {selectedOrder && (
        <CashierOrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={async (ord, st) => {
            await updateStatus(ord, st);
            setSelectedOrder(null);
          }}
          onPrintReceipt={(ord) => printReceipt(ord)}
        />
      )}
    </div>
  );
}
