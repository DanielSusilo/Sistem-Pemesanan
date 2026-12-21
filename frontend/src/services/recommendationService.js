import { apiRequest } from './apiClient.js';

export const recommendationService = {
  getSummary: () => apiRequest('/recommendations/summary'),
  toggleLike: (menuId) => apiRequest(`/menu/${menuId}/like`, { method: 'POST' })
};
