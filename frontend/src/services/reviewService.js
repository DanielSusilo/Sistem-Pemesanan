import { apiRequest } from './apiClient.js';

export const reviewService = {
  getOrderReview: (orderId) => apiRequest(`/orders/${orderId}/review`),
  submitOrderReview: (orderId, payload) =>
    apiRequest(`/orders/${orderId}/review`, {
      method: 'POST',
      body: JSON.stringify(payload)
    })
};
