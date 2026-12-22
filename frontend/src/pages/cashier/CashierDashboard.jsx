import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CheckCircle2, Clock3, Package, ReceiptText, Sparkles, Utensils } from 'lucide-react';
import { money } from '../../utils/formatCurrency.js';
import { DashboardSkeleton } from '../../components/shared/Skeletons.jsx';

function Metric({ label, value, icon }) {
  return (
    <div className="kpi-card">
      <div className="kpi-card-top">
        <span>{label}</span>
        <div className="kpi-icon">
          {React.cloneElement(icon, { size: 17 })}
        </div>
      </div>
      <strong>{value}</strong>
    </div>
  );
}

export function CashierDashboard({ api, show }) {
  const [data, setData] = useState(
    () =>
      api.getCached('/cashier/dashboard') || {
        totalOrders: 0,
        pendingOrders: 0,
        preparingOrders: 0,
        readyOrders: 0,
        completedOrders: 0,
        paidOrders: 0,
        omzetToday: 0
      }
  );

  const [orders, setOrders] = useState(() => (api.getCached('/cashier/orders') || []).slice(0, 15));
  const [loading, setLoading] = useState(
    () => !api.getCached('/cashier/dashboard') && !api.getCached('/cashier/orders')
  );
  const inFlightRef = useRef(false);

  const load = useCallback(
    async (isBackground = false) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        const [dashboard, allOrders] = await Promise.all([
          isBackground
            ? api('/cashier/dashboard', { skipCache: true })
            : api.swr('/cashier/dashboard', { onUpdate: (d) => d && setData(d) }),
          isBackground
            ? api('/cashier/orders', { skipCache: true })
            : api.swr('/cashier/orders', {
                onUpdate: (o) => o && setOrders((o || []).slice(0, 15))
              })
        ]);

        if (dashboard) setData(dashboard);
        if (allOrders) setOrders((allOrders || []).slice(0, 15));
      } catch (error) {
        if (!isBackground) show(error.message, 'error');
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [api, show]
  );

  useEffect(() => {
    load(false);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        load(true);
      }
    }, 10000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        load(true);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="flex flex-col p-6 gap-6">
      <section className="cashier-hero">
        <div>
          <span className="eyebrow light">LIVE ORDER CENTER</span>
          <h1>Semua pesanan,<br />satu kendali.</h1>
          <p>Terima pesanan pelanggan, siapkan makanan, dan tandai siap diambil.</p>
        </div>
        <Package size={68} strokeWidth={1.3} />
      </section>

      <div className="metric-grid">
        <Metric label="Pesanan Masuk" value={data.totalOrders} icon={<ReceiptText />} />
        <Metric label="Menunggu" value={data.pendingOrders} icon={<Clock3 />} />
        <Metric label="Diproses" value={data.preparingOrders} icon={<Utensils />} />
        <Metric label="Siap Diambil" value={data.readyOrders} icon={<Package />} />
        <Metric label="Selesai" value={data.completedOrders} icon={<CheckCircle2 />} />
        <Metric label="Omzet Hari Ini" value={money(data.omzetToday)} icon={<Sparkles />} />
      </div>

      <div className="order-board">
        <div className="board-column">
          <div className="board-header">Menunggu</div>
          {orders
            .filter((o) => o.status === 'pending')
            .map((order) => (
              <div key={order.id} className="cashier-order">
                <div>
                  <span className="eyebrow">{order.order_code}</span>
                  <h4>{order.customer_name || 'Pelanggan'}</h4>
                </div>
              </div>
            ))}
        </div>

        <div className="board-column">
          <div className="board-header">Diproses</div>
          {orders
            .filter((o) => ['confirmed', 'preparing'].includes(o.status))
            .map((order) => (
              <div key={order.id} className="cashier-order">
                <div>
                  <span className="eyebrow">{order.order_code}</span>
                  <h4>{order.customer_name || 'Pelanggan'}</h4>
                </div>
              </div>
            ))}
        </div>

        <div className="board-column">
          <div className="board-header">Siap Diambil</div>
          {orders
            .filter((o) => o.status === 'ready')
            .map((order) => (
              <div key={order.id} className="cashier-order">
                <div>
                  <span className="eyebrow">{order.order_code}</span>
                  <h4>{order.customer_name || 'Pelanggan'}</h4>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
