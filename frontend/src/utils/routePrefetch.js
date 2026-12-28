const routeImporters = {
  // Customer lazy routes (Home is eager)
  '/menu': () => import('../pages/customer/Menu.jsx'),
  '/favorit': () => import('../pages/customer/Favorites.jsx'),
  '/keranjang': () => import('../pages/customer/Cart.jsx'),
  '/pesanan': () => import('../pages/customer/Orders.jsx'),
  '/pengaturan': () => import('../pages/customer/Profile.jsx'),

  // Cashier lazy routes (CashierDashboard is eager)
  '/kasir/menu': () => import('../pages/cashier/ManageMenu.jsx'),
  '/kasir/kategori': () => import('../pages/cashier/ManageCategories.jsx'),
  '/kasir/variasi': () => import('../pages/cashier/ManageVariations.jsx'),
  '/kasir/pesanan': () => import('../pages/cashier/ManageOrders.jsx'),
  '/kasir/manual': () => import('../pages/cashier/ManualOrder.jsx')
};

const prefetched = new Set();

export function prefetchRoute(path) {
  const loader = routeImporters[path];
  if (!loader || prefetched.has(path)) return;
  prefetched.add(path);
  loader().catch(() => {
    prefetched.delete(path);
  });
}

export function prefetchRoleRoutes(role) {
  const paths =
    role === 'cashier'
      ? ['/kasir/menu', '/kasir/kategori', '/kasir/variasi', '/kasir/pesanan', '/kasir/manual']
      : ['/menu', '/favorit', '/keranjang', '/pesanan', '/pengaturan'];

  const run = () => {
    paths.forEach((p) => prefetchRoute(p));
  };

  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 800 });
  } else {
    setTimeout(run, 150);
  }
}
