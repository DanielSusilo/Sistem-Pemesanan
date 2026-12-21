import { apiRequest } from './apiClient.js';

export const menuService = {
  getCustomerMenu: () => apiRequest('/menu'),
  getCashierMenu: () => apiRequest('/cashier/menu'),
  saveMenuItem: (id, formData) =>
    apiRequest(id ? `/cashier/menu/${id}` : '/cashier/menu', {
      method: id ? 'PUT' : 'POST',
      body: formData
    }),
  toggleMenuStatus: (id, isActive) =>
    apiRequest(`/cashier/menu/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive })
    }),
  deleteMenuItem: (id) =>
    apiRequest(`/cashier/menu/${id}`, { method: 'DELETE' })
};
