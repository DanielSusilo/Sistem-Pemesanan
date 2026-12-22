import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { VariationModal } from '../../VariationModal.jsx';
import { PageHeader } from '../../components/shared/PageHeader.jsx';
import { ProductCard, ProductSkeletonGrid } from '../../components/customer/ProductCard.jsx';
import { loadCart, normalizeCart, saveCart } from '../../utils/cartStorage.js';

export function CustomerFavorites({
  api,
  show,
  recSummary,
  recLoading,
  onToggleLike
}) {
  const [menu, setMenu] = useState(() => api.getCached('/menu') || []);
  const [variationProduct, setVariationProduct] = useState(null);

  useEffect(() => {
    api
      .swr('/menu', { onUpdate: (m) => setMenu(m || []) })
      .catch((e) => show(e.message, 'error'));
  }, [api, show]);

  const likesByMenu = recSummary?.likesByMenu || {};
  const myLikedIds = useMemo(() => new Set(recSummary?.myLikedIds || []), [recSummary?.myLikedIds]);
  const ratingsByMenu = recSummary?.ratingsByMenu || {};
  const ordersByMenu = recSummary?.ordersByMenu || {};

  const favoriteMenus = useMemo(() => {
    return menu.filter((item) => myLikedIds.has(Number(item.id)));
  }, [menu, myLikedIds]);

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

  return (
    <>
      <div className="flex flex-col p-4 gap-6">
        <PageHeader
          eyebrow="FAVORIT SAYA"
          title="Menu Favorit"
          description="Kumpulan menu yang kamu sukai untuk dipesan kembali dengan cepat."
        />

        {recLoading ? (
          <ProductSkeletonGrid count={4} />
        ) : favoriteMenus.length > 0 ? (
          <div className="product-grid">
            {favoriteMenus.map((item) => {
              const ratingInfo = ratingsByMenu[item.id];
              return (
                <ProductCard
                  key={item.id}
                  item={item}
                  onAdd={() => setVariationProduct(item)}
                  likeCount={Number(likesByMenu[item.id] || 0)}
                  isLiked={true}
                  onToggleLike={onToggleLike}
                  avgRating={ratingInfo?.avgRating}
                  reviewCount={ratingInfo?.reviewCount}
                  orderCount={Number(ordersByMenu[item.id] || 0)}
                  badgeType="favorite"
                />
              );
            })}
          </div>
        ) : (
          <div className="card p-6 text-center flex flex-col items-center gap-3">
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#FFF7ED',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Heart size={28} style={{ color: '#F97316' }} />
            </div>
            <h3 className="heading" style={{ margin: 0 }}>Belum ada menu favorit</h3>
            <p className="text-body text-muted" style={{ maxWidth: '360px', margin: 0 }}>
              Belum ada menu favorit. Jadilah pelanggan pertama yang menyukai menu kami dengan menekan ikon hati pada menu pilihanmu!
            </p>
            <Link to="/menu" className="btn btn-primary">
              Jelajahi Menu
            </Link>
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
