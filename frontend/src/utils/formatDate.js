export const fmtDate = (v) => {
  if (!v) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(new Date(v));
  } catch {
    return v;
  }
};

export const ORDER_PERIOD_OPTIONS = [
  { id: 'today', label: 'Hari Ini', shortLabel: 'Hari Ini' },
  { id: 'yesterday', label: 'Kemarin', shortLabel: 'Kemarin' },
  { id: 'this_week', label: 'Minggu Ini', shortLabel: 'Minggu Ini' },
  { id: 'last_week', label: 'Minggu Lalu', shortLabel: 'Minggu Lalu' },
  { id: 'last_30_days', label: '30 Hari Terakhir', shortLabel: '30 Hari' },
  { id: 'last_90_days', label: '90 Hari Terakhir', shortLabel: '90 Hari' },
  { id: 'custom', label: 'Pilih Tanggal', shortLabel: 'Pilih Tanggal' }
];

export function getPeriodActiveLabel(period, appliedStart, appliedEnd) {
  if (period === 'custom') {
    if (appliedStart && appliedEnd) return `${appliedStart} s/d ${appliedEnd}`;
    return 'Pilih Tanggal';
  }
  const found = ORDER_PERIOD_OPTIONS.find((p) => p.id === period);
  return found ? found.label : 'Semua Periode';
}

export function getJakartaDateKey(isoString) {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export function groupOrdersByJakartaDate(orders) {
  const now = new Date();
  const todayKey = getJakartaDateKey(now.toISOString());
  const yesterdayKey = getJakartaDateKey(new Date(now.getTime() - 24 * 3600 * 1000).toISOString());

  const groupsMap = new Map();
  const sorted = [...(orders || [])].sort(
    (a, b) => new Date(b.ordered_at || 0) - new Date(a.ordered_at || 0)
  );

  for (const order of sorted) {
    const key = getJakartaDateKey(order.ordered_at) || 'other';
    let label = 'Tanggal Lainnya';
    if (key === todayKey) label = 'Hari Ini';
    else if (key === yesterdayKey) label = 'Kemarin';
    else if (key !== 'other') {
      try {
        label = new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          weekday: 'long',
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }).format(new Date(order.ordered_at));
      } catch {
        label = key;
      }
    }
    if (!groupsMap.has(key)) {
      groupsMap.set(key, { key, label, items: [] });
    }
    groupsMap.get(key).items.push(order);
  }

  return Array.from(groupsMap.values());
}
