const routeImporters = {
  // Customer routes
  '/': () => import('../pages/customer/Home.jsx'),
  '/customer': () => import('../pages/customer/Home.jsx'),
  '/menu': () => import('../pages/customer/Menu.jsx'),
  '/favorit': () => import('../pages/customer/Favorites.jsx'),
  '/keranjang': () => import('../pages/customer/Cart.jsx'),
  '/pesanan': () => import('../pages/customer/Orders.jsx'),
  '/pengaturan': () => import('../pages/customer/Profile.jsx'),

  // Cashier routes
  '/kasir': () => import('../pages/cashier/CashierDashboard.jsx'),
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
