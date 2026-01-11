import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { Layout } from './components/layout/Layout';
import { LoadingSpinner } from './components/shared/LoadingSpinner';

// Lazy load pages
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ArchivesPage = lazy(() => import('./pages/ArchivesPage'));
const ConversionPage = lazy(() => import('./pages/ConversionPage'));
const ViewerPage = lazy(() => import('./pages/ViewerPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

export const App = () => {
  return (
    <Layout>
      <Suspense fallback={<LoadingSpinner fullScreen />}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/archives" element={<ArchivesPage />} />
          <Route path="/archives/:id" element={<ArchivesPage />} />
          <Route path="/conversion" element={<ConversionPage />} />
          <Route path="/conversion/:jobId" element={<ConversionPage />} />
          <Route path="/viewer" element={<ViewerPage />} />
          <Route path="/viewer/:assetId" element={<ViewerPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  );
};

