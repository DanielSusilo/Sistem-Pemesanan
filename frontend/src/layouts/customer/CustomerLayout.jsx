import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Heart,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Search,
  Settings,
  ShoppingBag,
  Utensils
} from 'lucide-react';
import { SideLink } from '../../components/shared/SideLink.jsx';
import { normalizeCart, readCart } from '../../utils/cartStorage.js';

export function CustomerStoreSidebar({ profile, logout }) {
  return (
    <aside className="customer-sidebar">
      <Link to="/" className="brand-link">
        <div className="brand-logo-box">
          <img
            src="/logo-dapoersari.png"
            alt="Dapoersari"
            className="brand-logo-image"
          />
        </div>
        <div className="brand-app-name">
          <strong>Ayam Geprek Dapoer Sari</strong>
          <span>Order Center</span>
        </div>
      </Link>

      <div
        className="cashier-role"
        style={{ color: '#F97316', background: 'rgba(249,115,22,0.1)', marginBottom: '16px' }}
      >
        <ShoppingBag size={14} />
        PELANGGAN
      </div>

      <nav className="side-nav">
        <SideLink to="/" end icon={<LayoutDashboard />} text="Beranda" />
        <SideLink to="/menu" icon={<Utensils />} text="Menu" />
        <SideLink to="/favorit" icon={<Heart />} text="Favorit" />
        <SideLink to="/keranjang" icon={<ShoppingBag />} text="Keranjang" />
        <SideLink to="/pesanan" icon={<ReceiptText />} text="Pesanan Saya" />
        <SideLink to="/pengaturan" icon={<Settings />} text="Pengaturan" />
      </nav>

      <div className="sidebar-grow" />

      <div className="side-user">
        <div className="avatar">
          {(profile?.full_name || 'P')[0].toUpperCase()}
        </div>
        <div>
          <b>{profile?.full_name || 'Pelanggan'}</b>
          <span>CUSTOMER</span>
        </div>
      </div>

      <button type="button" className="side-logout" onClick={logout}>
        <LogOut size={14} />
        Keluar
      </button>
    </aside>
  );
}

export function CustomerStoreHeader({ profile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const count = Object.values(normalizeCart(readCart())).reduce(
    (s, item) => s + Number(item?.quantity || 0),
    0
  );

  const isHome = location.pathname === '/' || location.pathname === '/customer';

  useEffect(() => {
    if (!isHome) {
      setSearchQuery('');
    }
  }, [isHome]);

  const submitSearch = () => {
    const value = searchQuery.trim();
    navigate(value ? `/menu?search=${encodeURIComponent(value)}` : '/menu');
  };

  return (
    <header className="bg-white border-b flex flex-col p-4 gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="customer-header-brand flex items-center gap-3">
          <div className="bg-background flex items-center justify-center p-2" style={{ borderRadius: '12px' }}>
            <img
              src="/logo-dapoersari.png"
              alt="Dapoersari"
              style={{ width: '32px', height: '32px' }}
            />
          </div>

          <div className="flex flex-col">
            <strong style={{ fontFamily: 'var(--font-heading)' }}>Ayam Geprek Dapoer Sari</strong>
            <span className="text-caption" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Cepat • Enak • Praktis
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/pesanan" className="flex flex-col items-center gap-1 text-muted">
            <Bell size={20} />
          </Link>

          <Link
            to="/keranjang"
            className="flex flex-col items-center gap-1 text-muted"
            style={{ position: 'relative' }}
          >
            <ShoppingBag size={20} />
            {count > 0 && (
              <span
                className="badge badge-waiting"
                style={{ position: 'absolute', top: '-8px', right: '-8px', padding: '2px 6px', fontSize: '10px' }}
              >
                {count}
              </span>
            )}
          </Link>

          <Link
            to="/pengaturan"
            className="bg-background text-primary flex items-center justify-center"
            style={{ width: '32px', height: '32px', borderRadius: '50%', fontWeight: 'bold' }}
          >
            {(profile?.full_name || 'P')[0].toUpperCase()}
          </Link>
        </div>
      </div>

      {isHome ? (
        <div className="bg-background flex items-center gap-2 p-2 w-full" style={{ borderRadius: '12px' }}>
          <Search size={17} className="text-muted ml-2" />
          <input
            className="w-full bg-background border-0"
            style={{ outline: 'none', padding: '4px' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                submitSearch();
              }
            }}
            placeholder="Cari menu, minuman, atau tambahan..."
            aria-label="Cari menu"
          />
        </div>
      ) : (
        <div style={{ height: '0' }} />
      )}
    </header>
  );
}

export function CustomerBottomNav() {
  return (
    <nav className="bottom-nav">
      <SideLink to="/" end icon={<LayoutDashboard />} text="Beranda" />
      <SideLink to="/menu" icon={<Utensils />} text="Menu" />
      <SideLink to="/keranjang" icon={<ShoppingBag />} text="Keranjang" />
      <SideLink to="/pesanan" icon={<ReceiptText />} text="Pesanan" />
      <SideLink to="/pengaturan" icon={<Settings />} text="Akun" />
    </nav>
  );
}

export function CustomerLayout({ profile, logout, children }) {
  return (
    <div className="customer-store-layout">
      <CustomerStoreSidebar profile={profile} logout={logout} />
      <main className="customer-store-main">
        <CustomerStoreHeader profile={profile} />
        {children}
      </main>
      <CustomerBottomNav />
    </div>
  );
}
