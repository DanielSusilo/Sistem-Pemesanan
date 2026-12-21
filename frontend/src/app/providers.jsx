import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { NotificationProvider } from '../contexts/NotificationContext.jsx';
import { AuthProvider } from '../contexts/AuthContext.jsx';

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>{children}</AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  );
}
