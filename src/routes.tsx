import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ShortenPage from './pages/ShortenPage';
import StatsPage from './pages/StatsPage';
import RedirectHandler from './pages/RedirectHandler';
import NotFoundPage from './pages/NotFoundPage';
import { MockApiAdapter } from './api';

interface AppRoutesProps {
  api: MockApiAdapter;
}

const AppRoutes: React.FC<AppRoutesProps> = ({ api }) => {
  return (
    <Routes>
      <Route path="/" element={<ShortenPage api={api} />} />
      <Route path="/stats" element={<StatsPage api={api} />} />
      <Route path="/:shortcode" element={<RedirectHandler api={api} />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;