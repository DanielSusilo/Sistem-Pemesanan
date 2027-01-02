import React, { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useNotification } from '../contexts/NotificationContext.jsx';
import { PageTransitionFallback } from '../components/shared/Skeletons.jsx';
import { prefetchRoleRoutes } from '../utils/routePrefetch.js';

// Auth (eager for fast initial login screen)
import { AuthPage } from '../pages/auth/AuthPage.jsx';

// Layouts (eager so sidebar & header never unmount on route change)
import { CustomerLayout } from '../layouts/customer/CustomerLayout.jsx';
import { CashierLayout } from '../layouts/cashier/CashierLayout.jsx';

// Landing Dashboards & Core Management (eager so navigation never stalls on chunk load)
import { CustomerHome } from '../pages/customer/Home.jsx';
import { CashierDashboard } from '../pages/cashier/CashierDashboard.jsx';
import { CashierVariations } from '../pages/cashier/ManageVariations.jsx';

// Lazy Customer Pages (code-split per route, prefetched in background & on hover)
const CustomerMenu = lazy(() =>
  import('../pages/customer/Menu.jsx').then((m) => ({ default: m.CustomerMenu }))
);
const CustomerFavorites = lazy(() =>
  import('../pages/customer/Favorites.jsx').then((m) => ({ default: m.CustomerFavorites }))
);
const CustomerCart = lazy(() =>
  import('../pages/customer/Cart.jsx').then((m) => ({ default: m.CustomerCart }))
);
const CustomerOrders = lazy(() =>
  import('../pages/customer/Orders.jsx').then((m) => ({ default: m.CustomerOrders }))
);
const SettingsPage = lazy(() =>
  import('../pages/customer/Profile.jsx').then((m) => ({ default: m.SettingsPage }))
);

// Lazy Cashier Pages (code-split per route, prefetched in background & on hover)
const CashierMenu = lazy(() =>
  import('../pages/cashier/ManageMenu.jsx').then((m) => ({ default: m.CashierMenu }))
);
const CashierCategories = lazy(() =>
  import('../pages/cashier/ManageCategories.jsx').then((m) => ({ default: m.CashierCategories }))
);
const CashierOrders = lazy(() =>
  import('../pages/cashier/ManageOrders.jsx').then((m) => ({ default: m.CashierOrders }))
);
const ManualOrder = lazy(() =>
  import('../pages/cashier/ManualOrder.jsx').then((m) => ({ default: m.ManualOrder }))
);

function CustomerRoutes() {
  const { api, profile, logout, updateProfile } = useAuth();
  const { show } = useNotification();

  const [recSummary, setRecSummary] = useState(
    () =>
      api.getCached('/recommendations/summary') || {
        likesByMenu: {},
        myLikedIds: [],
        ratingsByMenu: {},
        ordersByMenu: {},
        storeRating: { avgRating: 0, reviewCount: 0 },
        myReviewedOrders: {},
        personal: { hasHistory: false, topMenuIds: [] }
      }
  );
  const [recLoading, setRecLoading] = useState(() => !api.getCached('/recommendations/summary'));

  const refreshRecommendations = useCallback(async () => {
    try {
      await api.swr('/recommendations/summary', {
        onUpdate: (data) => {
          if (data) setRecSummary(data);
          setRecLoading(false);
        }
      });
    } catch {
      setRecLoading(false);
    }
  }, [api]);

  useEffect(() => {
    refreshRecommendations();
    prefetchRoleRoutes('customer');
  }, [refreshRecommendations]);

  const toggleLike = async (menuId) => {
    const id = Number(menuId);
    const wasLiked = (recSummary.myLikedIds || []).includes(id);

    setRecSummary((prev) => {
      const prevLiked = new Set(prev.myLikedIds || []);
      const prevCount = Number(prev.likesByMenu?.[id] || 0);
      const nextCount = wasLiked ? Math.max(0, prevCount - 1) : prevCount + 1;
      if (wasLiked) prevLiked.delete(id);
      else prevLiked.add(id);
      return {
        ...prev,
        myLikedIds: Array.from(prevLiked),
        likesByMenu: { ...prev.likesByMenu, [id]: nextCount }
      };
    });

    try {
      const res = await api(`/menu/${id}/like`, { method: 'POST' });
      setRecSummary((prev) => {
        const nextSet = new Set(prev.myLikedIds || []);
        if (res.liked) nextSet.add(id);
        else nextSet.delete(id);
        return {
          ...prev,
          myLikedIds: Array.from(nextSet),
          likesByMenu: {
            ...prev.likesByMenu,
            [id]: Number(res.likeCount ?? prev.likesByMenu?.[id] ?? 0)
          }
        };
      });
      show(res.liked ? 'Menu ditambahkan ke favorit ❤️' : 'Menu dihapus dari favorit.');
    } catch (err) {
      refreshRecommendations();
      show(err.message || 'Gagal memperbarui favorit.', 'error');
    }
  };

  return (
    <CustomerLayout profile={profile} logout={logout}>
      <Suspense fallback={<PageTransitionFallback />}>
        <Routes>
          <Route
            path="/"
            element={
              <CustomerHome
                api={api}
                profile={profile}
                show={show}
                recSummary={recSummary}
                recLoading={recLoading}
                onToggleLike={toggleLike}
              />
            }
          />
          <Route path="/customer" element={<Navigate to="/" replace />} />
          <Route
            path="/menu"
            element={
              <CustomerMenu
                api={api}
                show={show}
                recSummary={recSummary}
                onToggleLike={toggleLike}
              />
            }
          />
          <Route path="/customer/menu" element={<Navigate to="/menu" replace />} />
          <Route
            path="/favorit"
            element={
              <CustomerFavorites
                api={api}
                show={show}
                recSummary={recSummary}
                recLoading={recLoading}
                onToggleLike={toggleLike}
              />
            }
          />
          <Route path="/customer/favorites" element={<Navigate to="/favorit" replace />} />
          <Route
            path="/keranjang"
            element={<CustomerCart api={api} profile={profile} show={show} />}
          />
          <Route path="/customer/cart" element={<Navigate to="/keranjang" replace />} />
          <Route path="/customer/checkout" element={<Navigate to="/keranjang" replace />} />
          <Route
            path="/pesanan"
            element={
              <CustomerOrders
                api={api}
                show={show}
                recSummary={recSummary}
                onRefreshRecommendations={refreshRecommendations}
              />
            }
          />
          <Route path="/customer/orders" element={<Navigate to="/pesanan" replace />} />
          <Route
            path="/pengaturan"
            element={
              <SettingsPage
                api={api}
                profile={profile}
                show={show}
                onProfileUpdate={updateProfile}
                logout={logout}
              />
            }
          />
          <Route path="/customer/profile" element={<Navigate to="/pengaturan" replace />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/register" element={<Navigate to="/" replace />} />
          <Route
            path="*"
            element={
              <div className="loading-screen" style={{ minHeight: '60vh' }}>
                <div className="card p-6 text-center" style={{ maxWidth: '420px', width: '90%' }}>
                  <span className="eyebrow">404</span>
                  <h2 className="heading" style={{ margin: '4px 0 8px' }}>Halaman Tidak Ditemukan</h2>
                  <p className="text-body text-muted" style={{ marginBottom: '16px' }}>
                    Alamat halaman yang Anda buka tidak tersedia atau telah dipindahkan.
                  </p>
                  <Link to="/" className="btn btn-primary">
                    Kembali ke Beranda
                  </Link>
                </div>
              </div>
            }
          />
        </Routes>
      </Suspense>
    </CustomerLayout>
  );
}

function CashierRoutes() {
  const { api, profile, logout } = useAuth();
  const { show } = useNotification();

  useEffect(() => {
    prefetchRoleRoutes('cashier');
    // Warm core cashier data in background so sidebar switches feel instant
    const timer = setTimeout(() => {
      api.swr('/cashier/categories').catch(() => {});
      api.swr('/cashier/menu').catch(() => {});
    }, 120);
    return () => clearTimeout(timer);
  }, [api]);

  return (
    <CashierLayout profile={profile} logout={logout}>
      <Suspense fallback={<PageTransitionFallback />}>
        <Routes>
          <Route path="/" element={<Navigate to="/kasir" replace />} />
          <Route path="/kasir" element={<CashierDashboard api={api} show={show} />} />
          <Route path="/cashier" element={<Navigate to="/kasir" replace />} />
          <Route path="/kasir/menu" element={<CashierMenu api={api} show={show} />} />
          <Route path="/cashier/menu" element={<Navigate to="/kasir/menu" replace />} />
          <Route path="/kasir/kategori" element={<CashierCategories api={api} show={show} />} />
          <Route path="/cashier/categories" element={<Navigate to="/kasir/kategori" replace />} />
          <Route path="/kasir/variasi" element={<CashierVariations api={api} show={show} />} />
          <Route path="/kasir/variasi-menu" element={<CashierVariations api={api} show={show} />} />
          <Route path="/kasir/addon" element={<CashierVariations api={api} show={show} />} />
          <Route path="/cashier/variasi" element={<Navigate to="/kasir/variasi" replace />} />
          <Route path="/cashier/variations" element={<Navigate to="/kasir/variasi" replace />} />
          <Route path="/kasir/pesanan" element={<CashierOrders api={api} show={show} />} />
          <Route path="/cashier/orders" element={<Navigate to="/kasir/pesanan" replace />} />
          <Route path="/kasir/manual" element={<ManualOrder api={api} show={show} />} />
          <Route path="/cashier/manual-order" element={<Navigate to="/kasir/manual" replace />} />
          <Route path="/login" element={<Navigate to="/kasir" replace />} />
          <Route path="/register" element={<Navigate to="/kasir" replace />} />
          <Route
            path="*"
            element={
              <div className="loading-screen" style={{ minHeight: '60vh' }}>
                <div className="card p-6 text-center" style={{ maxWidth: '420px', width: '90%' }}>
                  <span className="eyebrow">404</span>
                  <h2 className="heading" style={{ margin: '4px 0 8px' }}>Halaman Tidak Ditemukan</h2>
                  <p className="text-body text-muted" style={{ marginBottom: '16px' }}>
                    Alamat halaman kasir yang Anda buka tidak tersedia.
                  </p>
                  <Link to="/kasir" className="btn btn-primary">
                    Kembali ke Dashboard Kasir
                  </Link>
                </div>
              </div>
            }
          />
        </Routes>
      </Suspense>
    </CashierLayout>
  );
}

export function AppRouter() {
  const { token, profile, loadingProfile, authError, retryAuth, logout, handleLogin } = useAuth();
  const { show } = useNotification();

  if (!token) {
    return (
      <Routes>
        <Route path="/register" element={<AuthPage show={show} onLogin={handleLogin} initialTab="register" />} />
        <Route path="/login" element={<AuthPage show={show} onLogin={handleLogin} initialTab="login" />} />
        <Route path="*" element={<AuthPage show={show} onLogin={handleLogin} initialTab="login" />} />
      </Routes>
    );
  }

  // Jika profil cache sudah tersedia, langsung tampilkan layout & halaman tanpa blocking screen
  if (!profile && loadingProfile) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <strong>Memuat akun...</strong>
        <span>Memverifikasi session tab ini</span>
      </div>
    );
  }

  if (!profile && authError) {
    return (
      <div className="loading-screen">
        <div className="card p-6 text-center" style={{ maxWidth: '400px', width: '90%' }}>
          <h3 className="heading" style={{ margin: '0 0 8px' }}>Gagal Memuat Akun</h3>
          <p className="text-body text-muted" style={{ marginBottom: '16px' }}>{authError}</p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={retryAuth}>
              Coba Lagi
            </button>
            <button type="button" className="btn btn-secondary" onClick={logout}>
              Kembali ke Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <strong>Memuat akun...</strong>
        <span>Menyiapkan halaman</span>
      </div>
    );
  }

  if (profile.role === 'cashier') {
    return <CashierRoutes />;
  }

  return <CustomerRoutes />;
}
