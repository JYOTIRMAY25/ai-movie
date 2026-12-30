import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Movie } from '../types/movie';
import { MovieCard } from './MovieCard';

export interface CarouselTab {
  key: string;
  label: string;
  movies: Movie[];
  viewAllTo?: string;
}

interface MovieCarouselProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  movies: Movie[];
  viewAllTo?: string;
  viewAllLabel?: string;
  tabs?: CarouselTab[];
}

export function MovieCarousel({
  title,
  eyebrow,
  subtitle,
  movies,
  viewAllTo,
  viewAllLabel = 'View All',
  tabs,
}: MovieCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<string>(tabs?.[0]?.key ?? 'all');

  const currentTab = tabs?.find((t) => t.key === activeTab);
  const displayMovies = currentTab ? currentTab.movies : movies;
  const activeViewAll = currentTab?.viewAllTo ?? viewAllTo;

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.78);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    scrollerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  if (movies.length === 0 && (!tabs || tabs.every((t) => t.movies.length === 0))) {
    return null;
  }

  return (
    <section className="cv-container" aria-label={title}>
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          {eyebrow && <p className="cv-eyebrow mb-2">{eyebrow}</p>}
          <h2 className="font-display text-2xl font-medium tracking-tight md:text-3xl" style={{ color: 'var(--text)' }}>
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1.5 max-w-2xl text-sm" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {activeViewAll && (
            <Link
              to={activeViewAll}
              className="text-xs font-medium uppercase tracking-[0.14em] transition-colors hover:opacity-80 whitespace-nowrap"
              style={{ color: 'var(--accent)' }}
            >
              {viewAllLabel}
            </Link>
          )}
          <div className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label={`Scroll ${title} left`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label={`Scroll ${title} right`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {tabs && tabs.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent)',
                        borderColor: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                      }
                    : {
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {displayMovies.length === 0 ? (
        <div
          className="rounded-xl border px-6 py-10 text-center text-sm"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--text-muted)',
          }}
        >
          No movies loaded for this language selection right now.
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="cv-no-scrollbar -mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-3 md:gap-5"
        >
          {displayMovies.map((movie) => (
            <div
              key={movie.id}
              className="w-[46%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18.2%] xl:w-[15.4%]"
            >
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
