import { readTabProfile } from '../sessionAuth.js';

export function spiceLabel(level) {
  if (!level) return 'Tidak Pedas';
  const l = String(level).toLowerCase();
  if (l === 'tidak_pedas' || l === 'none' || l === '0') return 'Tidak Pedas';
  if (l === 'sedang' || l === 'medium' || l === '1') return 'Sedang';
  if (l === 'pedas' || l === 'hot' || l === '2') return 'Pedas';
  if (l === 'extra_pedas' || l === 'extra' || l === '3') return 'Extra Pedas';
  return level;
}

export function normalizeCart(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const normalized = {};
  Object.entries(raw).forEach(([key, val]) => {
    if (!val) return;
    if (typeof val === 'number') {
      if (val > 0) {
        normalized[key] = {
          quantity: val,
          spiceLevel: 'tidak_pedas',
          toppings: [],
          addOns: [],
          sideMenu: null,
          selectedOptions: [],
          notes: '',
          totalPrice: null,
          productId: Number(key) || key
        };
      }
    } else if (typeof val === 'object' && Number(val.quantity) > 0) {
      normalized[key] = {
        quantity: Number(val.quantity),
        spiceLevel: val.spiceLevel || 'tidak_pedas',
        toppings: Array.isArray(val.toppings) ? val.toppings : [],
        addOns: Array.isArray(val.addOns) ? val.addOns : [],
        sideMenu: val.sideMenu || null,
        selectedOptions: Array.isArray(val.selectedOptions) ? val.selectedOptions : [],
        notes: val.notes || '',
        totalPrice: val.totalPrice !== undefined ? Number(val.totalPrice) : null,
        productId: val.productId || (Number(String(key).split('_')[0]) || key)
      };
    }
  });
  return normalized;
}

export function getCartStorageKey() {
  const tabProfile = readTabProfile();
  return tabProfile?.id ? `p1_cart_${tabProfile.id}` : 'p1_cart';
}

export function readCart() {
  try {
    return JSON.parse(localStorage.getItem(getCartStorageKey()) || '{}');
  } catch {
    return {};
  }
}

export function loadCart() {
  return readCart();
}

export function saveCart(cart) {
  localStorage.setItem(getCartStorageKey(), JSON.stringify(cart));
}
