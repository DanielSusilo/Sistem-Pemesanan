import { apiRequest } from './apiClient.js';

export const categoryService = {
  getCustomerCategories: () => apiRequest('/categories'),
  getCashierCategories: () => apiRequest('/cashier/categories'),
  saveCategory: (id, payload) =>
    apiRequest(id ? `/cashier/categories/${id}` : '/cashier/categories', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    }),
  deleteCategory: (id) =>
    apiRequest(`/cashier/categories/${id}`, { method: 'DELETE' })
};
