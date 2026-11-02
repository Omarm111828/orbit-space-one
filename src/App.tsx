import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { SmoothScrollProvider } from '@/components/layout/SmoothScroll';

// Route-level code splitting to optimize bundle distribution and initial load performance
const HomePage = lazy(() => import('@/pages/Home').then((m) => ({ default: m.HomePage })));
const DestinationsPage = lazy(() => import('@/pages/Destinations').then((m) => ({ default: m.DestinationsPage })));
const ExperiencePage = lazy(() => import('@/pages/Experience').then((m) => ({ default: m.ExperiencePage })));
const SpacecraftPage = lazy(() => import('@/pages/Spacecraft').then((m) => ({ default: m.SpacecraftPage })));
const MissionControlPage = lazy(() => import('@/pages/MissionControl').then((m) => ({ default: m.MissionControlPage })));
const BookingPage = lazy(() => import('@/pages/Booking').then((m) => ({ default: m.BookingPage })));

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-[var(--semantic-surface-canvas)] flex items-center justify-center">
    <div
      role="status"
      aria-label="Loading expedition telemetry"
      className="w-8 h-8 rounded-full border-2 border-[var(--semantic-border-subtle)] border-t-[var(--semantic-text-accent)] animate-spin"
    />
  </div>
);

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <SmoothScrollProvider>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/spacecraft" element={<SpacecraftPage />} />
              <Route path="/mission-control" element={<MissionControlPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </SmoothScrollProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
