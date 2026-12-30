import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Film, Search, User, X } from 'lucide-react';
import { useWatchlist } from '../context/WatchlistContext';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { label: 'Discover', to: '/discover' },
  { label: 'Movies', to: '/explore' },
  { label: 'Bollywood', to: '/bollywood' },
  { label: 'Genres', to: '/explore#genres' },
  { label: 'My List', to: '/watchlist' },
];

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { entries } = useWatchlist();
  const { user, isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const isHomeHeroTop = location.pathname === '/' && !scrolled;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 transition-all duration-300"
      style={{
        height: 'var(--nav-height)',
        backgroundColor: isHomeHeroTop ? 'transparent' : 'var(--surface-nav-solid)',
        borderBottom: isHomeHeroTop ? '1px solid transparent' : '1px solid var(--border-subtle)',
        backdropFilter: isHomeHeroTop ? 'none' : 'blur(16px)',
      }}
    >
      <div className="cv-container flex h-full items-center justify-between gap-4">
        {/* Wordmark */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="CineVerse AI home">
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
            style={{
              borderColor: isHomeHeroTop ? 'rgba(201,164,92,0.65)' : 'var(--accent-border)',
              backgroundColor: isHomeHeroTop ? 'rgba(16,16,15,0.45)' : 'var(--accent-soft)',
              color: isHomeHeroTop ? '#C9A45C' : 'var(--accent)',
            }}
          >
            <Film size={16} strokeWidth={1.8} />
          </span>
          <div className="flex flex-col leading-none">
            <span
              className="font-display text-lg font-semibold tracking-wide md:text-xl"
              style={{ color: isHomeHeroTop ? '#F5F1E8' : 'var(--text)' }}
            >
              CineVerse{' '}
              <span
                className="font-sans text-xs font-semibold tracking-[0.18em]"
                style={{ color: isHomeHeroTop ? '#C9A45C' : 'var(--accent)' }}
              >
                AI
              </span>
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isGenreLink = item.to.includes('#genres');
            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) => {
                  const active = isGenreLink
                    ? location.pathname === '/explore' && location.hash === '#genres'
                    : isActive && !(item.to === '/explore' && location.hash === '#genres');
                  return `relative py-1 text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-200 ${
                    active ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                  }`;
                }}
                style={{ color: isHomeHeroTop ? '#F5F1E8' : 'var(--text)' }}
              >
                {({ isActive }) => {
                  const active = isGenreLink
                    ? location.pathname === '/explore' && location.hash === '#genres'
                    : isActive && !(item.to === '/explore' && location.hash === '#genres');
                  return (
                    <>
                      <span className="flex items-center gap-1.5">
                        {item.label}
                        {item.label === 'My List' && entries.length > 0 && (
                          <span
                            className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums"
                            style={{
                              backgroundColor: isHomeHeroTop ? '#C9A45C' : 'var(--accent)',
                              color: isHomeHeroTop ? '#10100F' : 'var(--accent-contrast)',
                            }}
                          >
                            {entries.length}
                          </span>
                        )}
                      </span>
                      {active && (
                        <span
                          className="absolute inset-x-0 -bottom-1 h-[1.5px]"
                          style={{ backgroundColor: isHomeHeroTop ? '#C9A45C' : 'var(--accent)' }}
                        />
                      )}
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {searchOpen ? (
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 rounded-full border px-3.5 py-1.5 cv-fade-in"
              style={{
                backgroundColor: isHomeHeroTop ? 'rgba(16,16,15,0.82)' : 'var(--surface)',
                borderColor: isHomeHeroTop ? 'rgba(201,164,92,0.55)' : 'var(--accent)',
              }}
            >
              <Search size={15} style={{ color: isHomeHeroTop ? '#C9A45C' : 'var(--accent)' }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cinema..."
                autoFocus
                aria-label="Search cinema"
                className="w-32 bg-transparent text-sm outline-none sm:w-48"
                style={{ color: isHomeHeroTop ? '#F5F1E8' : 'var(--text)' }}
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="cursor-pointer"
                style={{ color: isHomeHeroTop ? '#CBC5B8' : 'var(--text-muted)' }}
              >
                <X size={15} />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer"
              style={
                isHomeHeroTop
                  ? {
                      backgroundColor: 'rgba(16, 16, 15, 0.42)',
                      borderColor: 'rgba(245, 241, 232, 0.25)',
                      color: '#F5F1E8',
                    }
                  : {
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--text)',
                    }
              }
            >
              <Search size={17} strokeWidth={1.75} />
            </button>
          )}

          <ThemeToggle overDarkHero={isHomeHeroTop} />

          <Link
            to="/profile"
            aria-label={isAuthenticated && user ? `Profile: ${user.name}` : 'User profile'}
            title={isAuthenticated && user ? `${user.name} (${user.email})` : 'Profile & Sign In'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold uppercase transition-colors"
            style={
              isHomeHeroTop
                ? {
                    backgroundColor: isAuthenticated ? '#C9A45C' : 'rgba(16, 16, 15, 0.42)',
                    borderColor: isAuthenticated ? '#C9A45C' : 'rgba(201, 164, 92, 0.45)',
                    color: isAuthenticated ? '#10100F' : '#C9A45C',
                  }
                : {
                    backgroundColor: isAuthenticated ? 'var(--accent)' : 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                    color: isAuthenticated ? 'var(--accent-contrast)' : 'var(--accent)',
                  }
            }
          >
            {isAuthenticated && user ? (
              user.name
                .split(/\s+/)
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
            ) : (
              <User size={17} strokeWidth={1.75} />
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
