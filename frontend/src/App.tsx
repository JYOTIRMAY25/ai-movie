import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { WatchlistProvider } from './context/WatchlistContext';
import type { ApiHealth, HomeCatalogData, Movie } from './types/movie';
import { checkApiHealth, fetchHomeCatalog } from './services/api';
import { Navbar } from './components/Navbar';
import { MobileNavigation } from './components/MobileNavigation';
import { Footer } from './components/Footer';
import { ToastViewport } from './components/Toast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { RouteMeta } from './components/RouteMeta';

import { HomePage } from './pages/HomePage';
import { BollywoodPage } from './pages/BollywoodPage';
import { ExplorePage } from './pages/ExplorePage';
import { MovieDetailsPage } from './pages/MovieDetailsPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { WatchlistPage } from './pages/WatchlistPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchResultsPage } from './pages/SearchResultsPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [homeData, setHomeData] = useState<HomeCatalogData | null>(null);
  const [source, setSource] = useState<'live-api' | 'local-fixture'>('local-fixture');
  const [loading, setLoading] = useState(true);
  const [apiHealth, setApiHealth] = useState<ApiHealth>({
    connected: false,
    tmdbEnabled: false,
    baseUrl: 'Not connected',
    authEnabled: false,
  });

  useEffect(() => {
    let active = true;
    Promise.all([checkApiHealth(), fetchHomeCatalog()]).then(([health, catalog]) => {
      if (!active) return;
      setApiHealth(health);
      setHomeData(catalog);
      setMovies(catalog.movies);
      setSource(catalog.source);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const hideFooter = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <ScrollToTop />
      <RouteMeta />
      <Navbar />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage movies={movies} homeData={homeData} loading={loading} source={source} />} />
          <Route path="/bollywood" element={<BollywoodPage />} />
          <Route path="/explore" element={<ExplorePage movies={movies} loading={loading} source={source} />} />
          <Route path="/movie/:id" element={<MovieDetailsPage />} />
          <Route path="/discover" element={<DiscoverPage movies={movies} />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfilePage movies={movies} apiHealth={apiHealth} />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!hideFooter && <Footer apiHealth={apiHealth} />}
      <MobileNavigation />
      <ToastViewport />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <WatchlistProvider>
              <BrowserRouter>
                <AppShell />
              </BrowserRouter>
            </WatchlistProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
