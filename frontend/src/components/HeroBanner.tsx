import { useState } from 'react';
import { Bookmark, Check, Clock, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Movie } from '../types/movie';
import { useWatchlist } from '../context/WatchlistContext';
import { useToast } from '../context/ToastContext';
import { formatRuntime } from '../services/api';
import { GoldButton } from './GoldButton';
import { OutlineButton } from './OutlineButton';
import { RatingBadge } from './RatingBadge';

interface HeroBannerProps {
  movie: Movie;
}

export function HeroBanner({ movie }: HeroBannerProps) {
  const { isInWatchlist, toggleWatchlist, isPersistedToServer } = useWatchlist();
  const { pushToast } = useToast();
  const saved = isInWatchlist(movie.id);
  const [failedBackdrop, setFailedBackdrop] = useState<string | null>(null);

  const hasValidBackdrop =
    Boolean(movie.backdropUrl) &&
    failedBackdrop !== movie.backdropUrl &&
    !movie.backdropUrl.endsWith('/null');

  const handleWatchlist = async () => {
    try {
      const added = await toggleWatchlist(movie);
      pushToast(
        added ? 'Added to Watchlist' : 'Removed from Watchlist',
        `${movie.title}${movie.year ? ` (${movie.year})` : ''} · ${
          isPersistedToServer ? 'Saved to account' : 'Sign in to save across devices'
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
    <section
      className="cv-film-grain relative flex min-h-[76vh] w-full items-end overflow-hidden md:min-h-[86vh]"
      style={{ backgroundColor: '#10100F' }}
      aria-label={`Featured film: ${movie.title}`}
    >
      {/* Widescreen cinematic backdrop (never falls back to another movie's artwork) */}
      {hasValidBackdrop ? (
        <img
          key={movie.backdropUrl}
          src={movie.backdropUrl}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedBackdrop(movie.backdropUrl)}
          className="absolute inset-0 h-full w-full object-cover object-center sm:object-[62%_center]"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 75% 32%, rgba(201,164,92,0.22) 0%, rgba(27,26,24,1) 48%, rgba(16,16,15,1) 100%)',
          }}
        />
      )}

      {/* Directional dark gradient scrims for crisp ivory legibility in both themes */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(16,16,15,0.95) 0%, rgba(16,16,15,0.78) 38%, rgba(16,16,15,0.34) 68%, rgba(16,16,15,0.18) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,15,0.62) 0%, rgba(16,16,15,0.08) 35%, rgba(16,16,15,0.58) 78%, rgba(16,16,15,0.96) 100%)',
        }}
      />

      {/* Content */}
      <div className="cv-container relative z-10 pb-12 pt-28 sm:pb-16 md:pb-20 md:pt-40">
        <div className="max-w-2xl">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A45C]/40 bg-[#10100F]/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C] backdrop-blur-md">
              <Sparkles size={12} aria-hidden="true" />
              Featured Cinema
            </span>
          </div>

          <h1
            className="font-display font-medium leading-[1.04] tracking-tight text-[#F5F1E8]"
            style={{ fontSize: 'clamp(2.35rem, 6vw, 5.1rem)' }}
          >
            {movie.title}
          </h1>

          {movie.tagline && (
            <p className="mt-3 font-display text-base italic text-[#C9A45C] sm:text-lg md:text-xl">
              “{movie.tagline}”
            </p>
          )}

          {/* Metadata row */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#CBC5B8]">
            <RatingBadge rating={movie.rating} variant="overlay" size="md" />
            {movie.year > 0 && (
              <span className="tabular-nums font-medium text-[#F5F1E8]">{movie.year}</span>
            )}
            {movie.runtime > 0 && (
              <>
                <span aria-hidden="true" className="text-[#77736B]">•</span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock size={14} className="text-[#C9A45C]" aria-hidden="true" />
                  {formatRuntime(movie.runtime)}
                </span>
              </>
            )}
            {movie.genres.length > 0 && (
              <>
                <span aria-hidden="true" className="text-[#77736B]">•</span>
                <span>{movie.genres.slice(0, 3).join(' · ')}</span>
              </>
            )}
          </div>

          <p className="mt-5 line-clamp-3 max-w-xl text-sm leading-relaxed text-[#E3DDD1] md:text-base">
            {movie.overview}
          </p>

          {movie.director && (
            <p className="mt-3 text-xs uppercase tracking-[0.14em] text-[#989286]">
              Directed by <span className="text-[#F5F1E8]">{movie.director}</span>
            </p>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link to={`/movie/${movie.id}`}>
              <GoldButton size="lg">
                <Play size={15} fill="currentColor" aria-hidden="true" />
                Explore Movie
              </GoldButton>
            </Link>
            <OutlineButton variant="hero" size="lg" onClick={handleWatchlist}>
              {saved ? <Check size={16} /> : <Bookmark size={16} />}
              {saved ? 'In Watchlist' : 'Add to Watchlist'}
            </OutlineButton>
          </div>
        </div>
      </div>
    </section>
  );
}
