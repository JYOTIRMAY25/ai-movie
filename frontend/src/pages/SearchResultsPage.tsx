import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import type { Movie } from '../types/movie';
import { searchCatalog } from '../services/api';
import { SearchBar } from '../components/SearchBar';
import { MovieCard } from '../components/MovieCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { GoldButton } from '../components/GoldButton';

const QUICK_TERMS = ['Christopher Nolan', 'Science Fiction', 'Denis Villeneuve', 'Memory', 'Revenge', 'Space'];

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [inputValue, setInputValue] = useState(initialQuery);
  const [results, setResults] = useState<Movie[]>([]);
  const [source, setSource] = useState<'live-api' | 'local-fixture'>('local-fixture');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    setInputValue(q);
    if (!q.trim()) {
      setResults([]);
      return;
    }

    let active = true;
    setLoading(true);
    searchCatalog(q).then((res) => {
      if (!active) return;
      setResults(res.results);
      setSource(res.source);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [searchParams]);

  const handleSubmit = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) {
      setSearchParams({});
      return;
    }
    setSearchParams({ q: trimmed });
  };

  const activeQuery = searchParams.get('q') ?? '';

  return (
    <div className="cv-container min-h-[75vh] pb-16 pt-28 md:pt-32">
      <div className="mx-auto max-w-3xl text-center">
        <p className="cv-eyebrow mb-2">Archive Search</p>
        <h1 className="font-display text-3xl font-medium tracking-tight md:text-5xl" style={{ color: 'var(--text)' }}>
          {activeQuery ? `Results for “${activeQuery}”` : 'Search Cinema'}
        </h1>
        <p className="mt-3 text-sm md:text-base" style={{ color: 'var(--text-muted)' }}>
          Search across titles, directors, cast members, genres, and narrative keywords.
        </p>

        <div className="mt-7">
          <SearchBar
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handleSubmit}
            placeholder="Search Interstellar, Nolan, Blade Runner..."
            large
            submitLabel="Search"
            autoFocus={!activeQuery}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Try:
          </span>
          {QUICK_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => handleSubmit(term)}
              className="rounded-full border px-3 py-1 text-xs transition-colors cursor-pointer hover:border-[var(--accent)]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text-secondary)',
              }}
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : !activeQuery ? (
          <div
            className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border px-6 py-16 text-center"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <Search size={30} style={{ color: 'var(--accent)' }} className="mb-4" />
            <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
              Looking for a specific mood instead?
            </h2>
            <p className="mt-2 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
              Use natural-language prompts in AI Discovery to uncover films by atmosphere, emotion,
              or story structure.
            </p>
            <Link to="/discover" className="mt-6">
              <GoldButton>
                <Sparkles size={15} />
                Open AI Discovery
              </GoldButton>
            </Link>
          </div>
        ) : results.length === 0 ? (
          <div
            className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border px-6 py-16 text-center"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <Search size={30} style={{ color: 'var(--accent)' }} className="mb-4" />
            <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
              No films found for “{activeQuery}”
            </h2>
            <p className="mt-2 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
              Try checking the spelling, searching a director’s last name, or using AI Discovery for
              semantic themes.
            </p>
            <Link to="/discover" className="mt-6">
              <GoldButton>
                <Sparkles size={15} />
                Try AI Discovery
              </GoldButton>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
                Found <span className="font-semibold tabular-nums" style={{ color: 'var(--text)' }}>{results.length}</span>{' '}
                {results.length === 1 ? 'result' : 'results'}
              </p>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {source === 'live-api' ? 'Live TMDB search' : 'Curated archive search'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5 xl:grid-cols-6">
              {results.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
