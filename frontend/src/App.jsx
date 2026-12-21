import React from 'react';
import { AppProviders } from './app/providers.jsx';
import { AppRouter } from './app/router.jsx';

export { CategoryIcon } from './components/shared/CategoryIcon.jsx';

export default function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
