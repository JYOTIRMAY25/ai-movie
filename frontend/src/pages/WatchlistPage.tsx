import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Clock, Database, Info, Trash2 } from 'lucide-react';
import type { CollectionName } from '../types/movie';
import { useWatchlist } from '../context/WatchlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatRuntime } from '../services/api';
import { GoldButton } from '../components/GoldButton';
import { OutlineButton } from '../components/OutlineButton';
import { RatingBadge } from '../components/RatingBadge';
import { SearchBar } from '../components/SearchBar';
import { Modal } from '../components/Modal';
import { PosterImage } from '../components/PosterImage';

const COLLECTION_TABS: Array<'All' | CollectionName> = ['All', 'Saved', 'Favorites', 'Tonight', 'Rewatch'];

export function WatchlistPage() {
  const { entries, isPersistedToServer, setStatus, setCollection, removeFromWatchlist, clearAll } =
    useWatchlist();
  const { isAuthenticated } = useAuth();
  const { pushToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [collectionTab, setCollectionTab] = useState<'All' | CollectionName>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unwatched' | 'watched'>('all');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'year' | 'title'>('recent');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const industries = useMemo(() => {
    const set = new Set(entries.map((e) => e.movie.industry).filter(Boolean) as string[]);
    return ['All', ...Array.from(set)];
  }, [entries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries
      .filter((entry) => {
        if (collectionTab !== 'All' && entry.collection !== collectionTab) return false;
        if (statusFilter !== 'all' && entry.status !== statusFilter) return false;
        if (industryFilter !== 'All' && entry.movie.industry !== industryFilter) return false;
        if (q) {
          const hay = `${entry.movie.title} ${entry.movie.languageLabel ?? ''} ${entry.movie.industry ?? ''} ${entry.movie.genres.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'rating':
            return b.movie.rating - a.movie.rating;
          case 'year':
            return b.movie.year - a.movie.year;
          case 'title':
            return a.movie.title.localeCompare(b.movie.title);
          case 'recent':
          default:
            return b.addedAt.localeCompare(a.addedAt);
        }
      });
  }, [entries, searchQuery, collectionTab, statusFilter, industryFilter, sortBy]);

  const watchedCount = entries.filter((e) => e.status === 'watched').length;
  const totalRuntime = entries.reduce((sum, e) => sum + (e.movie.runtime || 0), 0);

  return (
    <div className="cv-container min-h-[75vh] pb-16 pt-28 md:pt-32">
      <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="cv-eyebrow mb-2">Personal Screening Room</p>
          <h1 className="font-display text-3xl font-medium tracking-tight md:text-5xl" style={{ color: 'var(--text)' }}>
            Watchlist
          </h1>
          <p className="mt-2 max-w-xl text-sm md:text-base" style={{ color: 'var(--text-muted)' }}>
            Search, filter, and organize your saved films across collections and languages.
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border px-4 py-2.5 text-center" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
              <p className="text-lg font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
                {entries.length}
              </p>
              <p className="text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-muted)' }}>
                Saved
              </p>
            </div>
            <div className="rounded-xl border px-4 py-2.5 text-center" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
              <p className="text-lg font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
                {watchedCount}
              </p>
              <p className="text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-muted)' }}>
                Watched
              </p>
            </div>
            {totalRuntime > 0 && (
              <div className="rounded-xl border px-4 py-2.5 text-center" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
                <p className="text-lg font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
                  {formatRuntime(totalRuntime)}
                </p>
                <p className="text-[11px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-muted)' }}>
                  Runtime
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Honest Persistence Banner */}
      <div
        className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-4"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: isPersistedToServer ? 'var(--accent-border)' : 'var(--border)',
        }}
      >
        <div className="flex items-start gap-3">
          {isPersistedToServer ? (
            <Database size={18} className="mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
          ) : (
            <Info size={18} className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
          )}
          <p className="text-xs leading-relaxed md:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {isPersistedToServer ? (
              <>
                <strong style={{ color: 'var(--text)' }}>Synced to Your Account:</strong> Changes are
                stored permanently in the backend database and available across sessions.
              </>
            ) : (
              <>
                <strong style={{ color: 'var(--text)' }}>Guest Preview Mode:</strong> You are not
                signed in. Items added now stay in memory for this visit only. Sign in to persist
                your watchlist across sessions.
              </>
            )}
          </p>
        </div>
        {!isAuthenticated && (
          <Link to="/login">
            <GoldButton size="sm">Sign In</GoldButton>
          </Link>
        )}
      </div>

      {entries.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl border px-6 py-24 text-center"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <span
            className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent)',
            }}
          >
            <Bookmark size={26} strokeWidth={1.6} />
          </span>
          <h2 className="font-display text-2xl font-medium md:text-3xl" style={{ color: 'var(--text)' }}>
            Your screening list is empty
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Browse the archive, Bollywood Hub, or AI Discovery to bookmark films directly into your
            watchlist.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/explore">
              <GoldButton>Explore Movies</GoldButton>
            </Link>
            <Link to="/bollywood">
              <OutlineButton variant="gold">Bollywood Hub</OutlineButton>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Search + Controls */}
          <div
            className="mb-7 space-y-4 rounded-2xl border p-4 md:px-5"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="w-full md:w-80">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search saved movies..."
                />
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {industries.length > 2 && (
                  <select
                    value={industryFilter}
                    onChange={(e) => setIndustryFilter(e.target.value)}
                    aria-label="Filter by industry"
                    className="rounded-full border px-3.5 py-1.5 text-xs outline-none cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--border)',
                      color: 'var(--text)',
                    }}
                  >
                    {industries.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind === 'All' ? 'All Industries' : ind}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | 'unwatched' | 'watched')}
                  aria-label="Filter by watch status"
                  className="rounded-full border px-3.5 py-1.5 text-xs outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="unwatched">Unwatched</option>
                  <option value="watched">Watched</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'rating' | 'year' | 'title')}
                  aria-label="Sort watchlist"
                  className="rounded-full border px-3.5 py-1.5 text-xs outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                >
                  <option value="recent">Recently Added</option>
                  <option value="rating">Highest Rated</option>
                  <option value="year">Release Year</option>
                  <option value="title">Title A–Z</option>
                </select>

                <OutlineButton variant="danger" size="sm" onClick={() => setConfirmClearOpen(true)}>
                  Clear List
                </OutlineButton>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {COLLECTION_TABS.map((tab) => {
                const active = collectionTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setCollectionTab(tab)}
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
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div
              className="rounded-2xl border px-6 py-16 text-center"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <p className="font-display text-xl" style={{ color: 'var(--text)' }}>
                No films match your watchlist filters
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((entry) => {
                const { movie } = entry;
                const isWatched = entry.status === 'watched';
                return (
                  <article
                    key={movie.id}
                    className="flex gap-4 rounded-2xl border p-4 transition-colors"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    <Link
                      to={`/movie/${movie.id}`}
                      className="h-[150px] w-[100px] shrink-0 overflow-hidden rounded-lg border"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <PosterImage src={movie.posterUrl} alt={`${movie.title} poster`} title={movie.title} compact />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <RatingBadge rating={movie.rating} size="sm" />
                          {movie.languageLabel && (
                            <span className="rounded-full border px-2.5 py-0.5 text-[11px]" style={{ borderColor: 'var(--accent-border)', color: 'var(--accent)' }}>
                              {movie.languageLabel}
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/movie/${movie.id}`}
                          className="line-clamp-1 font-display text-xl font-medium hover:opacity-80"
                          style={{ color: 'var(--text)' }}
                        >
                          {movie.title}
                        </Link>
                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                          <span className="tabular-nums">{movie.year || 'TBA'}</span>
                          {movie.runtime > 0 && (
                            <>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock size={12} />
                                {formatRuntime(movie.runtime)}
                              </span>
                            </>
                          )}
                          {movie.genres[0] && (
                            <>
                              <span>·</span>
                              <span>{movie.genres[0]}</span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await setStatus(movie.id, isWatched ? 'unwatched' : 'watched');
                            } catch (err) {
                              pushToast('Update failed', err instanceof Error ? err.message : 'Failed', 'error');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                          style={
                            isWatched
                              ? {
                                  backgroundColor: 'var(--success-soft)',
                                  borderColor: 'var(--success)',
                                  color: 'var(--success)',
                                }
                              : {
                                  backgroundColor: 'var(--bg)',
                                  borderColor: 'var(--border)',
                                  color: 'var(--text-secondary)',
                                }
                          }
                        >
                          <Check size={13} />
                          {isWatched ? 'Watched' : 'Mark Watched'}
                        </button>

                        <select
                          value={entry.collection}
                          onChange={async (e) => {
                            try {
                              await setCollection(movie.id, e.target.value as CollectionName);
                            } catch (err) {
                              pushToast('Update failed', err instanceof Error ? err.message : 'Failed', 'error');
                            }
                          }}
                          aria-label={`Collection for ${movie.title}`}
                          className="rounded-full border px-3 py-1.5 text-xs outline-none cursor-pointer"
                          style={{
                            backgroundColor: 'var(--bg)',
                            borderColor: 'var(--border)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {(['Saved', 'Favorites', 'Tonight', 'Rewatch'] as CollectionName[]).map((col) => (
                            <option key={col} value={col}>
                              {col}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await removeFromWatchlist(movie.id);
                              pushToast('Removed from Watchlist', movie.title, 'info');
                            } catch (err) {
                              pushToast('Remove failed', err instanceof Error ? err.message : 'Failed', 'error');
                            }
                          }}
                          aria-label={`Remove ${movie.title}`}
                          className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer"
                          style={{ borderColor: 'var(--border)', color: 'var(--danger)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <Modal open={confirmClearOpen} onClose={() => setConfirmClearOpen(false)} title="Clear watchlist?">
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          This will remove all {entries.length} films from your watchlist.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <OutlineButton onClick={() => setConfirmClearOpen(false)}>Cancel</OutlineButton>
          <GoldButton
            onClick={async () => {
              await clearAll();
              setConfirmClearOpen(false);
              pushToast('Watchlist cleared', isPersistedToServer ? 'Removed from database' : 'Session memory reset', 'info');
            }}
          >
            Confirm Clear
          </GoldButton>
        </div>
      </Modal>
    </div>
  );
}
