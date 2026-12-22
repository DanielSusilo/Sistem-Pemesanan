import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { VariationModal } from '../../VariationModal.jsx';
import { renderAppIcon } from '../../IconPicker.jsx';
import { ProductCard, ProductSkeletonGrid } from '../../components/customer/ProductCard.jsx';
import { loadCart, normalizeCart, saveCart } from '../../utils/cartStorage.js';

export function CustomerMenu({ api, show, recSummary, onToggleLike }) {
  const [menu, setMenu] = useState(() => api.getCached('/menu') || []);
  const [categories, setCategories] = useState(() => api.getCached('/categories') || []);
  const [menuLoading, setMenuLoading] = useState(() => !api.getCached('/menu'));
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'Semua');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'default');
  const [cart, setCart] = useState(normalizeCart(loadCart()));
  const [variationProduct, setVariationProduct] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    const q = params.get('search');
    const srt = params.get('sort');
    if (cat) setCategory(cat);
    if (q !== null) setQuery(q);
    if (srt) setSortBy(srt);
  }, [location.search]);

  useEffect(() => {
    Promise.all([
      api.swr('/menu', {
        onUpdate: (m) => {
          setMenu(m || []);
          setMenuLoading(false);
        }
      }),
      api.swr('/categories', {
        onUpdate: (c) => setCategories(c || [])
      })
    ]).catch((e) => {
      setMenuLoading(false);
      show(e.message, 'error');
    });
  }, [api, show]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  const likesByMenu = recSummary?.likesByMenu || {};
  const myLikedIds = useMemo(() => new Set(recSummary?.myLikedIds || []), [recSummary?.myLikedIds]);
  const ratingsByMenu = recSummary?.ratingsByMenu || {};
  const ordersByMenu = recSummary?.ordersByMenu || {};

  const visible = useMemo(() => {
    const filtered = menu.filter((item) => {
      const itemCat = (item.categories?.name || '').toLowerCase();
      const selCat = category.toLowerCase();
      const byCategory = category === 'Semua' || itemCat === selCat;
      const bySearch = item.name.toLowerCase().includes(query.trim().toLowerCase());
      return byCategory && bySearch;
    });

    if (sortBy === 'liked') {
      return [...filtered].sort((a, b) => Number(likesByMenu[b.id] || 0) - Number(likesByMenu[a.id] || 0));
    }
    if (sortBy === 'popular') {
      return [...filtered].sort((a, b) => Number(ordersByMenu[b.id] || 0) - Number(ordersByMenu[a.id] || 0));
    }
    if (sortBy === 'rating') {
      return [...filtered].sort((a, b) => {
        const ra = ratingsByMenu[a.id] || { avgRating: 0, reviewCount: 0 };
        const rb = ratingsByMenu[b.id] || { avgRating: 0, reviewCount: 0 };
        if (rb.avgRating !== ra.avgRating) return rb.avgRating - ra.avgRating;
        return rb.reviewCount - ra.reviewCount;
      });
    }
    return filtered;
  }, [menu, category, query, sortBy, likesByMenu, ordersByMenu, ratingsByMenu]);

  const handleAddClick = (item) => {
    setVariationProduct(item);
  };

  const handleVariationConfirm = (varData) => {
    const cartKey = `${varData.productId}_${Date.now()}`;
    setCart((current) => ({
      ...current,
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
    }));
    show(`${varData.productName} ditambahkan ke keranjang! 🛒`);
    setVariationProduct(null);
  };

  return (
    <>
      <div className="flex flex-col p-4 gap-4">
        <div className="flex flex-col mb-2">
          <span className="text-caption text-muted">MENU</span>
          <h2 className="heading" style={{ fontSize: '24px' }}>Pilih Menu</h2>
          <p className="text-body text-muted">
            Cari menu favorit dan pilih makanan yang ingin dipesan.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="bg-background flex items-center gap-2 p-2 w-full" style={{ borderRadius: '12px' }}>
            <Search size={16} className="text-muted ml-2" />
            <input
              type="text"
              className="w-full bg-background border-0"
              style={{ outline: 'none', padding: '4px' }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari menu favorit..."
            />
            {query && (
              <button
                type="button"
                className="btn-icon"
                style={{ minHeight: '24px', minWidth: '24px' }}
                onClick={() => setQuery('')}
                aria-label="Hapus pencarian"
              >
                <X size={14} className="text-muted" />
              </button>
            )}
          </div>

          <div className="category-chips-scroll">
            <button
              type="button"
              className={`category-chip ${category === 'Semua' ? 'active' : ''}`}
              onClick={() => setCategory('Semua')}
            >
              {renderAppIcon('grid', { size: 16, fallbackName: 'Semua' })}
              Semua
            </button>
            {categories.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`category-chip ${category.toLowerCase() === item.name.toLowerCase() ? 'active' : ''}`}
                onClick={() => setCategory(item.name)}
              >
                {renderAppIcon(item.icon, { size: 16, fallbackName: item.name })}
                {item.name}
              </button>
            ))}
          </div>

          <div className="category-chips-scroll">
            {[
              { id: 'default', label: 'Urutan Standar' },
              { id: 'liked', label: '❤️ Paling Disukai' },
              { id: 'popular', label: '🔥 Sering Dipesan' },
              { id: 'rating', label: '⭐ Rating Tertinggi' }
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                className={`category-chip ${sortBy === s.id ? 'active' : ''}`}
                style={{ fontSize: '12px', padding: '6px 12px' }}
                onClick={() => setSortBy(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {query && (
          <div className="text-body text-muted mb-2">
            <span>Hasil pencarian untuk </span>
            <strong className="text-text">"{query}"</strong>
          </div>
        )}

        {menuLoading ? (
          <ProductSkeletonGrid count={4} />
        ) : (
          <div className="product-grid">
            {visible.map((item) => {
              const ratingInfo = ratingsByMenu[item.id];
              return (
                <ProductCard
                  key={item.id}
                  item={item}
                  onAdd={() => handleAddClick(item)}
                  likeCount={Number(likesByMenu[item.id] || 0)}
                  isLiked={myLikedIds.has(Number(item.id))}
                  onToggleLike={onToggleLike}
                  avgRating={ratingInfo?.avgRating}
                  reviewCount={ratingInfo?.reviewCount}
                  orderCount={Number(ordersByMenu[item.id] || 0)}
                />
              );
            })}
          </div>
        )}

        {!menuLoading && visible.length === 0 && (
          <div className="flex flex-col items-center justify-center p-6 mt-4 card text-center">
            <div
              className="bg-background flex items-center justify-center mb-4"
              style={{ width: '64px', height: '64px', borderRadius: '50%' }}
            >
              <Search size={27} className="text-muted" />
            </div>
            <h3 className="heading mb-2">Menu tidak ditemukan</h3>
            <p className="text-body text-muted mb-4">
              {query
                ? `Tidak ada menu yang cocok dengan kata kunci "${query}".`
                : `Tidak ada menu pada kategori "${category}".`}
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setQuery('');
                setCategory('Semua');
              }}
            >
              Reset Filter & Tampilkan Semua Menu
            </button>
          </div>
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
