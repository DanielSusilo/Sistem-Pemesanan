import React from 'react';

export function PageTransitionFallback() {
  return (
    <div className="flex flex-col p-6 gap-5">
      <div className="skeleton-box" style={{ width: '180px', height: '24px' }} />
      <div className="skeleton-box" style={{ width: '300px', height: '14px' }} />
      <div className="product-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-box" style={{ width: '100%', aspectRatio: '1 / 1' }} />
            <div className="skeleton-box" style={{ width: '60%', height: '14px' }} />
            <div className="skeleton-box" style={{ width: '40%', height: '16px' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableSkeletonRows({ rows = 5 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 0' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '10px 12px',
            borderRadius: '10px',
            border: '1px solid #F1F5F9',
            background: '#FFFFFF'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
            <div className="skeleton-box" style={{ width: '36px', height: '36px', borderRadius: '8px', flexShrink: 0 }} />
            <div className="skeleton-box" style={{ width: '45%', height: '14px' }} />
          </div>
          <div className="skeleton-box" style={{ width: '70px', height: '22px', borderRadius: '999px' }} />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col p-6 gap-6">
      <div className="skeleton-box" style={{ width: '100%', height: '136px', borderRadius: '20px' }} />
      <div className="metric-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton-card" style={{ padding: '16px' }}>
            <div className="skeleton-box" style={{ width: '60%', height: '12px' }} />
            <div className="skeleton-box" style={{ width: '45%', height: '24px', marginTop: '8px' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
