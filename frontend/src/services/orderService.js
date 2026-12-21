import { apiRequest } from './apiClient.js';

export const orderService = {
  createOrder: (payload) =>
    apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  getMyOrders: (queryString = '') =>
    apiRequest(`/my/orders${queryString ? `?${queryString}` : ''}`),
  getCashierDashboard: () => apiRequest('/cashier/dashboard'),
  getCashierOrders: (queryString = '') =>
    apiRequest(`/cashier/orders${queryString ? `?${queryString}` : ''}`),
  createManualOrder: (payload) =>
    apiRequest('/cashier/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateOrderStatus: (orderId, status) =>
    apiRequest(`/cashier/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
};
