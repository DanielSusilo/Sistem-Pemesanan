import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ReceiptText,
  ShieldCheck,
  Tags,
  Utensils
} from 'lucide-react';
import { SideLink } from '../../components/shared/SideLink.jsx';

export function CashierHeader({ profile }) {
  return (
    <header className="header">
      <div className="flex items-center gap-2">
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Ayam Geprek Dapoer Sari</span>
        <span style={{ fontSize: '13px', color: '#94A3B8' }}>•</span>
        <span style={{ fontSize: '13px', color: '#64748B' }}>Cashier Center</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right" style={{ lineHeight: 1.2 }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
            {profile?.full_name || 'Kasir'}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B' }}>
            Admin / Kasir
          </div>
        </div>
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: '#FFF7ED',
            color: '#EA580C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '13px',
            border: '1px solid #FFEDD5'
          }}
        >
          {(profile?.full_name || 'K')[0].toUpperCase()}
        </div>
      </div>
    </header>
  );
}

export const CashierLayout = React.memo(function CashierLayout({ profile, logout, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="cashier-layout">
      <header className="cashier-mobile-topbar">
        <button
          type="button"
          className="cashier-menu-button"
          onClick={() => setMenuOpen(true)}
          aria-label="Buka menu"
        >
          <Menu size={22} />
        </button>

        <div className="cashier-mobile-brand">
          <div className="cashier-mobile-logo-box">
            <img
              src="/logo-dapoersari.png"
              alt="Dapoersari"
              className="cashier-mobile-logo-image"
            />
          </div>
          <div className="cashier-mobile-brand-text">
            <strong>Ayam Geprek Dapoer Sari</strong>
            <span>Cashier Center</span>
          </div>
        </div>
      </header>

      {menuOpen && <div className="cashier-sidebar-overlay" onClick={closeMenu} />}

      <aside className={`sidebar cashier-sidebar ${menuOpen ? 'mobile-open' : ''}`}>
        <Link to="/kasir" className="brand-link" onClick={closeMenu}>
          <div className="brand-logo-box">
            <img
              src="/logo-dapoersari.png"
              alt="Dapoersari"
              className="brand-logo-image"
            />
          </div>
          <div className="brand-app-name">
            <strong>Ayam Geprek Dapoer Sari</strong>
            <span>Cashier Center</span>
          </div>
        </Link>

        <div className="cashier-role">
          <ShieldCheck size={14} />
          ADMIN / KASIR
        </div>

        <nav className="side-nav" onClick={closeMenu}>
          <SideLink to="/kasir" end icon={<LayoutDashboard />} text="Dashboard" />
          <SideLink to="/kasir/menu" icon={<Utensils />} text="Kelola Menu" />
          <SideLink to="/kasir/kategori" icon={<Tags />} text="Kategori Menu" />
          <SideLink to="/kasir/variasi" icon={<Layers />} text="Variasi & Add On" />
          <SideLink to="/kasir/pesanan" icon={<ReceiptText />} text="Kelola Pesanan" />
          <SideLink to="/kasir/manual" icon={<Plus />} text="Input Manual" />
        </nav>

        <div className="sidebar-grow" />

        <div className="side-user">
          <div className="avatar">
            {(profile?.full_name || 'K')[0].toUpperCase()}
          </div>
          <div>
            <b>{profile?.full_name || 'Kasir'}</b>
            <span>CASHIER</span>
          </div>
        </div>

        <button type="button" className="side-logout" onClick={logout}>
          <LogOut size={14} />
          Keluar
        </button>
      </aside>

      <main className="main-content">
        <CashierHeader profile={profile} />
        {children}
      </main>
    </div>
  );
});
