import React from 'react';
import { Heart, Plus, Star } from 'lucide-react';
import { money } from '../../utils/formatCurrency.js';

export function ProductSkeletonGrid({ count = 4 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-box" style={{ width: '100%', aspectRatio: '1 / 1' }} />
          <div className="skeleton-box" style={{ width: '50%', height: '12px' }} />
          <div className="skeleton-box" style={{ width: '85%', height: '16px' }} />
          <div className="skeleton-box" style={{ width: '60%', height: '18px', marginTop: '4px' }} />
        </div>
      ))}
    </div>
  );
}

export function ProductCard({
  item,
  onAdd,
  likeCount = 0,
  isLiked = false,
  onToggleLike,
  avgRating,
  reviewCount = 0,
  orderCount = 0,
  badgeType = null
}) {
  return (
    <article className="product-card-square">
      <div className="product-img-aspect">
        {badgeType === 'favorite' && (
          <span className="product-badge-pill favorite">
            👑 Favorit
          </span>
        )}
        {badgeType === 'popular' && (
          <span className="product-badge-pill popular">
            🔥 Populer
          </span>
        )}

        {onToggleLike && (
          <button
            type="button"
            className={`product-like-btn ${isLiked ? 'liked' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike(item.id);
            }}
            aria-label={isLiked ? `Batalkan suka ${item.name}` : `Sukai ${item.name}`}
            title={isLiked ? 'Hapus dari Favorit' : 'Sukai Menu Ini'}
          >
            <Heart
              size={16}
              fill={isLiked ? '#EF4444' : 'none'}
              color={isLiked ? '#EF4444' : '#64748B'}
            />
          </button>
        )}

        {item.image_url ? (
          <img src={item.image_url} alt={item.name} loading="lazy" />
        ) : (
          <span style={{ fontSize: '38px' }}>🍗</span>
        )}
      </div>

      <div className="product-card-body">
        <span className="product-card-cat">
          {item.categories?.name || 'Menu'}
        </span>

        <h3 className="product-card-title" title={item.name}>
          {item.name}
        </h3>

        {(reviewCount > 0 || likeCount > 0 || orderCount > 0) && (
          <div className="product-stats-row">
            {reviewCount > 0 && (
              <span className="product-stat-item" style={{ color: '#B45309' }}>
                <Star size={12} fill="#F59E0B" color="#F59E0B" />
                {Number(avgRating || 0).toFixed(1)} ({reviewCount})
              </span>
            )}
            {likeCount > 0 && (
              <span className="product-stat-item" style={{ color: '#DC2626' }}>
                <Heart size={11} fill="#EF4444" color="#EF4444" />
                {likeCount}
              </span>
            )}
            {orderCount > 0 && (
              <span className="product-stat-item" style={{ color: '#EA580C' }}>
                🔥 {orderCount}x
              </span>
            )}
          </div>
        )}

        {item.description ? (
          <p className="product-card-desc">{item.description}</p>
        ) : (
          <div style={{ flex: 1 }} />
        )}

        <div className="product-card-footer">
          <strong className="product-card-price">{money(item.price)}</strong>

          {onAdd && (
            <button
              type="button"
              className="product-add-btn"
              onClick={onAdd}
              aria-label={`Tambah ${item.name}`}
              title="Pilih variasi dan pesan"
            >
              <Plus size={18} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
