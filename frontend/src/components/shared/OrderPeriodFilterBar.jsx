import React from 'react';
import { Calendar, Search } from 'lucide-react';
import { ORDER_PERIOD_OPTIONS, getPeriodActiveLabel } from '../../utils/formatDate.js';

export function OrderPeriodFilterBar({
  period,
  onSelectPeriod,
  draftStart,
  draftEnd,
  onDraftStartChange,
  onDraftEndChange,
  appliedStart,
  appliedEnd,
  onApplyCustom,
  onResetCustom,
  customError,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  statusOptions = [
    { value: 'all', label: 'Semua Status' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'confirmed', label: 'Diterima' },
    { value: 'preparing', label: 'Diproses' },
    { value: 'ready', label: 'Siap Diambil' },
    { value: 'completed', label: 'Selesai' },
    { value: 'cancelled', label: 'Dibatalkan' }
  ]
}) {
  return (
    <div className="order-filter-toolbar">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="order-active-period-badge">
          <Calendar size={13} />
          Periode Aktif: {getPeriodActiveLabel(period, appliedStart, appliedEnd)}
        </span>
      </div>

      {/* Period Pills */}
      <div className="order-period-scroll" role="tablist" aria-label="Filter periode pesanan">
        {ORDER_PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={period === opt.id}
            className={`order-period-pill ${period === opt.id ? 'active' : ''}`}
            onClick={() => onSelectPeriod(opt.id)}
          >
            {opt.shortLabel}
          </button>
        ))}
      </div>

      {/* Custom Date Range Picker */}
      {period === 'custom' && (
        <div className="order-custom-date-box">
          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#374151',
              flex: '1 1 150px'
            }}
          >
            Tanggal Mulai
            <input
              type="date"
              value={draftStart}
              onChange={(e) => onDraftStartChange(e.target.value)}
              style={{
                height: '40px',
                padding: '0 10px',
                borderRadius: '8px',
                border: '1.5px solid #E5E7EB',
                background: '#FFFFFF'
              }}
            />
          </label>
          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#374151',
              flex: '1 1 150px'
            }}
          >
            Tanggal Selesai
            <input
              type="date"
              value={draftEnd}
              onChange={(e) => onDraftEndChange(e.target.value)}
              style={{
                height: '40px',
                padding: '0 10px',
                borderRadius: '8px',
                border: '1.5px solid #E5E7EB',
                background: '#FFFFFF'
              }}
            />
          </label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ height: '40px', padding: '0 16px', fontSize: '13px' }}
              onClick={onApplyCustom}
            >
              Terapkan
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ height: '40px', padding: '0 14px', fontSize: '13px' }}
              onClick={onResetCustom}
            >
              Reset
            </button>
          </div>
          {customError && (
            <div style={{ width: '100%', color: '#DC2626', fontSize: '12px', fontWeight: 600 }}>
              {customError}
            </div>
          )}
        </div>
      )}

      {/* Search + Status Filter */}
      <div className="order-search-status-row">
        <div className="order-search-box">
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94A3B8',
              pointerEvents: 'none'
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nomor pesanan atau nama pelanggan..."
            aria-label="Cari nomor pesanan atau nama pelanggan"
          />
        </div>

        <select
          className="order-status-select"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter status pesanan"
        >
          {statusOptions.map((st) => (
            <option key={st.value} value={st.value}>
              {st.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function OrderSkeletonList({ count = 3 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
            <div className="skeleton-box" style={{ width: '140px', height: '18px' }} />
            <div className="skeleton-box" style={{ width: '90px', height: '24px', borderRadius: '999px' }} />
          </div>
          <div className="skeleton-box" style={{ width: '65%', height: '14px' }} />
          <div className="skeleton-box" style={{ width: '40%', height: '16px' }} />
        </div>
      ))}
    </div>
  );
}
