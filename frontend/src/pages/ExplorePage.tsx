import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Film, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { Movie } from '../types/movie';
import {
  ALL_INDUSTRIES,
  ALL_LANGUAGES,
  YEAR_OPTIONS,
  fetchExploreMovies,
  getAllGenres,
} from '../services/api';
import { MovieCard } from '../components/MovieCard';
import { SearchBar } from '../components/SearchBar';
import { GenreCard } from '../components/GenreCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { OutlineButton } from '../components/OutlineButton';

interface ExplorePageProps {
  movies: Movie[];
  loading: boolean;
  source: 'live-api' | 'local-fixture';
}

const ALL_TMDB_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Family',
  'Fantasy',
  'History',
  'Horror',
  'Music',
  'Mystery',
  'Romance',
  'Science Fiction',
  'Thriller',
  'War',
  'Western',
];

const COLLECTION_TITLES: Record<string, string> = {
  'indian-classics': 'Indian Classics',
  'underrated-hindi': 'Underrated Hindi Cinema',
  'bollywood-new': 'New Hindi Releases',
  'hidden-gems': 'Hidden Gems',
};

export function ExplorePage({ movies: seedMovies }: ExplorePageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [industry, setIndustry] = useState(searchParams.get('industry') ?? 'All');
  const [language, setLanguage] = useState(searchParams.get('language') ?? 'All');
  const [genre, setGenre] = useState(searchParams.get('genre') ?? 'All');
  const [year, setYear] = useState(searchParams.get('year') ?? 'All');
  const [minRating, setMinRating] = useState(Number(searchParams.get('minRating') ?? 0));
  const [sortBy, setSortBy] = useState(searchParams.get('sort') ?? 'popularity-desc');
  const [collection, setCollection] = useState(searchParams.get('collection') ?? '');
  const [page, setPage] = useState(Number(searchParams.get('page') ?? 1));

  const [results, setResults] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [dataSource, setDataSource] = useState<'live-api' | 'local-fixture'>('live-api');
  const [loading, setLoading] = useState(true);

  const genreCounts = useMemo(() => {
    const base = getAllGenres(seedMovies);
    const list = Array.from(new Set([...ALL_TMDB_GENRES, ...base]));
    return list.map((g) => ({
      genre: g,
      count: seedMovies.filter((m) => m.genres.includes(g)).length,
    }));
  }, [seedMovies]);

  // Sync URL params when navigating from links (e.g. View All)
  useEffect(() => {
    setIndustry(searchParams.get('industry') ?? 'All');
    setLanguage(searchParams.get('language') ?? 'All');
    setGenre(searchParams.get('genre') ?? 'All');
    setYear(searchParams.get('year') ?? 'All');
    setMinRating(Number(searchParams.get('minRating') ?? 0));
    setSortBy(searchParams.get('sort') ?? 'popularity-desc');
    setCollection(searchParams.get('collection') ?? '');
    setQuery(searchParams.get('q') ?? '');
    setPage(Number(searchParams.get('page') ?? 1));
  }, [searchParams]);

  useEffect(() => {
    if (location.hash === '#genres') {
      document.getElementById('genres')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  useEffect(() => {
    let active = true;
    fetchExploreMovies({
      industry,
      language,
      genre,
      year,
      minRating,
      sort: sortBy,
      collection,
      q: query,
      page,
    }).then((res) => {
      if (!active) return;
      setResults(res.movies);
      setTotalPages(res.totalPages);
      setTotalResults(res.totalResults);
      setDataSource(res.source);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [industry, language, genre, year, minRating, sortBy, collection, query, page]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === '0') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') next.delete('page');
    if (key === 'language' && value !== 'All') next.delete('industry');
    if (key === 'industry' && value !== 'All') next.delete('language');
    if (key !== 'collection' && (key === 'industry' || key === 'language')) next.delete('collection');
    setLoading(true);
    setSearchParams(next, { replace: true });
  };

  const handleReset = () => {
    setLoading(true);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    industry !== 'All' ||
    language !== 'All' ||
    genre !== 'All' ||
    year !== 'All' ||
    minRating > 0 ||
    Boolean(collection) ||
    Boolean(query);

  const headingTitle = collection
    ? COLLECTION_TITLES[collection] ?? 'Curated Collection'
    : language !== 'All'
      ? `${ALL_LANGUAGES.find((l) => l.code === language)?.label ?? language.toUpperCase()} Cinema`
      : industry !== 'All'
        ? `${industry} Cinema`
        : 'Explore Movies';

  return (
    <div className="cv-container pb-16 pt-28 md:pt-32">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="cv-eyebrow mb-2">
            {dataSource === 'live-api' ? 'Live TMDB Discovery' : 'Curated Film Archive'}
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight md:text-5xl" style={{ color: 'var(--text)' }}>
            {headingTitle}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed md:text-base" style={{ color: 'var(--text-muted)' }}>
            Filter accurately by film industry, original language, genre, release year, popularity,
            and rating using live TMDB metadata.
          </p>
        </div>
        <div className="w-full md:w-96">
          <SearchBar
            value={query}
            onChange={(val) => {
              setQuery(val);
            }}
            onSubmit={(val) => updateParam('q', val.trim())}
            placeholder="Search title across TMDB..."
          />
        </div>
      </div>

      {/* Functional Filter Panel */}
      <div
        className="mb-8 rounded-2xl border p-5 md:p-6"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} style={{ color: 'var(--accent)' }} />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text)' }}>
              Global Cinema Filters
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors hover:opacity-80"
              style={{
                borderColor: 'var(--accent-border)',
                color: 'var(--accent)',
                backgroundColor: 'var(--accent-soft)',
              }}
            >
              <RotateCcw size={12} />
              Reset Filters
            </button>
          )}
        </div>

        {/* Industry Pills */}
        <div className="mb-5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
            Industry
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_INDUSTRIES.map((ind) => {
              const active = industry === ind && language === 'All';
              return (
                <button
                  key={ind}
                  type="button"
                  onClick={() => updateParam('industry', ind)}
                  className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent)',
                          borderColor: 'var(--accent)',
                          color: 'var(--accent-contrast)',
                        }
                      : {
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--border)',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  {ind}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dropdown Row: Language, Genre, Year, Sort, Min Rating */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
              Original Language
            </span>
            <select
              value={language}
              onChange={(e) => updateParam('language', e.target.value)}
              className="rounded-xl border px-3 py-2.5 text-xs outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              {ALL_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
              Genre
            </span>
            <select
              value={genre}
              onChange={(e) => updateParam('genre', e.target.value)}
              className="rounded-xl border px-3 py-2.5 text-xs outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <option value="All">All Genres</option>
              {ALL_TMDB_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
              Release Year / Era
            </span>
            <select
              value={year}
              onChange={(e) => updateParam('year', e.target.value)}
              className="rounded-xl border px-3 py-2.5 text-xs outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              {YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>
                  {y === 'All' ? 'Any Year' : y}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
              Sort By
            </span>
            <select
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="rounded-xl border px-3 py-2.5 text-xs outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <option value="popularity-desc">Most Popular</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="release-desc">Newest Release Date</option>
              <option value="release-asc">Oldest Release Date</option>
              <option value="votes-desc">Most Voted</option>
              <option value="title-asc">Title A–Z</option>
            </select>
          </label>

          <div className="flex flex-col justify-between gap-1.5 text-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="explore-min-rating" className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
                Min Rating
              </label>
              <span className="font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
                {minRating > 0 ? `${minRating.toFixed(1)}+` : 'Any'}
              </span>
            </div>
            <input
              id="explore-min-rating"
              type="range"
              min={0}
              max={8.5}
              step={0.5}
              value={minRating}
              onChange={(e) => updateParam('minRating', e.target.value)}
              className="my-2 w-full accent-[var(--accent)] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Count & Page */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
          Showing <span className="font-semibold tabular-nums" style={{ color: 'var(--text)' }}>{results.length}</span>{' '}
          of <span className="font-semibold tabular-nums" style={{ color: 'var(--text)' }}>{totalResults.toLocaleString()}</span>{' '}
          films
        </p>
        {totalPages > 1 && (
          <p className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            Page {page} of {totalPages}
          </p>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl border px-6 py-20 text-center"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <Film size={32} style={{ color: 'var(--accent)' }} className="mb-4" />
          <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
            No films match those filters
          </h2>
          <p className="mt-2 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
            Try lowering the minimum rating, switching the release era, or resetting your language
            filter.
          </p>
          <div className="mt-6">
            <OutlineButton variant="gold" onClick={handleReset}>
              Reset All Filters
            </OutlineButton>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5 xl:grid-cols-6">
            {results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-3">
              <OutlineButton
                size="sm"
                disabled={page <= 1}
                onClick={() => {
                  updateParam('page', String(Math.max(1, page - 1)));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <ChevronLeft size={14} />
                Previous
              </OutlineButton>
              <span className="px-3 text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {page} / {totalPages}
              </span>
              <OutlineButton
                size="sm"
                disabled={page >= totalPages}
                onClick={() => {
                  updateParam('page', String(Math.min(totalPages, page + 1)));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Next
                <ChevronRight size={14} />
              </OutlineButton>
            </div>
          )}
        </>
      )}

      {/* Genres Directory */}
      <section id="genres" className="mt-20 scroll-mt-28">
        <div className="cv-hairline mb-14" />
        <p className="cv-eyebrow mb-2">Browse by Category</p>
        <h2 className="mb-6 font-display text-2xl font-medium md:text-3xl" style={{ color: 'var(--text)' }}>
          All Genres
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {genreCounts.slice(0, 12).map(({ genre: g, count }) => (
            <GenreCard key={g} genre={g} count={count} />
          ))}
        </div>
      </section>
    </div>
  );
}
