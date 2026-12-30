import { Film } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ApiHealth } from '../types/movie';

interface FooterProps {
  apiHealth?: ApiHealth;
}

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ apiHealth }: FooterProps) {
  return (
    <footer
      className="mt-20 border-t pb-24 pt-14 md:pb-12"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="cv-container">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{
                  borderColor: 'var(--accent-border)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                <Film size={16} strokeWidth={1.8} />
              </span>
              <span className="font-display text-xl font-semibold" style={{ color: 'var(--text)' }}>
                CineVerse{' '}
                <span className="font-sans text-xs font-semibold tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                  AI
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Discover Stories. Find Your Cinema. An editorial film discovery experience crafted for
              thoughtful cinephiles and intelligent story exploration.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--text-secondary)' }}>
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: apiHealth?.connected ? 'var(--success)' : 'var(--accent)' }}
                aria-hidden="true"
              />
              {apiHealth?.connected
                ? `Live API (${apiHealth.recommenderEngine ?? 'TMDB Connected'})`
                : 'CineVerse AI · Curated Archive'}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <li><Link to="/" className="hover:opacity-75">Homepage</Link></li>
              <li><Link to="/bollywood" className="hover:opacity-75">Bollywood Hub</Link></li>
              <li><Link to="/explore" className="hover:opacity-75">Browse Movies</Link></li>
              <li><Link to="/discover" className="hover:opacity-75">AI Discovery</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
              Personal
            </h3>
            <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <li><Link to="/watchlist" className="hover:opacity-75">Watchlist</Link></li>
              <li><Link to="/profile" className="hover:opacity-75">User Profile</Link></li>
              <li><Link to="/login" className="hover:opacity-75">Sign In</Link></li>
              <li><Link to="/register" className="hover:opacity-75">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
              Architecture
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Built with transparent data honesty. Recommendations connect directly to the TF-IDF
              backend when online; authentication and server-side persistence remain clearly gated
              until configured.
            </p>
          </div>
        </div>

        <div className="cv-hairline my-10" />

        <div className="flex flex-col items-start justify-between gap-3 text-xs sm:flex-row sm:items-center" style={{ color: 'var(--text-muted)' }}>
          <p>© {CURRENT_YEAR} CineVerse AI. Editorial cinema design specification.</p>
          <p className="tracking-[0.06em] uppercase">Obsidian · Champagne Gold · Ivory</p>
        </div>
      </div>
    </footer>
  );
}
