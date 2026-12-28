import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Flame,
  Heart,
  Sparkles,
  Star,
  TrendingUp
} from 'lucide-react';
import { VariationModal } from '../../VariationModal.jsx';
import { renderAppIcon } from '../../IconPicker.jsx';
import { ProductCard, ProductSkeletonGrid } from '../../components/customer/ProductCard.jsx';
import { loadCart, normalizeCart, saveCart } from '../../utils/cartStorage.js';

export function CustomerHome({
  api,
  profile,
  show,
  recSummary,
  recLoading,
  onToggleLike
}) {
  const [menu, setMenu] = useState(() => {
    const cached = api.getCached('/menu');
    return Array.isArray(cached) ? cached : [];
  });
  const [categories, setCategories] = useState(() => {
    const cached = api.getCached('/categories');
    return Array.isArray(cached) ? cached : [];
  });
  const [menuLoading, setMenuLoading] = useState(() => !Array.isArray(api.getCached('/menu')));
  const [catLoading, setCatLoading] = useState(() => !Array.isArray(api.getCached('/categories')));
  const [homeError, setHomeError] = useState('');
  const [greeting, setGreeting] = useState('Selamat datang');
  const [variationProduct, setVariationProduct] = useState(null);

  const loadHomeData = React.useCallback(
    (force = false) => {
      setHomeError('');

      api
        .swr('/menu', {
          force,
          onUpdate: (m) => {
            if (Array.isArray(m)) setMenu(m);
            setMenuLoading(false);
          }
        })
        .catch((err) => {
          setMenuLoading(false);
          if (!api.getCached('/menu')) {
            setHomeError(err?.message || 'Gagal memuat daftar menu.');
          }
        });

      api
        .swr('/categories', {
          force,
          onUpdate: (c) => {
            if (Array.isArray(c)) setCategories(c);
            setCatLoading(false);
          }
        })
        .catch(() => {
          setCatLoading(false);
        });
    },
    [api]
  );

  useEffect(() => {
    loadHomeData(false);
  }, [loadHomeData]);

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 11) setGreeting('Selamat pagi');
      else if (hour >= 11 && hour < 15) setGreeting('Selamat siang');
      else if (hour >= 15 && hour < 18) setGreeting('Selamat sore');
      else setGreeting('Selamat malam');
    };
    updateGreeting();
    const timer = setInterval(updateGreeting, 60000);
    return () => clearInterval(timer);
  }, []);

  const customerName = (profile?.full_name || 'Pelanggan').trim().split(/\s+/)[0];

  const likesByMenu = recSummary?.likesByMenu || {};
  const myLikedIds = useMemo(() => new Set(recSummary?.myLikedIds || []), [recSummary?.myLikedIds]);
  const ratingsByMenu = recSummary?.ratingsByMenu || {};
  const ordersByMenu = recSummary?.ordersByMenu || {};
  const storeRating = recSummary?.storeRating || { avgRating: 0, reviewCount: 0 };
  const personal = recSummary?.personal || { hasHistory: false, topMenuIds: [] };

  const mostLikedMenus = useMemo(() => {
    return [...menu]
      .filter((m) => Number(likesByMenu[m.id] || 0) > 0)
      .sort((a, b) => Number(likesByMenu[b.id] || 0) - Number(likesByMenu[a.id] || 0))
      .slice(0, 4);
  }, [menu, likesByMenu]);

  const mostOrderedMenus = useMemo(() => {
    return [...menu]
      .filter((m) => Number(ordersByMenu[m.id] || 0) > 0)
      .sort((a, b) => Number(ordersByMenu[b.id] || 0) - Number(ordersByMenu[a.id] || 0))
      .slice(0, 4);
  }, [menu, ordersByMenu]);

  const topRatedMenus = useMemo(() => {
    return [...menu]
      .filter((m) => Number(ratingsByMenu[m.id]?.reviewCount || 0) > 0)
      .sort((a, b) => {
        const ra = ratingsByMenu[a.id] || { avgRating: 0, reviewCount: 0 };
        const rb = ratingsByMenu[b.id] || { avgRating: 0, reviewCount: 0 };
        if (rb.avgRating !== ra.avgRating) return rb.avgRating - ra.avgRating;
        return rb.reviewCount - ra.reviewCount;
      })
      .slice(0, 4);
  }, [menu, ratingsByMenu]);

  const personalMenus = useMemo(() => {
    if (!personal.hasHistory || !Array.isArray(personal.topMenuIds) || personal.topMenuIds.length === 0) {
      return [];
    }
    const menuById = new Map(menu.map((m) => [Number(m.id), m]));
    return personal.topMenuIds
      .map((id) => menuById.get(Number(id)))
      .filter(Boolean)
      .slice(0, 4);
  }, [menu, personal]);

  const handleVariationConfirm = (varData) => {
    const currentCart = normalizeCart(loadCart());
    const cartKey = `${varData.productId}_${Date.now()}`;
    const updated = {
      ...currentCart,
      [cartKey]: {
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
    };
    saveCart(updated);
    if (show) show(`${varData.productName} ditambahkan ke keranjang! 🛒`);
    setVariationProduct(null);
  };

  const renderProductCard = (item, badgeType = null) => {
    const pid = item.id;
    const ratingInfo = ratingsByMenu[pid];
    return (
      <ProductCard
        key={pid}
        item={item}
        onAdd={() => setVariationProduct(item)}
        likeCount={Number(likesByMenu[pid] || 0)}
        isLiked={myLikedIds.has(Number(pid))}
        onToggleLike={onToggleLike}
        avgRating={ratingInfo?.avgRating}
        reviewCount={ratingInfo?.reviewCount}
        orderCount={Number(ordersByMenu[pid] || 0)}
        badgeType={badgeType}
      />
    );
  };

  return (
    <>
      <div className="flex flex-col p-4 gap-6">
        <section className="flex flex-col gap-2">
          <span className="text-caption text-muted">WELCOME BACK</span>
          <h2 className="heading" style={{ fontSize: '24px' }}>
            {greeting}, {customerName} 👋
          </h2>
          <p className="text-body text-muted">
            {personal.hasHistory
              ? 'Menu favoritmu mungkin cocok untuk hari ini.'
              : 'Mau makan apa hari ini? Pilih menu favoritmu dan pesan dengan cepat.'}
          </p>
        </section>

        <section
          className="card bg-primary text-white p-6 flex justify-between items-center"
          style={{ backgroundColor: '#111827', color: 'white' }}
        >
          <div className="flex flex-col gap-2 w-full">
            <span className="text-caption text-muted" style={{ color: '#9CA3AF' }}>
              AYAM GEPREK
            </span>
            <h1 className="heading" style={{ fontSize: '28px', color: 'white' }}>
              Pedasnya pas.<br />Pesannya cepat.
            </h1>
            <p className="text-body mb-4" style={{ color: '#D1D5DB' }}>
              Pilih menu favorit, masukkan ke keranjang, lalu pantau status pesanan sampai siap diambil.
            </p>
            <Link to="/menu" className="btn btn-primary" style={{ width: 'fit-content' }}>
              Pesan Sekarang <ArrowRight size={15} />
            </Link>
          </div>
          <div style={{ fontSize: '80px', alignSelf: 'flex-end', marginLeft: '-20px' }}>
            🍗
          </div>
        </section>

        {homeError && menu.length === 0 && (
          <div className="card p-4 flex items-center justify-between flex-wrap gap-3" style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}>
            <span style={{ fontSize: '13px', color: '#991B1B', fontWeight: 500 }}>{homeError}</span>
            <button type="button" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => loadHomeData(true)}>
              Coba Lagi
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-caption text-muted">KATEGORI</span>
              <h3 className="heading" style={{ fontSize: '20px' }}>Pilih Kategori</h3>
            </div>
            <Link to="/menu" className="text-body text-primary flex items-center" style={{ color: '#F97316', fontWeight: 600 }}>
              Semua Menu <ChevronRight size={14} />
            </Link>
          </div>

          <div className="category-chips-scroll">
            <Link to="/menu" className="category-chip">
              {renderAppIcon('grid', { size: 16, fallbackName: 'Semua' })}
              Semua
            </Link>
            {catLoading && categories.length === 0
              ? Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="skeleton-box"
                    style={{ width: '96px', height: '38px', borderRadius: '999px', flexShrink: 0 }}
                  />
                ))
              : categories.map((c) => (
                  <Link
                    key={c.id}
                    to={`/menu?category=${encodeURIComponent(c.name)}`}
                    className="category-chip"
                  >
                    {renderAppIcon(c.icon, { size: 16, fallbackName: c.name })}
                    {c.name}
                  </Link>
                ))}
          </div>
        </div>

        <section className="flex flex-col gap-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Sparkles size={18} style={{ color: '#F97316' }} />
              <h3 className="heading" style={{ fontSize: '20px' }}>Rekomendasi Untuk Kamu</h3>
            </div>
            <p className="text-body text-muted" style={{ fontSize: '13px', marginTop: '2px' }}>
              {personal.hasHistory
                ? 'Menu pilihan berdasarkan aktivitas favorit dan riwayat pesananmu.'
                : 'Menu pilihan berdasarkan kesukaan dan transaksi selesai pelanggan.'}
            </p>
          </div>

          <div className="rec-highlight-grid">
            <a href="#menu-disukai" className="rec-highlight-card">
              <div className="rec-highlight-icon">
                <Heart size={20} fill="#F97316" color="#F97316" />
              </div>
              <div>
                <strong style={{ fontSize: '14.5px', display: 'block', color: '#111827' }}>
                  Menu Paling Disukai
                </strong>
                <span className="text-caption text-muted" style={{ fontSize: '12px' }}>
                  Dipilih dan disukai paling banyak oleh pelanggan.
                </span>
              </div>
            </a>

            <a href="#menu-sering-dipesan" className="rec-highlight-card">
              <div className="rec-highlight-icon">
                <TrendingUp size={20} color="#F97316" />
              </div>
              <div>
                <strong style={{ fontSize: '14.5px', display: 'block', color: '#111827' }}>
                  Menu Sering Dipesan
                </strong>
                <span className="text-caption text-muted" style={{ fontSize: '12px' }}>
                  Menu yang paling sering dipesan pelanggan.
                </span>
              </div>
            </a>
          </div>

          {personal.hasHistory && personalMenus.length > 0 && (
            <div className="product-grid">
              {personalMenus.map((item) =>
                renderProductCard(item, myLikedIds.has(Number(item.id)) ? 'favorite' : null)
              )}
            </div>
          )}
        </section>

        <section id="menu-disukai" className="flex flex-col gap-4">
          <div className="flex justify-between items-end flex-wrap gap-2">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 flex-wrap">
                <span style={{ fontSize: '18px' }}>❤️</span>
                <h3 className="heading" style={{ fontSize: '20px' }}>Menu Paling Disukai</h3>
                {storeRating.reviewCount > 0 && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#B45309',
                      background: '#FEF3C7',
                      padding: '3px 9px',
                      borderRadius: '999px'
                    }}
                  >
                    <Star size={12} fill="#F59E0B" color="#F59E0B" />
                    {storeRating.avgRating} ({storeRating.reviewCount} ulasan toko)
                  </span>
                )}
              </div>
              <span className="text-caption text-muted">
                Diurutkan berdasarkan jumlah Like pelanggan terbanyak
              </span>
            </div>
            <Link to="/menu?sort=liked" className="text-body text-primary flex items-center" style={{ color: '#F97316', fontWeight: 600 }}>
              Lihat Semua <ChevronRight size={14} />
            </Link>
          </div>

          {(recLoading || menuLoading) && mostLikedMenus.length === 0 ? (
            <ProductSkeletonGrid count={4} />
          ) : mostLikedMenus.length > 0 ? (
            <div className="product-grid">
              {mostLikedMenus.map((item) => renderProductCard(item, 'favorite'))}
            </div>
          ) : (
            <div className="card p-6 text-center" style={{ background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
              <Heart size={28} style={{ color: '#F97316', margin: '0 auto 8px' }} />
              <p className="text-body text-muted" style={{ margin: 0 }}>
                Belum ada menu favorit. Jadilah pelanggan pertama yang menyukai menu kami!
              </p>
            </div>
          )}
        </section>

        <section id="menu-sering-dipesan" className="flex flex-col gap-4">
          <div className="flex justify-between items-end flex-wrap gap-2">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span style={{ fontSize: '18px' }}>🔥</span>
                <h3 className="heading" style={{ fontSize: '20px' }}>Menu Sering Dipesan</h3>
              </div>
              <span className="text-caption text-muted">
                Berdasarkan total kuantitas transaksi yang sudah selesai
              </span>
            </div>
            <Link to="/menu?sort=popular" className="text-body text-primary flex items-center" style={{ color: '#F97316', fontWeight: 600 }}>
              Lihat Semua <ChevronRight size={14} />
            </Link>
          </div>

          {(recLoading || menuLoading) && mostOrderedMenus.length === 0 ? (
            <ProductSkeletonGrid count={4} />
          ) : mostOrderedMenus.length > 0 ? (
            <div className="product-grid">
              {mostOrderedMenus.map((item) => renderProductCard(item, 'popular'))}
            </div>
          ) : (
            <div className="card p-6 text-center" style={{ background: '#FFFFFF', border: '1px solid #E5E7EB' }}>
              <Flame size={28} style={{ color: '#F97316', margin: '0 auto 8px' }} />
              <p className="text-body text-muted" style={{ margin: 0 }}>
                Belum ada data transaksi selesai. Pesan menu favoritmu sekarang!
              </p>
            </div>
          )}
        </section>

        {topRatedMenus.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex justify-between items-end flex-wrap gap-2">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <Star size={18} fill="#F59E0B" color="#F59E0B" />
                  <h3 className="heading" style={{ fontSize: '20px' }}>Menu Rating Tertinggi</h3>
                </div>
                <span className="text-caption text-muted">
                  Berdasarkan rata-rata penilaian pelanggan yang sudah memesan
                </span>
              </div>
              <Link to="/menu?sort=rating" className="text-body text-primary flex items-center" style={{ color: '#F97316', fontWeight: 600 }}>
                Lihat Semua <ChevronRight size={14} />
              </Link>
            </div>

            <div className="product-grid">
              {topRatedMenus.map((item) => renderProductCard(item))}
            </div>
          </section>
        )}
      </div>

      {variationProduct && (
        <VariationModal
          product={variationProduct}
          onConfirm={handleVariationConfirm}
          onClose={() => setVariationProduct(null)}
          api={api}
        />
      )}
    </>
  );
}
