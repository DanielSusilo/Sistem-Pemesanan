import { apiRequest } from './apiClient.js';

export const authService = {
  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  signup: (fullName, email, password) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password })
    }),

  resendVerification: (email) =>
    apiRequest('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email })
    }),

  getMe: (onUnauthorized) => apiRequest('/me', {}, onUnauthorized),

  updateProfile: (payload, onUnauthorized) =>
    apiRequest(
      '/profile',
      {
        method: 'PUT',
        body: JSON.stringify(payload)
      },
      onUnauthorized
    )
};
