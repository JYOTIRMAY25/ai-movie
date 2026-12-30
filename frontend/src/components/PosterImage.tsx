import { useState } from 'react';
import { Film } from 'lucide-react';

interface PosterImageProps {
  src: string;
  alt: string;
  title: string;
  year?: number;
  subtitle?: string;
  loading?: 'lazy' | 'eager';
  className?: string;
  compact?: boolean;
}

function isValidPosterSrc(src: string | undefined | null): src is string {
  if (!src) return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed === 'null' || trimmed === 'undefined') return false;
  if (trimmed.endsWith('/null') || trimmed.endsWith('/undefined')) return false;
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

/**
 * Renders a verified movie poster with:
 * - State keyed to `src` (prevents stale failed state when reused across cards/routes)
 * - Smooth Obsidian shimmer placeholder while loading
 * - Graceful branded CineVerse AI typographic fallback when poster_path is missing or fails
 * - Never substitutes another movie's poster or shows browser broken-image icons
 */
export function PosterImage({
  src,
  alt,
  title,
  year,
  subtitle,
  loading = 'lazy',
  className = 'h-full w-full object-cover',
  compact = false,
}: PosterImageProps) {
  const valid = isValidPosterSrc(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const isFailed = !valid || failedSrc === src;
  const isLoaded = valid && loadedSrc === src;

  if (!isFailed) {
    return (
      <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: 'var(--surface)' }}>
        {!isLoaded && (
          <div
            className="cv-skeleton absolute inset-0"
            aria-hidden="true"
          />
        )}
        <img
          key={src}
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`${className} transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${
        compact ? 'p-2.5' : 'p-5'
      }`}
      style={{
        background:
          'radial-gradient(circle at 82% 16%, rgba(201,164,92,0.22) 0%, rgba(27,26,24,1) 54%, rgba(16,16,15,1) 100%)',
      }}
      role="img"
      aria-label={alt}
    >
      {/* Subtle gold inner editorial frame */}
      <div
        className={`pointer-events-none absolute border border-[#C9A45C]/20 ${
          compact ? 'inset-1.5 rounded-[6px]' : 'inset-2.5 rounded-[8px]'
        }`}
      />

      <div className="relative z-10 flex items-center justify-between gap-1">
        <span
          className={`inline-flex items-center gap-1 font-semibold uppercase text-[#C9A45C] ${
            compact ? 'text-[8px] tracking-[0.14em]' : 'text-[10px] tracking-[0.2em]'
          }`}
        >
          <Film size={compact ? 9 : 12} strokeWidth={1.8} aria-hidden="true" />
          CineVerse
        </span>
        {year && year > 0 && !compact && (
          <span className="text-[11px] tabular-nums text-[#CBC5B8]">{year}</span>
        )}
      </div>

      <div className="relative z-10">
        <div className={`${compact ? 'mb-1 w-4' : 'mb-2.5 w-8'} h-px bg-[#C9A45C]/65`} />
        <p
          className={`font-display leading-snug text-[#F5F1E8] ${
            compact ? 'line-clamp-3 text-[11px]' : 'line-clamp-3 text-lg'
          }`}
        >
          {title}
        </p>
        {subtitle && !compact && (
          <p className="mt-1.5 line-clamp-1 text-xs text-[#989286]">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
