import { Bookmark, Compass, Film, Home, Search } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';

const ITEMS = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Discover', to: '/discover', icon: Compass },
  { label: 'Movies', to: '/explore', icon: Film },
  { label: 'Search', to: '/search', icon: Search },
  { label: 'My List', to: '/watchlist', icon: Bookmark },
];

export function MobileNavigation() {
  const { entries } = useWatchlist();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t md:hidden"
      style={{
        backgroundColor: 'var(--surface-nav-solid)',
        borderColor: 'var(--border)',
        backdropFilter: 'blur(16px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className="relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors"
              style={({ isActive }) => ({
                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              })}
            >
              <span className="relative">
                <Icon size={19} strokeWidth={1.75} />
                {item.label === 'My List' && entries.length > 0 && (
                  <span
                    className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-contrast)',
                    }}
                  >
                    {entries.length}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
