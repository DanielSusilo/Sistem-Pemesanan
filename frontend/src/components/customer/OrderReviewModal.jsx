import React, { useState, useEffect, useMemo } from 'react';
import { Send, Star, X } from 'lucide-react';
import { STAR_LABELS } from '../../utils/orderHelpers.js';

export function StarRatingInput({ value, onChange, size = 26 }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            className="star-btn"
            onClick={() => onChange(star)}
            aria-label={`Beri ${star} bintang`}
          >
            <Star
              size={size}
              fill={active ? '#F59E0B' : 'none'}
              color={active ? '#F59E0B' : '#CBD5E1'}
            />
          </button>
        );
      })}
    </div>
  );
}

export function OrderReviewModal({
  order,
  existingReview,
  api,
  show,
  onClose,
  onSubmitted
}) {
  const uniqueItems = useMemo(() => {
    const map = new Map();
    for (const item of order?.order_items || []) {
      const pid = Number(item.menu?.id || item.menu_id);
      if (!pid || map.has(pid)) continue;
      map.set(pid, {
        productId: pid,
        name: item.menu?.name || 'Menu',
        image_url: item.menu?.image_url || null
      });
    }
    return Array.from(map.values());
  }, [order]);

  const [storeRating, setStoreRating] = useState(existingReview?.rating || 5);
  const [reviewText, setReviewText] = useState(existingReview?.review || '');
  const [productRatings, setProductRatings] = useState(() => {
    const init = {};
    uniqueItems.forEach((u) => {
      init[u.productId] = 5;
    });
    return init;
  });
  const [loadingExisting, setLoadingExisting] = useState(Boolean(existingReview));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!existingReview) return;
    let active = true;
    api(`/orders/${order.id}/review`)
      .then((data) => {
        if (!active || !data) return;
        if (data.storeReview) {
          setStoreRating(Number(data.storeReview.rating || 5));
          setReviewText(data.storeReview.review || '');
        }
        if (Array.isArray(data.productReviews) && data.productReviews.length > 0) {
          setProductRatings((prev) => {
            const next = { ...prev };
            data.productReviews.forEach((pr) => {
              next[Number(pr.product_id)] = Number(pr.rating || 5);
            });
            return next;
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingExisting(false);
      });
    return () => {
      active = false;
    };
  }, [order.id, existingReview, api]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!storeRating || storeRating < 1 || storeRating > 5) {
      show('Silakan pilih rating bintang untuk toko.', 'error');
      return;
    }

    const productPayload = uniqueItems.map((u) => ({
      productId: u.productId,
      rating: Number(productRatings[u.productId] || 5),
      review: ''
    }));

    setSubmitting(true);
    try {
      const res = await api(`/orders/${order.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeRating: Number(storeRating),
          review: reviewText.trim(),
          productReviews: productPayload
        })
      });
      show(
        res?.isEdit
          ? 'Penilaian berhasil diperbarui! ⭐'
          : 'Terima kasih! Penilaianmu berhasil dikirim. ⭐'
      );
      onSubmitted();
    } catch (err) {
      show(err.message || 'Gagal mengirim penilaian.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="review-modal-backdrop" onClick={onClose}>
      <div className="review-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #E5E7EB'
          }}
        >
          <div>
            <span className="eyebrow" style={{ fontSize: '11px' }}>
              PESANAN {order.order_code}
            </span>
            <h3 className="heading" style={{ margin: 0, fontSize: '18px' }}>
              {existingReview ? 'Edit Penilaian' : 'Beri Penilaian'}
            </h3>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        <form
          id="order-review-form"
          onSubmit={handleSubmit}
          style={{ padding: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
          {loadingExisting ? (
            <p className="text-body text-muted">Memuat penilaian sebelumnya...</p>
          ) : (
            <>
              <div
                style={{
                  background: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  borderRadius: '14px',
                  padding: '14px 16px'
                }}
              >
                <strong style={{ fontSize: '14px', color: '#111827', display: 'block', marginBottom: '4px' }}>
                  Penilaian Toko
                </strong>
                <p style={{ fontSize: '12.5px', color: '#475569', margin: '0 0 10px' }}>
                  Bagaimana pengalaman kamu berbelanja di Ayam Geprek Dapoer Sari?
                </p>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <StarRatingInput value={storeRating} onChange={setStoreRating} size={28} />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#EA580C' }}>
                    {storeRating},0 – {STAR_LABELS[storeRating]}
                  </span>
                </div>
              </div>

              <div>
                <strong style={{ fontSize: '14px', color: '#111827', display: 'block', marginBottom: '4px' }}>
                  Penilaian Menu
                </strong>
                <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 10px' }}>
                  Berikan penilaian secara terpisah untuk setiap menu yang kamu pesan.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {uniqueItems.map((u) => (
                    <div
                      key={u.productId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '10px 12px',
                        borderRadius: '12px',
                        border: '1px solid #E5E7EB',
                        background: '#FFFFFF',
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: '1 1 160px' }}>
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '8px',
                            background: '#F8FAFC',
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          {u.image_url ? (
                            <img
                              src={u.image_url}
                              alt={u.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            '🍗'
                          )}
                        </div>
                        <strong style={{ fontSize: '13.5px', color: '#111827' }}>
                          {u.name}
                        </strong>
                      </div>
                      <StarRatingInput
                        value={productRatings[u.productId] || 5}
                        onChange={(val) =>
                          setProductRatings((prev) => ({ ...prev, [u.productId]: val }))
                        }
                        size={22}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: '#111827', marginBottom: '6px' }}>
                  Ulasan (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Ceritakan pengalaman kamu mengenai pelayanan dan makanan yang dipesan..."
                  maxLength={1000}
                  style={{
                    width: '100%',
                    borderRadius: '12px',
                    border: '1.5px solid #E5E7EB',
                    padding: '10px 14px',
                    fontSize: '13px',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </>
          )}
        </form>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px',
            padding: '14px 20px',
            borderTop: '1px solid #E5E7EB',
            background: '#F8FAFC'
          }}
        >
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Nanti Saja
          </button>
          <button
            type="submit"
            form="order-review-form"
            className="btn btn-primary"
            disabled={submitting || loadingExisting}
          >
            <Send size={14} />
            {submitting
              ? 'Mengirim...'
              : existingReview
                ? 'Simpan Perubahan'
                : 'Kirim Penilaian'}
          </button>
        </div>
      </div>
    </div>
  );
}
