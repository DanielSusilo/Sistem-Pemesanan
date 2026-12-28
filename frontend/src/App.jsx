import React from 'react';
import { AppProviders } from './app/providers.jsx';
import { AppRouter } from './app/router.jsx';
import { ErrorBoundary } from './components/shared/ErrorBoundary.jsx';

export { CategoryIcon } from './components/shared/CategoryIcon.jsx';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <ErrorBoundary>
          <AppRouter />
        </ErrorBoundary>
      </AppProviders>
    </ErrorBoundary>
  );
}
