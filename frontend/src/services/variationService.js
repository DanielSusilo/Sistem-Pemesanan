import { apiRequest } from './apiClient.js';

export const variationService = {
  getProductVariations: (productId) =>
    apiRequest(productId ? `/variations?productId=${productId}` : '/variations'),
  getCashierVariations: () => apiRequest('/cashier/variations'),
  saveGroup: (payload) =>
    apiRequest('/cashier/variations/group', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  deleteGroup: (groupId) =>
    apiRequest(`/cashier/variations/group/${groupId}`, { method: 'DELETE' }),
  saveOption: (groupId, payload) =>
    apiRequest(`/cashier/variations/group/${groupId}/option`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  toggleOption: (groupId, optId) =>
    apiRequest(`/cashier/variations/group/${groupId}/option/${optId}/toggle`, {
      method: 'PATCH'
    }),
  deleteOption: (groupId, optId) =>
    apiRequest(`/cashier/variations/group/${groupId}/option/${optId}`, {
      method: 'DELETE'
    })
};
