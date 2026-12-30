import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CollectionName, Movie, WatchlistApiRecord, WatchlistEntry, WatchStatus } from '../types/movie';
import {
  addWatchlistApi,
  fetchWatchlistApi,
  removeWatchlistApi,
  updateWatchlistApi,
} from '../services/api';
import { useAuth } from './AuthContext';

interface WatchlistContextValue {
  entries: WatchlistEntry[];
  loading: boolean;
  isPersistedToServer: boolean;
  isInWatchlist: (movieId: number) => boolean;
  getEntry: (movieId: number) => WatchlistEntry | undefined;
  addToWatchlist: (movie: Movie, collection?: CollectionName) => Promise<void>;
  removeFromWatchlist: (movieId: number) => Promise<void>;
  toggleWatchlist: (movie: Movie) => Promise<boolean>;
  setStatus: (movieId: number, status: WatchStatus) => Promise<void>;
  setCollection: (movieId: number, collection: CollectionName) => Promise<void>;
  setUserRating: (movieId: number, movie: Movie, rating: number | null) => void;
  refreshWatchlist: () => Promise<void>;
  clearAll: () => Promise<void>;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

function mapRecordToEntry(rec: WatchlistApiRecord): WatchlistEntry {
  return {
    movie: {
      id: rec.movie_id,
      title: rec.movie_title,
      tagline: '',
      genres: rec.genres ?? [],
      overview: '',
      keywords: '',
      cast: [],
      director: '',
      rating: rec.tmdb_rating,
      voteCount: 0,
      releaseDate: rec.release_year ? `${rec.release_year}-01-01` : '',
      year: rec.release_year,
      runtime: rec.runtime,
      posterUrl: rec.poster_url,
      backdropUrl: '',
      isHiddenGem: false,
      moods: [],
      originalLanguage: rec.original_language,
      languageLabel: rec.language_label,
      industry: (rec.industry || undefined) as Movie['industry'],
    },
    status: rec.status,
    collection: rec.collection,
    userRating: null,
    addedAt: rec.added_at,
  };
}

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, refreshUser } = useAuth();
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshWatchlist = useCallback(async () => {
    if (!isAuthenticated) {
      setEntries([]);
      return;
    }
    setLoading(true);
    try {
      const records = await fetchWatchlistApi();
      setEntries(records.map(mapRecordToEntry));
    } catch {
      // Keep current list on transient error
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshWatchlist();
    } else {
      setEntries([]);
    }
  }, [isAuthenticated, refreshWatchlist]);

  const isInWatchlist = useCallback(
    (movieId: number) => entries.some((item) => item.movie.id === movieId),
    [entries]
  );

  const getEntry = useCallback(
    (movieId: number) => entries.find((item) => item.movie.id === movieId),
    [entries]
  );

  const addToWatchlist = useCallback(
    async (movie: Movie, collection: CollectionName = 'Saved') => {
      if (isAuthenticated) {
        const rec = await addWatchlistApi(movie, collection);
        setEntries((prev) => [mapRecordToEntry(rec), ...prev.filter((i) => i.movie.id !== movie.id)]);
        refreshUser();
        return;
      }
      // Unauthenticated session preview only (never claims DB persistence)
      setEntries((prev) => {
        if (prev.some((item) => item.movie.id === movie.id)) return prev;
        return [
          {
            movie,
            status: 'unwatched',
            collection,
            userRating: null,
            addedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });
    },
    [isAuthenticated, refreshUser]
  );

  const removeFromWatchlist = useCallback(
    async (movieId: number) => {
      if (isAuthenticated) {
        await removeWatchlistApi(movieId);
        refreshUser();
      }
      setEntries((prev) => prev.filter((item) => item.movie.id !== movieId));
    },
    [isAuthenticated, refreshUser]
  );

  const toggleWatchlist = useCallback(
    async (movie: Movie) => {
      const exists = entries.some((item) => item.movie.id === movie.id);
      if (exists) {
        await removeFromWatchlist(movie.id);
        return false;
      }
      await addToWatchlist(movie);
      return true;
    },
    [entries, addToWatchlist, removeFromWatchlist]
  );

  const setStatus = useCallback(
    async (movieId: number, status: WatchStatus) => {
      if (isAuthenticated) {
        await updateWatchlistApi(movieId, { status });
      }
      setEntries((prev) =>
        prev.map((item) => (item.movie.id === movieId ? { ...item, status } : item))
      );
    },
    [isAuthenticated]
  );

  const setCollection = useCallback(
    async (movieId: number, collection: CollectionName) => {
      if (isAuthenticated) {
        await updateWatchlistApi(movieId, { collection });
      }
      setEntries((prev) =>
        prev.map((item) => (item.movie.id === movieId ? { ...item, collection } : item))
      );
    },
    [isAuthenticated]
  );

  const setUserRating = useCallback((movieId: number, movie: Movie, rating: number | null) => {
    setEntries((prev) => {
      const exists = prev.some((item) => item.movie.id === movieId);
      if (!exists) {
        return [
          {
            movie,
            status: 'watched',
            collection: 'Saved',
            userRating: rating,
            addedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      }
      return prev.map((item) =>
        item.movie.id === movieId ? { ...item, userRating: rating } : item
      );
    });
  }, []);

  const clearAll = useCallback(async () => {
    if (isAuthenticated) {
      await Promise.all(entries.map((e) => removeWatchlistApi(e.movie.id).catch(() => null)));
      refreshUser();
    }
    setEntries([]);
  }, [entries, isAuthenticated, refreshUser]);

  return (
    <WatchlistContext.Provider
      value={{
        entries,
        loading,
        isPersistedToServer: isAuthenticated,
        isInWatchlist,
        getEntry,
        addToWatchlist,
        removeFromWatchlist,
        toggleWatchlist,
        setStatus,
        setCollection,
        setUserRating,
        refreshWatchlist,
        clearAll,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error('useWatchlist must be used within WatchlistProvider');
  return ctx;
}
