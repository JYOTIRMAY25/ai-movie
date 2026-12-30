import { useEffect, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Info, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DiscoverResponse, Movie } from '../types/movie';
import { ALL_LANGUAGES, ALL_MOODS, discoverMovies } from '../services/api';
import { SearchBar } from '../components/SearchBar';
import { RatingBadge } from '../components/RatingBadge';
import { SkeletonCard } from '../components/SkeletonCard';
import { PosterImage } from '../components/PosterImage';
import { useWatchlist } from '../context/WatchlistContext';
import { useToast } from '../context/ToastContext';

interface DiscoverPageProps {
  movies: Movie[];
}

const EXAMPLE_PROMPTS = [
  'Emotional Bollywood movies',
  'Mind-bending sci-fi movies after 2010',
  'Best Hindi thrillers from the 2020s',
  'Malayalam mystery movies',
  'Nostalgic Tamil romantic movies',
  'Telugu action movies',
  'Dark Korean psychological thrillers',
  'Movies similar to 3 Idiots',
];

export function DiscoverPage(_props: DiscoverPageProps) {
  const [query, setQuery] = useState('Emotional Bollywood movies');
  const [selectedMood, setSelectedMood] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [response, setResponse] = useState<DiscoverResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const { isInWatchlist, toggleWatchlist, isPersistedToServer } = useWatchlist();
  const { pushToast } = useToast();

  const runDiscovery = async (
    nextQuery = query,
    nextMood = selectedMood,
    nextLanguage = selectedLanguage
  ) => {
    setLoading(true);
    try {
      const res = await discoverMovies({
        query: nextQuery,
        mood: nextMood,
        language: nextLanguage,
        topN: 9,
      });
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runDiscovery(query, 'All', 'All');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePromptClick = (prompt: string) => {
    setQuery(prompt);
    setSelectedLanguage('All');
    setSelectedMood('All');
    runDiscovery(prompt, 'All', 'All');
  };

  return (
    <div className="pb-16">
      {/* Editorial Hero Header */}
      <section className="cv-film-grain relative overflow-hidden pt-28 md:pt-32">
        <img
          src="/assets/hero-discovery.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,16,15,0.82) 0%, rgba(16,16,15,0.88) 65%, var(--bg) 100%)',
          }}
        />

        <div className="cv-container relative z-10 pb-12 pt-8 md:pb-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/40 bg-[#10100F]/60 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C] backdrop-blur-md">
              <Sparkles size={13} />
              Multilingual AI Discovery
            </p>
            <h1
              className="font-display font-medium leading-[1.08] text-[#F5F1E8]"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)' }}
            >
              Ask across Bollywood, regional & world cinema.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#CBC5B8] md:text-base">
              Search by emotion, genre, language, or reference film—powered by live TMDB metadata
              and real TF-IDF cosine ranking.
            </p>

            <div className="mt-8">
              <SearchBar
                value={query}
                onChange={setQuery}
                onSubmit={(val) => runDiscovery(val, selectedMood, selectedLanguage)}
                placeholder="e.g., Malayalam mystery movies or Movies similar to 3 Idiots"
                large
                submitLabel="Discover"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {EXAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handlePromptClick(prompt)}
                  className="rounded-full border border-[#F5F1E8]/20 bg-[#10100F]/55 px-3.5 py-1.5 text-left text-xs text-[#E3DDD1] backdrop-blur-sm transition-colors hover:border-[#C9A45C] hover:text-[#C9A45C] cursor-pointer"
                >
                  “{prompt}”
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="cv-container mt-4">
        {/* Source & Detected Signals */}
        {response && (
          <div
            className="mb-7 flex flex-col gap-3 rounded-xl border px-5 py-4"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor:
                response.source === 'live-api' ? 'var(--accent-border)' : 'var(--border)',
            }}
          >
            <div className="flex items-start gap-3">
              <Info
                size={18}
                className="mt-0.5 shrink-0"
                style={{
                  color: response.source === 'live-api' ? 'var(--success)' : 'var(--accent)',
                }}
              />
              <p className="text-xs leading-relaxed md:text-sm" style={{ color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text)' }}>
                  {response.source === 'live-api'
                    ? response.personalized
                      ? 'Personalized TMDB + TF-IDF Engine:'
                      : 'Live TMDB + TF-IDF Engine:'
                    : 'Curated Archive Mode:'}
                </strong>{' '}
                {response.message}
              </p>
            </div>
            {response.detectedSignals && response.detectedSignals.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pl-7">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
                  Understood:
                </span>
                {response.detectedSignals.map((sig) => (
                  <span
                    key={sig}
                    className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                      borderColor: 'var(--accent-border)',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                  >
                    {sig}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Mood & Language Filter Controls */}
        <div
          className="mb-9 rounded-2xl border p-5 md:p-6"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal size={15} style={{ color: 'var(--accent)' }} />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text)' }}>
              Override Filters
            </span>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                Mood Filter
              </p>
              <div className="flex flex-wrap gap-2">
                {['All', ...ALL_MOODS].map((mood) => {
                  const active = selectedMood === mood;
                  return (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => {
                        setSelectedMood(mood);
                        runDiscovery(query, mood, selectedLanguage);
                      }}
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
                      {mood}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="discover-lang"
                className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Force Language (optional)
              </label>
              <select
                id="discover-lang"
                value={selectedLanguage}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedLanguage(val);
                  runDiscovery(query, selectedMood, val);
                }}
                className="w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              >
                {ALL_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.code === 'All' ? 'Auto-detect from prompt' : l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="cv-eyebrow mb-1">Ranked Matches</p>
            <h2 className="font-display text-2xl font-medium md:text-3xl" style={{ color: 'var(--text)' }}>
              {response ? `${response.results.length} Curated Matches` : 'Discovery Results'}
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="cv-surface rounded-2xl p-4">
                <div className="grid grid-cols-[100px_1fr] gap-4">
                  <SkeletonCard />
                  <div className="space-y-3 py-2">
                    <div className="cv-skeleton h-5 w-3/4 rounded" />
                    <div className="cv-skeleton h-3 w-1/2 rounded" />
                    <div className="cv-skeleton h-16 w-full rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : response && response.results.length === 0 ? (
          <div
            className="rounded-2xl border px-6 py-16 text-center"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <Sparkles size={28} className="mx-auto mb-3" style={{ color: 'var(--accent)' }} />
            <h3 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
              No exact matches for that combination
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
              Try resetting Mood/Language filters or choosing one of the example prompts above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {response?.results.map((movie) => {
              const saved = isInWatchlist(movie.id);
              return (
                <article
                  key={movie.id}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-gold)]"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <div className="flex gap-4">
                    <Link
                      to={`/movie/${movie.id}`}
                      className="h-[156px] w-[104px] shrink-0 overflow-hidden rounded-lg border"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                    >
                      <PosterImage
                        src={movie.posterUrl}
                        alt={`${movie.title} poster`}
                        title={movie.title}
                        compact
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-contrast)',
                          }}
                        >
                          {Math.round(movie.matchPercentage)}% match
                        </span>
                        <RatingBadge rating={movie.rating} size="sm" />
                      </div>

                      <Link
                        to={`/movie/${movie.id}`}
                        className="line-clamp-2 font-display text-lg font-medium leading-snug hover:opacity-80"
                        style={{ color: 'var(--text)' }}
                      >
                        {movie.title}
                      </Link>
                      <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {movie.year > 0 ? movie.year : 'TBA'}
                        {movie.languageLabel && (
                          <>
                            {' · '}
                            <span style={{ color: 'var(--accent)' }} className="font-medium">
                              {movie.languageLabel}
                            </span>
                          </>
                        )}
                        {' · '}
                        {movie.genres.slice(0, 2).join(', ')}
                      </p>

                      <p
                        className="mt-2.5 line-clamp-3 text-xs leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {movie.overview}
                      </p>
                    </div>
                  </div>

                  <div
                    className="rounded-xl border px-3.5 py-3"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <p
                      className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em]"
                      style={{ color: 'var(--accent)' }}
                    >
                      Why this matches
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {movie.explanation}
                    </p>
                    {movie.commonTerms.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {movie.commonTerms.map((term) => (
                          <span
                            key={term}
                            className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent)',
                            }}
                          >
                            #{term}
                          </span>
                        ))}
                      </div>
                    )}
                    {movie.scoreBreakdown && (
                      <div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-1.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                        {[
                          ['TF-IDF', movie.scoreBreakdown.tfidf],
                          ['Genre', movie.scoreBreakdown.genre],
                          ['Lang', movie.scoreBreakdown.language],
                          ['Industry', movie.scoreBreakdown.industry],
                          ['Quality', movie.scoreBreakdown.quality],
                          ['Mood', movie.scoreBreakdown.mood],
                        ].map(([label, val]) => (
                          <div key={String(label)} className="space-y-0.5">
                            <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
                              <span>{label}</span>
                              <span className="tabular-nums">{val}%</span>
                            </div>
                            <div className="h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--border)' }}>
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${Math.min(100, Number(val))}%`, backgroundColor: 'var(--accent)' }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Link
                      to={`/movie/${movie.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.14em] hover:opacity-80"
                      style={{ color: 'var(--accent)' }}
                    >
                      View Film
                      <ArrowUpRight size={14} />
                    </Link>

                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const added = await toggleWatchlist(movie);
                          pushToast(
                            added ? 'Added to Watchlist' : 'Removed from Watchlist',
                            `${movie.title} · ${
                              isPersistedToServer ? 'Saved to account' : 'Session preview only'
                            }`,
                            added ? 'gold' : 'info'
                          );
                        } catch (err) {
                          pushToast('Watchlist error', err instanceof Error ? err.message : 'Failed', 'error');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                      style={
                        saved
                          ? {
                              backgroundColor: 'var(--accent-soft)',
                              borderColor: 'var(--accent)',
                              color: 'var(--accent)',
                            }
                          : {
                              backgroundColor: 'transparent',
                              borderColor: 'var(--border)',
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      {saved ? <Check size={13} /> : <Bookmark size={13} />}
                      {saved ? 'Saved' : 'Watchlist'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
