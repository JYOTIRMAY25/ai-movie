import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Calendar, Check, Clock, Loader2, Sparkles, Star, Trash2, Users } from 'lucide-react';
import type { CollectionName, Movie, MovieRatingRecord, MovieRecommendation } from '../types/movie';
import {
  createMovieRatingApi,
  deleteMovieRatingApi,
  fetchMovieById,
  fetchMovieRatingApi,
  fetchSimilarMovies,
  formatRuntime,
  updateMovieRatingApi,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import { useToast } from '../context/ToastContext';
import { GoldButton } from '../components/GoldButton';
import { OutlineButton } from '../components/OutlineButton';
import { RatingBadge } from '../components/RatingBadge';
import { MovieCard } from '../components/MovieCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { PosterImage } from '../components/PosterImage';

const COLLECTIONS: CollectionName[] = ['Saved', 'Favorites', 'Tonight', 'Rewatch'];

export function MovieDetailsPage() {
  const { id } = useParams();
  const numericId = Number(id);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [similar, setSimilar] = useState<MovieRecommendation[]>([]);
  const [loading, setLoading] = useState(true);

  const { isAuthenticated, refreshUser } = useAuth();
  const { getEntry, toggleWatchlist, setCollection, setStatus, isPersistedToServer } = useWatchlist();
  const { pushToast } = useToast();

  const [savedRating, setSavedRating] = useState<MovieRatingRecord | null>(null);
  const [draftRating, setDraftRating] = useState<number>(8);
  const [draftReview, setDraftReview] = useState<string>('');
  const [savingReview, setSavingReview] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !numericId) {
      setSavedRating(null);
      setDraftReview('');
      return;
    }
    fetchMovieRatingApi(numericId)
      .then((rec) => {
        setSavedRating(rec);
        if (rec) {
          setDraftRating(rec.rating);
          setDraftReview(rec.review_text ?? '');
        } else {
          setDraftRating(8);
          setDraftReview('');
        }
      })
      .catch(() => setSavedRating(null));
  }, [isAuthenticated, numericId]);

  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    fetchMovieById(numericId).then(async (res) => {
      if (!active) return;
      setMovie(res.movie);
      if (res.movie) {
        const recs = await fetchSimilarMovies(res.movie, 6);
        if (active) setSimilar(recs);
      } else {
        setSimilar([]);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [numericId]);

  if (loading) {
    return (
      <div className="cv-container pb-16 pt-28">
        <div className="cv-skeleton mb-10 h-[52vh] w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="cv-container flex min-h-[70vh] flex-col items-center justify-center pb-16 pt-28 text-center">
        <p className="cv-eyebrow mb-2">404 — Archive Entry</p>
        <h1 className="font-display text-4xl font-medium" style={{ color: 'var(--text)' }}>
          Film not found
        </h1>
        <p className="mt-3 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
          We couldn’t locate this film in the current catalog. Explore the full archive instead.
        </p>
        <Link to="/explore" className="mt-7">
          <GoldButton>Browse Archive</GoldButton>
        </Link>
      </div>
    );
  }

  const entry = getEntry(movie.id);
  const saved = Boolean(entry);

  const handleToggleWatchlist = async () => {
    try {
      const added = await toggleWatchlist(movie);
      pushToast(
        added ? 'Added to Watchlist' : 'Removed from Watchlist',
        `${movie.title} (${movie.year}) · ${isPersistedToServer ? 'Saved to account' : 'Session preview only'}`,
        added ? 'gold' : 'info'
      );
    } catch (err) {
      pushToast('Watchlist error', err instanceof Error ? err.message : 'Failed', 'error');
    }
  };

  const handleSaveRatingReview = async () => {
    if (!isAuthenticated) {
      pushToast('Sign in required', 'Create an account or sign in to save ratings and reviews.', 'info');
      return;
    }
    setSavingReview(true);
    try {
      const rec = savedRating
        ? await updateMovieRatingApi(movie.id, { rating: draftRating, review_text: draftReview })
        : await createMovieRatingApi(movie.id, {
            movie_title: movie.title,
            poster_url: movie.posterUrl,
            rating: draftRating,
            review_text: draftReview,
          });
      setSavedRating(rec);
      refreshUser();
      pushToast(
        savedRating ? 'Review updated' : 'Rating & review saved',
        `${movie.title} — ${rec.rating}/10 saved to your account.`,
        'success'
      );
    } catch (err) {
      pushToast('Save failed', err instanceof Error ? err.message : 'Unable to save rating.', 'error');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteRatingReview = async () => {
    if (!savedRating) return;
    setSavingReview(true);
    try {
      await deleteMovieRatingApi(movie.id);
      setSavedRating(null);
      setDraftReview('');
      setDraftRating(8);
      refreshUser();
      pushToast('Rating deleted', `Removed your rating for ${movie.title}.`, 'info');
    } catch (err) {
      pushToast('Delete failed', err instanceof Error ? err.message : 'Failed to delete.', 'error');
    } finally {
      setSavingReview(false);
    }
  };

  return (
    <div className="pb-16">
      {/* Backdrop Hero */}
      <section className="cv-film-grain relative overflow-hidden pt-28 md:pt-32">
        <img
          src={movie.backdropUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(16,16,15,0.96) 0%, rgba(16,16,15,0.88) 52%, rgba(16,16,15,0.68) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,16,15,0.5) 0%, rgba(16,16,15,0.75) 75%, var(--bg) 100%)',
          }}
        />

        <div className="cv-container relative z-10 pb-12 pt-4">
          <Link
            to="/explore"
            className="mb-8 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#CBC5B8] transition-colors hover:text-[#C9A45C]"
          >
            <ArrowLeft size={14} />
            Back to Archive
          </Link>

          <div className="grid gap-8 md:grid-cols-[290px_1fr] lg:grid-cols-[330px_1fr] lg:gap-12">
            {/* Poster */}
            <div className="mx-auto w-[220px] sm:w-[260px] md:mx-0 md:w-full">
              <div
                className="overflow-hidden rounded-xl border shadow-2xl"
                style={{
                  aspectRatio: '2 / 3',
                  borderColor: 'rgba(201, 164, 92, 0.35)',
                  backgroundColor: '#1B1A18',
                }}
              >
                <PosterImage
                  src={movie.posterUrl}
                  alt={`${movie.title} poster`}
                  title={movie.title}
                  year={movie.year}
                  subtitle={movie.director}
                  loading="eager"
                />
              </div>
            </div>

            {/* Info */}
            <div className="flex flex-col justify-center">
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                {movie.genres.map((g) => (
                  <Link
                    key={g}
                    to={`/explore?genre=${encodeURIComponent(g)}`}
                    className="rounded-full border border-[#C9A45C]/40 bg-[#10100F]/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#C9A45C] backdrop-blur-sm hover:bg-[#C9A45C]/15"
                  >
                    {g}
                  </Link>
                ))}
              </div>

              <h1
                className="font-display font-medium leading-[1.06] text-[#F5F1E8]"
                style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4.1rem)' }}
              >
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="mt-2.5 font-display text-lg italic text-[#C9A45C]">
                  “{movie.tagline}”
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#CBC5B8]">
                <RatingBadge rating={movie.rating} variant="overlay" size="md" />
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar size={14} className="text-[#C9A45C]" />
                  {movie.year}
                </span>
                {movie.runtime > 0 && (
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock size={14} className="text-[#C9A45C]" />
                    {formatRuntime(movie.runtime)}
                  </span>
                )}
                <span className="tabular-nums text-[#989286]">
                  {movie.voteCount.toLocaleString()} votes
                </span>
              </div>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#E7E1D5]">
                {movie.overview}
              </p>

              {/* Actions */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <GoldButton size="lg" onClick={handleToggleWatchlist}>
                  {saved ? <Check size={16} /> : <Bookmark size={16} />}
                  {saved ? 'In Watchlist' : 'Add to Watchlist'}
                </GoldButton>

                {entry && (
                  <>
                    <OutlineButton
                      variant="hero"
                      size="md"
                      onClick={() =>
                        setStatus(movie.id, entry.status === 'watched' ? 'unwatched' : 'watched')
                      }
                    >
                      <Check size={15} />
                      {entry.status === 'watched' ? 'Watched' : 'Mark Watched'}
                    </OutlineButton>

                    <select
                      value={entry.collection}
                      onChange={(e) => setCollection(movie.id, e.target.value as CollectionName)}
                      aria-label="Choose watchlist collection"
                      className="rounded-full border border-[#F5F1E8]/30 bg-[#10100F]/70 px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-[#F5F1E8] outline-none backdrop-blur-sm cursor-pointer"
                    >
                      {COLLECTIONS.map((col) => (
                        <option key={col} value={col} className="bg-[#1B1A18] text-[#F5F1E8]">
                          Collection: {col}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>

              {/* Personal 1–10 Rating & Written Review */}
              <div className="mt-7 max-w-2xl rounded-2xl border border-[#F5F1E8]/15 bg-[#10100F]/72 p-4 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A45C]">
                    Your Rating (1–10) & Review
                  </span>
                  {savedRating ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#C9A45C]">
                      <Star size={11} fill="currentColor" />
                      Saved: {savedRating.rating}/10
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#989286]">
                      {isAuthenticated ? 'Not yet rated' : 'Sign in to save permanently'}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Rate this film out of 10">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => {
                    const active = draftRating === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setDraftRating(val)}
                        className="h-8 w-8 rounded-full border text-xs font-semibold tabular-nums transition-all cursor-pointer"
                        style={
                          active
                            ? {
                                backgroundColor: '#C9A45C',
                                borderColor: '#C9A45C',
                                color: '#10100F',
                              }
                            : {
                                backgroundColor: 'rgba(16,16,15,0.55)',
                                borderColor: 'rgba(245,241,232,0.22)',
                                color: '#E3DDD1',
                              }
                        }
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>

                <textarea
                  rows={2}
                  value={draftReview}
                  onChange={(e) => setDraftReview(e.target.value)}
                  placeholder="Write a personal note or review (optional)..."
                  className="mt-3 w-full rounded-xl border border-[#F5F1E8]/20 bg-[#10100F]/65 px-3.5 py-2.5 text-xs text-[#F5F1E8] placeholder-[#989286] outline-none focus:border-[#C9A45C]"
                />

                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {isAuthenticated ? (
                    <>
                      <GoldButton size="sm" onClick={handleSaveRatingReview} disabled={savingReview}>
                        {savingReview && <Loader2 size={13} className="animate-spin" />}
                        {savedRating ? 'Update Review' : 'Save Rating'}
                      </GoldButton>
                      {savedRating && (
                        <OutlineButton variant="danger" size="sm" onClick={handleDeleteRatingReview} disabled={savingReview}>
                          <Trash2 size={13} />
                          Delete
                        </OutlineButton>
                      )}
                    </>
                  ) : (
                    <Link to="/login">
                      <OutlineButton variant="hero" size="sm">
                        Sign In to Save Review
                      </OutlineButton>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Body */}
      <div className="cv-container mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* AI Recommendation Explanation */}
        <section
          className="rounded-2xl border p-6 md:p-8"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--accent-border)',
          }}
        >
          <p className="cv-eyebrow mb-2 inline-flex items-center gap-2">
            <Sparkles size={13} />
            Why CineVerse Recommends This
          </p>
          <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
            Cinematic DNA & Narrative Motifs
          </h2>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Directed by <strong style={{ color: 'var(--text)' }}>{movie.director || 'Featured Filmmaker'}</strong>,{' '}
            <em>{movie.title}</em> blends{' '}
            <strong style={{ color: 'var(--text)' }}>{movie.genres.join(', ')}</strong> with{' '}
            {movie.moods.join(', ').toLowerCase()} tonal pacing.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {movie.moods.map((mood) => (
              <span
                key={mood}
                className="rounded-full border px-3 py-1 text-xs font-medium"
                style={{
                  borderColor: 'var(--accent-border)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                {mood}
              </span>
            ))}
          </div>

          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
            Indexed Themes
          </p>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {movie.keywords.split(' ').slice(0, 18).join(' · ')}
          </p>
        </section>

        {/* Cast & Crew */}
        <section
          className="rounded-2xl border p-6 md:p-8"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <p className="cv-eyebrow mb-2 inline-flex items-center gap-2">
            <Users size={13} />
            Credits
          </p>
          <h2 className="font-display text-2xl font-medium" style={{ color: 'var(--text)' }}>
            Cast & Director
          </h2>

          <div className="mt-5 space-y-4">
            {movie.director && (
              <div className="border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                  Director
                </p>
                <p className="mt-1 text-sm font-medium" style={{ color: 'var(--text)' }}>
                  {movie.director}
                </p>
              </div>
            )}
            {movie.languageLabel && (
              <div className="border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                  Original Language · Industry
                </p>
                <p className="mt-1 text-sm font-medium" style={{ color: 'var(--text)' }}>
                  {movie.languageLabel}
                  {movie.industry ? ` · ${movie.industry}` : ''}
                </p>
              </div>
            )}
            <div>
              <p className="mb-2.5 text-[11px] uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                Featured Cast
              </p>
              {movie.castMembers && movie.castMembers.length > 0 ? (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {movie.castMembers.slice(0, 8).map((member) => (
                    <Link
                      key={`${member.name}-${member.character}`}
                      to={`/search?q=${encodeURIComponent(member.name)}`}
                      className="flex items-center gap-3 rounded-xl border p-2 transition-colors hover:border-[var(--accent)]"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      {member.profileUrl ? (
                        <img
                          src={member.profileUrl}
                          alt={member.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="h-10 w-10 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent)',
                          }}
                        >
                          {member.name.slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium" style={{ color: 'var(--text)' }}>
                          {member.name}
                        </p>
                        {member.character && (
                          <p className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {member.character}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {movie.cast.map((person) => (
                    <Link
                      key={person}
                      to={`/search?q=${encodeURIComponent(person)}`}
                      className="rounded-full border px-3 py-1 text-xs transition-colors hover:border-[var(--accent)]"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {person}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Similar Recommendations */}
      {similar.length > 0 && (
        <section className="cv-container mt-16">
          <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="cv-eyebrow mb-2">If You Admired {movie.title}</p>
              <h2 className="font-display text-2xl font-medium md:text-3xl" style={{ color: 'var(--text)' }}>
                Similar Films
              </h2>
            </div>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {similar[0]?.source === 'live-api'
                ? 'Live TMDB + TF-IDF Recommendations'
                : 'Fixture metadata overlap'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5 xl:grid-cols-6">
            {similar.map((rec) => (
              <MovieCard
                key={rec.id}
                movie={rec}
                matchPercentage={rec.matchPercentage}
                explanation={rec.explanation}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
