import React, { useState, useEffect, useCallback } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useNotification } from '../contexts/NotificationContext.jsx';

// Auth
import { AuthPage } from '../pages/auth/AuthPage.jsx';

// Layouts
import { CustomerLayout } from '../layouts/customer/CustomerLayout.jsx';
import { CashierLayout } from '../layouts/cashier/CashierLayout.jsx';

// Customer Pages
import { CustomerHome } from '../pages/customer/Home.jsx';
import { CustomerMenu } from '../pages/customer/Menu.jsx';
import { CustomerFavorites } from '../pages/customer/Favorites.jsx';
import { CustomerCart } from '../pages/customer/Cart.jsx';
import { CustomerOrders } from '../pages/customer/Orders.jsx';
import { SettingsPage } from '../pages/customer/Profile.jsx';

// Cashier Pages
import { CashierDashboard } from '../pages/cashier/CashierDashboard.jsx';
import { CashierMenu } from '../pages/cashier/ManageMenu.jsx';
import { CashierCategories } from '../pages/cashier/ManageCategories.jsx';
import { CashierVariations } from '../pages/cashier/ManageVariations.jsx';
import { CashierOrders } from '../pages/cashier/ManageOrders.jsx';
import { ManualOrder } from '../pages/cashier/ManualOrder.jsx';

function CustomerRoutes() {
  const { api, profile, logout, updateProfile } = useAuth();
  const { show } = useNotification();

  const [recSummary, setRecSummary] = useState({
    likesByMenu: {},
    myLikedIds: [],
    ratingsByMenu: {},
    ordersByMenu: {},
    storeRating: { avgRating: 0, reviewCount: 0 },
    myReviewedOrders: {},
    personal: { hasHistory: false, topMenuIds: [] }
  });
  const [recLoading, setRecLoading] = useState(true);

  const refreshRecommendations = useCallback(async () => {
    try {
      const data = await api('/recommendations/summary');
      if (data) setRecSummary(data);
    } catch {
      // silent fallback
    } finally {
      setRecLoading(false);
    }
  }, [api]);

  useEffect(() => {
    refreshRecommendations();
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
        <Route
          path="/customer"
          element={<Navigate to="/" replace />}
        />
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
            />
          }
        />
        <Route path="/customer/profile" element={<Navigate to="/pengaturan" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </CustomerLayout>
  );
}

function CashierRoutes() {
  const { api, profile, logout } = useAuth();
  const { show } = useNotification();

  return (
    <CashierLayout profile={profile} logout={logout}>
      <Routes>
        <Route path="/kasir" element={<CashierDashboard api={api} show={show} />} />
        <Route path="/cashier" element={<Navigate to="/kasir" replace />} />
        <Route path="/kasir/menu" element={<CashierMenu api={api} show={show} />} />
        <Route path="/cashier/menu" element={<Navigate to="/kasir/menu" replace />} />
        <Route path="/kasir/kategori" element={<CashierCategories api={api} show={show} />} />
        <Route path="/cashier/categories" element={<Navigate to="/kasir/kategori" replace />} />
        <Route path="/kasir/variasi" element={<CashierVariations api={api} show={show} />} />
        <Route path="/cashier/variations" element={<Navigate to="/kasir/variasi" replace />} />
        <Route path="/kasir/pesanan" element={<CashierOrders api={api} show={show} />} />
        <Route path="/cashier/orders" element={<Navigate to="/kasir/pesanan" replace />} />
        <Route path="/kasir/manual" element={<ManualOrder api={api} show={show} />} />
        <Route path="/cashier/manual-order" element={<Navigate to="/kasir/manual" replace />} />
        <Route path="*" element={<Navigate to="/kasir" replace />} />
      </Routes>
    </CashierLayout>
  );
}

export function AppRouter() {
  const { token, profile, loadingProfile, handleLogin } = useAuth();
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

  if (loadingProfile || !profile) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <strong>Memuat akun...</strong>
        <span>Memverifikasi session tab ini</span>
      </div>
    );
  }

  if (profile.role === 'cashier') {
    return <CashierRoutes />;
  }

  return <CustomerRoutes />;
}
