import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, Check, Loader2, LogOut, Moon, Settings, ShieldAlert, Star, Sun, User } from 'lucide-react';
import type { ApiHealth, Movie, MovieRatingRecord, VisualTasteProfile } from '../types/movie';
import {
  ALL_INDUSTRIES,
  ALL_LANGUAGES,
  fetchMyRatingsApi,
  fetchPreferencesApi,
  fetchTasteProfileApi,
  updatePreferencesApi,
} from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import { useToast } from '../context/ToastContext';
import { GoldButton } from '../components/GoldButton';
import { OutlineButton } from '../components/OutlineButton';

interface ProfilePageProps {
  movies: Movie[];
  apiHealth?: ApiHealth;
}

const PREF_GENRES = [
  'Drama',
  'Science Fiction',
  'Thriller',
  'Mystery',
  'Action',
  'Romance',
  'Comedy',
  'Crime',
  'Adventure',
  'Fantasy',
  'Animation',
  'Horror',
];

export function ProfilePage({ apiHealth }: ProfilePageProps) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, loading: authLoading, logout, refreshUser } = useAuth();
  const { entries } = useWatchlist();
  const { pushToast } = useToast();

  const [prefLanguages, setPrefLanguages] = useState<string[]>([]);
  const [prefGenres, setPrefGenres] = useState<string[]>([]);
  const [prefIndustries, setPrefIndustries] = useState<string[]>([]);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [myRatings, setMyRatings] = useState<MovieRatingRecord[]>([]);
  const [taste, setTaste] = useState<VisualTasteProfile | null>(null);
  const [ratingsLoading, setRatingsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setMyRatings([]);
      setTaste(null);
      return;
    }
    setRatingsLoading(true);
    Promise.all([fetchPreferencesApi(), fetchMyRatingsApi(), fetchTasteProfileApi()])
      .then(([prefs, ratings, tasteData]) => {
        setPrefLanguages(prefs.preferred_languages ?? []);
        setPrefGenres(prefs.preferred_genres ?? []);
        setPrefIndustries(prefs.preferred_industries ?? []);
        setMyRatings(ratings ?? []);
        setTaste(tasteData ?? null);
      })
      .catch(() => {
        // leave current state
      })
      .finally(() => setRatingsLoading(false));
  }, [isAuthenticated]);

  const toggleItem = (list: string[], setList: (next: string[]) => void, val: string) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleSavePreferences = async () => {
    if (!isAuthenticated) {
      pushToast('Sign in required', 'Sign in to save preferences to your account.', 'info');
      return;
    }
    setSavingPrefs(true);
    try {
      await updatePreferencesApi({
        preferred_languages: prefLanguages,
        preferred_genres: prefGenres,
        preferred_industries: prefIndustries,
      });
      await refreshUser();
      const nextTaste = await fetchTasteProfileApi();
      setTaste(nextTaste);
      pushToast('Preferences saved', 'AI Discovery will now personalize using your selections.', 'success');
    } catch (err) {
      pushToast('Save failed', err instanceof Error ? err.message : 'Unable to save preferences.', 'error');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    pushToast('Signed out', 'Your session token has been revoked.', 'info');
    navigate('/');
  };

  if (authLoading) {
    return (
      <div className="cv-container flex min-h-[65vh] items-center justify-center pt-28">
        <Loader2 size={28} className="animate-spin" style={{ color: 'var(--accent)' }} />
      </div>
    );
  }

  return (
    <div className="cv-container min-h-[75vh] pb-16 pt-28 md:pt-32">
      <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="cv-eyebrow mb-2">Personal Space</p>
          <h1 className="font-display text-3xl font-medium tracking-tight md:text-5xl" style={{ color: 'var(--text)' }}>
            Profile & Preferences
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          {isAuthenticated ? (
            <OutlineButton variant="danger" size="sm" onClick={handleLogout}>
              <LogOut size={14} />
              Sign Out
            </OutlineButton>
          ) : (
            <>
              <Link to="/login">
                <GoldButton size="sm">Sign In</GoldButton>
              </Link>
              <Link to="/register">
                <OutlineButton variant="gold" size="sm">
                  Create Account
                </OutlineButton>
              </Link>
            </>
          )}
        </div>
      </div>

      {!isAuthenticated && (
        <div
          className="mb-8 flex items-start gap-3 rounded-xl border px-5 py-4"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent-border)' }}
        >
          <ShieldAlert size={18} className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <p className="text-xs leading-relaxed md:text-sm" style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text)' }}>Guest Session:</strong> Sign in or create an
            account to permanently save your watchlist, 1–10 ratings, written reviews, and
            personalized AI Discovery preferences.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Identity & System Status */}
        <aside className="space-y-6">
          <div
            className="rounded-2xl border p-6 text-center"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div
              className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border text-2xl font-display font-semibold uppercase"
              style={{
                backgroundColor: isAuthenticated ? 'var(--accent)' : 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: isAuthenticated ? 'var(--accent-contrast)' : 'var(--accent)',
              }}
            >
              {isAuthenticated && user ? (
                user.name
                  .split(/\s+/)
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
              ) : (
                <User size={34} strokeWidth={1.5} />
              )}
            </div>
            <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
              {isAuthenticated && user ? user.name : 'Guest Cinephile'}
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              {isAuthenticated && user ? user.email : 'Unauthenticated Preview Session'}
            </p>
            {isAuthenticated && user?.created_at && (
              <p className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Member since {new Date(user.created_at).toLocaleDateString()}
              </p>
            )}

            <div className="cv-hairline my-6" />

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border-subtle)' }}>
                <p className="text-xl font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
                  {entries.length}
                </p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-muted)' }}>
                  Watchlist
                </p>
              </div>
              <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border-subtle)' }}>
                <p className="text-xl font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
                  {isAuthenticated ? myRatings.length : 0}
                </p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-muted)' }}>
                  Ratings
                </p>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl border p-6"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
              System Status
            </h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-muted)' }}>TMDB Catalog</dt>
                <dd style={{ color: apiHealth?.tmdbEnabled ? 'var(--success)' : 'var(--accent)' }}>
                  {apiHealth?.tmdbEnabled ? 'Live Connected' : 'Fixture Fallback'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-muted)' }}>Database</dt>
                <dd style={{ color: apiHealth?.databaseConnected ? 'var(--success)' : 'var(--danger)' }}>
                  {apiHealth?.databaseConnected ? 'Connected' : 'Not Connected'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-muted)' }}>Authentication</dt>
                <dd style={{ color: apiHealth?.authEnabled ? 'var(--success)' : 'var(--text-muted)' }}>
                  {apiHealth?.authEnabled ? 'Argon2 + JWT Live' : 'Requires Database'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-muted)' }}>Theme Storage</dt>
                <dd style={{ color: 'var(--success)' }}>Persisted Locally</dd>
              </div>
            </dl>
          </div>
        </aside>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Phase 5 Visual Taste Profile */}
          {isAuthenticated && taste && (
            <section
              className="rounded-2xl border p-6 md:p-8"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--accent-border)' }}
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="cv-eyebrow mb-2">Cinema Analytics</p>
                  <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
                    Your Visual Taste Profile
                  </h2>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    Computed live from your PostgreSQL preferences, ratings, and watchlist history.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border px-4 py-2 text-center" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border-subtle)' }}>
                    <p className="text-xl font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
                      {taste.averageRating !== null ? taste.averageRating.toFixed(1) : '—'}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-muted)' }}>
                      Avg Rating
                    </p>
                  </div>
                  <div className="rounded-xl border px-4 py-2 text-center" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border-subtle)' }}>
                    <p className="text-xl font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
                      {taste.ratedCount}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-muted)' }}>
                      Rated
                    </p>
                  </div>
                </div>
              </div>

              {taste.isColdStart ? (
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Select favourite genres/languages below, bookmark films, or add ratings to generate
                  your visual taste breakdown.
                </p>
              ) : (
                <div className="grid gap-6 md:grid-cols-3">
                  {[
                    { title: 'Favourite Genres', items: taste.favouriteGenres },
                    { title: 'Favourite Languages', items: taste.favouriteLanguages },
                    { title: 'Cinema Industries', items: taste.favouriteIndustries },
                  ].map((group) => (
                    <div key={group.title}>
                      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                        {group.title}
                      </p>
                      {group.items.length === 0 ? (
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No signal yet</p>
                      ) : (
                        <div className="space-y-2.5">
                          {group.items.slice(0, 5).map((item) => (
                            <div key={item.key} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span style={{ color: 'var(--text)' }}>{item.label}</span>
                                <span className="tabular-nums" style={{ color: 'var(--accent)' }}>
                                  {item.share}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--border)' }}>
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{ width: `${Math.min(100, item.score)}%`, backgroundColor: 'var(--accent)' }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Taste Preferences connected to AI Discovery */}
          <section
            className="rounded-2xl border p-6 md:p-8"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="cv-eyebrow mb-2">Personalization Engine</p>
                <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
                  Cinema Preferences
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                  Saved preferences automatically guide AI Discovery when you leave filters open.
                </p>
              </div>
              {isAuthenticated && (
                <GoldButton size="sm" onClick={handleSavePreferences} disabled={savingPrefs}>
                  {savingPrefs ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Check size={14} />
                  )}
                  Save Preferences
                </GoldButton>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                  Preferred Cinema Industries
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_INDUSTRIES.filter((i) => i !== 'All').map((ind) => {
                    const active = prefIndustries.includes(ind);
                    return (
                      <button
                        key={ind}
                        type="button"
                        onClick={() => toggleItem(prefIndustries, setPrefIndustries, ind)}
                        className="rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-all"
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

              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                  Preferred Languages
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_LANGUAGES.filter((l) => l.code !== 'All').map((l) => {
                    const active = prefLanguages.includes(l.code);
                    return (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => toggleItem(prefLanguages, setPrefLanguages, l.code)}
                        className="rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-all"
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--accent-soft)',
                                borderColor: 'var(--accent)',
                                color: 'var(--accent)',
                              }
                            : {
                                backgroundColor: 'var(--bg)',
                                borderColor: 'var(--border)',
                                color: 'var(--text-secondary)',
                              }
                        }
                      >
                        {l.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                  Preferred Genres
                </p>
                <div className="flex flex-wrap gap-2">
                  {PREF_GENRES.map((genre) => {
                    const active = prefGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => toggleItem(prefGenres, setPrefGenres, genre)}
                        className="rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-all"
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
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* My Ratings & Reviews */}
          <section
            className="rounded-2xl border p-6 md:p-8"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="cv-eyebrow mb-1">Critical Notes</p>
                <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
                  My Ratings & Reviews
                </h2>
              </div>
              <Link to="/watchlist" className="text-xs font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                Open Watchlist
              </Link>
            </div>

            {ratingsLoading ? (
              <div className="py-6 text-sm" style={{ color: 'var(--text-muted)' }}>
                Loading your ratings…
              </div>
            ) : myRatings.length === 0 ? (
              <div className="flex flex-col items-start gap-2 rounded-xl border p-5" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--text)' }}>
                  <Bookmark size={16} style={{ color: 'var(--accent)' }} />
                  {isAuthenticated ? 'No ratings or reviews yet' : 'Sign in to view saved ratings'}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Open any movie details page to rate films from 1 to 10 and write personal reviews.
                </p>
              </div>
            ) : (
              <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {myRatings.map((item) => (
                  <li key={item.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <Link
                        to={`/movie/${item.movie_id}`}
                        className="font-display text-lg hover:opacity-80"
                        style={{ color: 'var(--text)' }}
                      >
                        {item.movie_title}
                      </Link>
                      {item.review_text && (
                        <p className="mt-1 max-w-xl text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          “{item.review_text}”
                        </p>
                      )}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums" style={{ borderColor: 'var(--accent-border)', color: 'var(--accent)' }}>
                      <Star size={12} fill="currentColor" />
                      {item.rating}/10
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Appearance */}
          <section
            className="rounded-2xl border p-6 md:p-8"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="mb-5 flex items-center gap-2">
              <Settings size={17} style={{ color: 'var(--accent)' }} />
              <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
                Appearance
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                  Color Theme
                </p>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Persists automatically across browser visits.
                </p>
              </div>
              <div className="inline-flex rounded-full border p-1" style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors"
                  style={
                    theme === 'dark'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  <Moon size={13} />
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors"
                  style={
                    theme === 'light'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  <Sun size={13} />
                  Light
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
