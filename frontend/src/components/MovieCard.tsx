import { Link } from 'react-router-dom';
import { Bookmark, Check, Info } from 'lucide-react';
import type { Movie } from '../types/movie';
import { useWatchlist } from '../context/WatchlistContext';
import { useToast } from '../context/ToastContext';
import { RatingBadge } from './RatingBadge';
import { PosterImage } from './PosterImage';

interface MovieCardProps {
  movie: Movie;
  matchPercentage?: number;
  explanation?: string;
  compact?: boolean;
  className?: string;
}

export function MovieCard({
  movie,
  matchPercentage,
  explanation,
  compact = false,
  className = '',
}: MovieCardProps) {
  const { isInWatchlist, toggleWatchlist, isPersistedToServer } = useWatchlist();
  const { pushToast } = useToast();
  const saved = isInWatchlist(movie.id);

  const handleToggleWatchlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const added = await toggleWatchlist(movie);
      pushToast(
        added ? 'Added to Watchlist' : 'Removed from Watchlist',
        `${movie.title}${movie.year ? ` (${movie.year})` : ''} · ${
          isPersistedToServer ? 'Saved to account' : 'Session preview (sign in to persist)'
        }`,
        added ? 'gold' : 'info'
      );
    } catch (err) {
      pushToast(
        'Watchlist update failed',
        err instanceof Error ? err.message : 'Please try again.',
        'error'
      );
    }
  };

  return (
    <article
      className={`group relative flex flex-col gap-3 rounded-xl transition-transform duration-200 md:hover:-translate-y-1 ${className}`}
    >
      <Link
        to={`/movie/${movie.id}`}
        className="relative block overflow-hidden rounded-[10px] border transition-all duration-200 group-hover:shadow-[var(--shadow-gold)]"
        style={{
          aspectRatio: '2 / 3',
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
        aria-label={`View details for ${movie.title}`}
      >
        <PosterImage
          src={movie.posterUrl}
          alt={`${movie.title} poster`}
          title={movie.title}
          year={movie.year}
          subtitle={movie.director}
          className="h-full w-full object-cover transition-transform duration-500 ease-out md:group-hover:scale-105"
        />

        {/* Top gradient for crisp badge legibility */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-24"
          style={{
            background: 'linear-gradient(180deg, rgba(16,16,15,0.72) 0%, rgba(16,16,15,0) 100%)',
          }}
        />

        {/* Top row: Rating + Match badge or Watchlist quick button */}
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1.5">
            <RatingBadge rating={movie.rating} variant="overlay" size="sm" />
            {typeof matchPercentage === 'number' && (
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums"
                style={{
                  backgroundColor: 'rgba(201, 164, 92, 0.92)',
                  color: '#10100F',
                }}
              >
                {Math.round(matchPercentage)}% match
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleWatchlist}
            aria-label={saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
            title={saved ? 'In Watchlist' : 'Add to Watchlist'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 cursor-pointer"
            style={{
              backgroundColor: saved ? 'rgba(201, 164, 92, 0.92)' : 'rgba(16, 16, 15, 0.72)',
              borderColor: saved ? '#C9A45C' : 'rgba(245, 241, 232, 0.25)',
              color: saved ? '#10100F' : '#F5F1E8',
            }}
          >
            {saved ? <Check size={15} strokeWidth={2.5} /> : <Bookmark size={15} strokeWidth={1.8} />}
          </button>
        </div>

        {/* Desktop hover action bar */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden flex-col justify-end p-3.5 opacity-0 transition-opacity duration-200 md:flex md:group-hover:opacity-100"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,16,15,0) 0%, rgba(16,16,15,0.88) 60%, rgba(16,16,15,0.96) 100%)',
          }}
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#C9A45C]">
            <Info size={13} />
            Explore Film
          </span>
        </div>
      </Link>

      {/* Metadata below poster */}
      <div className="flex flex-col gap-1 px-0.5">
        <Link
          to={`/movie/${movie.id}`}
          className="line-clamp-1 font-display text-[1.02rem] font-medium leading-snug transition-colors duration-200 hover:opacity-85"
          style={{ color: 'var(--text)' }}
        >
          {movie.title}
        </Link>
        <div
          className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          <span className="tabular-nums">{movie.year > 0 ? movie.year : 'TBA'}</span>
          {!compact && movie.languageLabel && (
            <>
              <span aria-hidden="true" style={{ color: 'var(--stone)' }}>
                ·
              </span>
              <span style={{ color: 'var(--accent)' }} className="font-medium">
                {movie.languageLabel}
              </span>
            </>
          )}
          {!compact && movie.genres[0] && (
            <>
              <span aria-hidden="true" style={{ color: 'var(--stone)' }}>
                ·
              </span>
              <span className="line-clamp-1">{movie.genres[0]}</span>
            </>
          )}
        </div>
        {explanation && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {explanation}
          </p>
        )}
      </div>
    </article>
  );
}
