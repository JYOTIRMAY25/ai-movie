import { CATALOG_FIXTURES } from '../data/catalogFixtures';
import type {
  ApiHealth,
  AuthResponse,
  AuthUser,
  BollywoodCatalogData,
  CollectionName,
  DiscoverRequest,
  DiscoverResponse,
  ExploreParams,
  ExploreResponse,
  HomeCatalogData,
  Movie,
  MovieRatingRecord,
  MovieRecommendation,
  PersonalizedHomeData,
  UserPreferences,
  VisualTasteProfile,
  WatchlistApiRecord,
  WatchStatus,
} from '../types/movie';

// Legacy localStorage token helpers removed in Phase 7 (auth uses HttpOnly cookies + CSRF).
export function clearStoredToken(): void {
  try {
    localStorage.removeItem('cineverse-auth-token');
  } catch {
    // ignore storage errors
  }
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

function apiUrl(path: string) {
  return `${API_BASE}${path}`;
}

const CSRF_COOKIE_NAME = 'cineverse_csrf';
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function readCookie(name: string): string | null {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

async function fetchJson<T>(path: string, init?: RequestInit, timeoutMs = 9000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const method = (init?.method ?? 'GET').toUpperCase();
  const csrfToken = UNSAFE_METHODS.has(method) ? readCookie(CSRF_COOKIE_NAME) : null;
  try {
    const res = await fetch(apiUrl(path), {
      ...init,
      credentials: 'include', // Sends HttpOnly cineverse_session cookie automatically
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errBody = await res.json();
        if (errBody?.detail) {
          detail = Array.isArray(errBody.detail)
            ? errBody.detail.map((d: { msg?: string }) => d.msg).filter(Boolean).join('; ')
            : String(errBody.detail);
        }
      } catch {
        // keep generic status error
      }
      const err = new Error(detail) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function checkApiHealth(): Promise<ApiHealth> {
  try {
    const data = await fetchJson<{
      status: string;
      tmdbEnabled?: boolean;
      databaseConnected?: boolean;
      authEnabled?: boolean;
      recommenderEngine?: string;
      industries?: string[];
    }>('/api/health', undefined, 3000);
    return {
      connected: data.status === 'ok',
      tmdbEnabled: Boolean(data.tmdbEnabled),
      databaseConnected: Boolean(data.databaseConnected),
      baseUrl: API_BASE || '/api (proxied)',
      authEnabled: Boolean(data.authEnabled),
      recommenderEngine: data.recommenderEngine,
      industries: data.industries,
    };
  } catch {
    return {
      connected: false,
      tmdbEnabled: false,
      databaseConnected: false,
      baseUrl: API_BASE || 'Not connected',
      authEnabled: false,
    };
  }
}

// ---------------------------------------------------------------------------
// Phase 4: Authentication API
// ---------------------------------------------------------------------------
export function registerApi(name: string, email: string, password: string) {
  return fetchJson<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export function loginApi(email: string, password: string) {
  return fetchJson<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logoutApi() {
  return fetchJson<{ ok: boolean }>('/api/auth/logout', {
    method: 'POST',
  });
}

export function fetchMeApi() {
  return fetchJson<AuthUser>('/api/auth/me');
}

// ---------------------------------------------------------------------------
// Phase 4: Watchlist API (persistent PostgreSQL)
// ---------------------------------------------------------------------------
export function fetchWatchlistApi() {
  return fetchJson<WatchlistApiRecord[]>('/api/watchlist');
}

export function addWatchlistApi(movie: Movie, collection: CollectionName = 'Saved') {
  return fetchJson<WatchlistApiRecord>('/api/watchlist', {
    method: 'POST',
    body: JSON.stringify({
      movie_id: movie.id,
      movie_title: movie.title,
      poster_url: movie.posterUrl,
      release_year: movie.year,
      tmdb_rating: movie.rating,
      runtime: movie.runtime,
      original_language: movie.originalLanguage ?? '',
      language_label: movie.languageLabel ?? '',
      industry: movie.industry ?? '',
      genres: movie.genres,
      collection,
      status: 'unwatched',
    }),
  });
}

export function updateWatchlistApi(
  movieId: number,
  updates: { collection?: CollectionName; status?: WatchStatus }
) {
  return fetchJson<WatchlistApiRecord>(`/api/watchlist/${movieId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export function removeWatchlistApi(movieId: number) {
  return fetchJson<{ ok: boolean }>(`/api/watchlist/${movieId}`, {
    method: 'DELETE',
  });
}

// ---------------------------------------------------------------------------
// Phase 4: Ratings & Reviews API (1–10 scale)
// ---------------------------------------------------------------------------
export function fetchMyRatingsApi() {
  return fetchJson<MovieRatingRecord[]>('/api/ratings');
}

export function fetchMovieRatingApi(movieId: number) {
  return fetchJson<MovieRatingRecord | null>(`/api/ratings/${movieId}`);
}

export function createMovieRatingApi(
  movieId: number,
  payload: { movie_title: string; poster_url: string; rating: number; review_text: string | null }
) {
  return fetchJson<MovieRatingRecord>(`/api/ratings/${movieId}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateMovieRatingApi(
  movieId: number,
  payload: { rating?: number; review_text: string | null }
) {
  return fetchJson<MovieRatingRecord>(`/api/ratings/${movieId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteMovieRatingApi(movieId: number) {
  return fetchJson<{ ok: boolean }>(`/api/ratings/${movieId}`, {
    method: 'DELETE',
  });
}

// ---------------------------------------------------------------------------
// Phase 5: Personalized Hybrid Recommendations & Visual Taste Profile API
// ---------------------------------------------------------------------------
export function fetchPersonalizedHomeApi(topN = 10) {
  return fetchJson<PersonalizedHomeData>(`/api/recommendations/home?top_n=${topN}`, undefined, 16000);
}

export function fetchTasteProfileApi() {
  return fetchJson<VisualTasteProfile>('/api/profile/taste');
}

export function fetchMoodRecommendationsApi(mood: string, topN = 12) {
  return fetchJson<{
    mood: string;
    description: string;
    personalized: boolean;
    tmdbFallback: boolean;
    results: MovieRecommendation[];
  }>(`/api/recommendations/mood/${encodeURIComponent(mood)}?top_n=${topN}`, undefined, 14000);
}

// ---------------------------------------------------------------------------
// Phase 4: User Preferences API
// ---------------------------------------------------------------------------
export function fetchPreferencesApi() {
  return fetchJson<UserPreferences>('/api/preferences');
}

export function updatePreferencesApi(prefs: {
  preferred_languages: string[];
  preferred_genres: string[];
  preferred_industries: string[];
}) {
  return fetchJson<UserPreferences>('/api/preferences', {
    method: 'PUT',
    body: JSON.stringify(prefs),
  });
}

export async function fetchHomeCatalog(): Promise<HomeCatalogData> {
  try {
    const data = await fetchJson<HomeCatalogData>('/api/home', undefined, 16000);
    if (data && Array.isArray(data.movies) && data.movies.length > 0 && data.hero) {
      return {
        ...data,
        source: 'live-api',
      };
    }
  } catch {
    // Fallback cleanly to local fixtures
  }
  const hero = CATALOG_FIXTURES.find((m) => m.title === 'Interstellar') ?? CATALOG_FIXTURES[0];
  return {
    hero,
    trending: [...CATALOG_FIXTURES].sort((a, b) => b.voteCount - a.voteCount).slice(0, 12),
    bollywoodSpotlight: [],
    hollywoodCollection: [...CATALOG_FIXTURES].slice(0, 12),
    southIndian: [],
    southByLanguage: {},
    regionalIndian: [],
    regionalByLanguage: {},
    international: [],
    internationalByLanguage: {},
    indianClassics: [],
    recommended: [...CATALOG_FIXTURES].filter((m) => m.rating >= 8.0 && m.id !== hero.id).sort((a, b) => b.rating - a.rating).slice(0, 12),
    hiddenGems: CATALOG_FIXTURES.filter((m) => m.isHiddenGem),
    movies: CATALOG_FIXTURES,
    source: 'local-fixture',
  };
}

export async function fetchBollywoodCatalog(): Promise<BollywoodCatalogData> {
  const data = await fetchJson<BollywoodCatalogData>('/api/bollywood', undefined, 16000);
  return { ...data, source: 'live-api' };
}

export async function fetchExploreMovies(params: ExploreParams): Promise<ExploreResponse> {
  const qs = new URLSearchParams();
  if (params.industry && params.industry !== 'All') qs.set('industry', params.industry);
  if (params.language && params.language !== 'All') qs.set('language', params.language);
  if (params.genre && params.genre !== 'All') qs.set('genre', params.genre);
  if (params.year && params.year !== 'All') qs.set('year', params.year);
  if (params.minRating && params.minRating > 0) qs.set('minRating', String(params.minRating));
  if (params.sort) qs.set('sort', params.sort);
  if (params.collection) qs.set('collection', params.collection);
  if (params.q && params.q.trim()) qs.set('q', params.q.trim());
  if (params.page && params.page > 1) qs.set('page', String(params.page));

  try {
    const data = await fetchJson<ExploreResponse>(`/api/explore?${qs.toString()}`, undefined, 14000);
    if (data && Array.isArray(data.movies)) {
      return { ...data, source: 'live-api' };
    }
  } catch {
    // Fallback to fixture filtering
  }

  let fallback = [...CATALOG_FIXTURES];
  if (params.genre && params.genre !== 'All') {
    fallback = fallback.filter((m) => m.genres.includes(params.genre!));
  }
  if (params.minRating && params.minRating > 0) {
    fallback = fallback.filter((m) => m.rating >= params.minRating!);
  }
  if (params.q) {
    const lower = params.q.toLowerCase();
    fallback = fallback.filter((m) =>
      `${m.title} ${m.director} ${m.genres.join(' ')} ${m.keywords}`.toLowerCase().includes(lower)
    );
  }
  return {
    movies: fallback,
    page: 1,
    totalPages: 1,
    totalResults: fallback.length,
    source: 'local-fixture',
  };
}

export const ALL_INDUSTRIES = [
  'All',
  'Bollywood',
  'South Indian',
  'Regional Indian',
  'Hollywood',
  'International',
] as const;

export const ALL_LANGUAGES = [
  { code: 'All', label: 'All Languages' },
  { code: 'hi', label: 'Hindi (Bollywood)' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'kn', label: 'Kannada' },
  { code: 'bn', label: 'Bengali' },
  { code: 'mr', label: 'Marathi' },
  { code: 'pa', label: 'Punjabi' },
  { code: 'en', label: 'English (Hollywood)' },
  { code: 'ko', label: 'Korean' },
  { code: 'ja', label: 'Japanese' },
  { code: 'fr', label: 'French' },
  { code: 'es', label: 'Spanish' },
] as const;

export const YEAR_OPTIONS = [
  'All',
  '2026',
  '2025',
  '2024',
  '2023',
  '2022',
  '2020s',
  '2010s',
  '2000s',
  '1990s',
  'Classic',
] as const;

export interface CatalogResult {
  movies: Movie[];
  source: 'live-api' | 'local-fixture';
}

export async function fetchCatalog(): Promise<CatalogResult> {
  try {
    const data = await fetchJson<{ movies: Movie[] }>('/api/movies');
    if (Array.isArray(data.movies) && data.movies.length > 0) {
      return { movies: data.movies, source: 'live-api' };
    }
  } catch {
    // Fallback explicitly tagged as local-fixture
  }
  return { movies: CATALOG_FIXTURES, source: 'local-fixture' };
}

export async function fetchMovieById(id: number): Promise<{ movie: Movie | null; source: 'live-api' | 'local-fixture' }> {
  try {
    const data = await fetchJson<{ movie: Movie }>(`/api/movies/${id}`);
    if (data.movie) {
      return { movie: data.movie, source: 'live-api' };
    }
  } catch {
    // Fallback to fixture
  }
  const found = CATALOG_FIXTURES.find((m) => m.id === id) ?? null;
  return { movie: found, source: 'local-fixture' };
}

function tokenize(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2)
    )
  );
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'about', 'into', 'have',
  'find', 'movies', 'movie', 'films', 'film', 'show', 'like', 'want', 'some',
  'very', 'good', 'best', 'stories', 'story', 'feel', 'make', 'more', 'what',
  'which', 'where', 'when', 'who', 'are', 'was', 'were', 'has', 'had', 'not',
  'but', 'can', 'will', 'all', 'any', 'out', 'our', 'your', 'their', 'they',
]);

function expandSemanticTokens(tokens: string[]): string[] {
  const synonyms: Record<string, string[]> = {
    'science-fiction': ['science', 'fiction', 'space', 'future', 'alien', 'quantum'],
    scifi: ['science', 'fiction', 'space', 'future', 'cyberpunk'],
    emotional: ['family', 'love', 'hope', 'father', 'sacrifice', 'redemption', 'friendship', 'loss', 'isolation'],
    heartwarming: ['hope', 'friendship', 'family', 'love', 'inspiring'],
    'mind-bending': ['dream', 'time', 'twist', 'quantum', 'simulation', 'memory', 'illusion', 'multiverse', 'consciousness'],
    mindbending: ['dream', 'time', 'twist', 'quantum', 'simulation', 'memory', 'illusion'],
    cerebral: ['philosophy', 'mystery', 'quantum', 'memory', 'consciousness', 'twist'],
    dark: ['noir', 'crime', 'corruption', 'revenge', 'murder', 'gritty', 'anarchy'],
    gritty: ['noir', 'crime', 'revenge', 'corruption', 'dark'],
    thrilling: ['thriller', 'action', 'chase', 'survival', 'tension', 'battle'],
    epic: ['quest', 'empire', 'kingdom', 'war', 'space', 'mythic', 'expedition'],
    space: ['astronaut', 'nasa', 'wormhole', 'mars', 'orbit', 'deep', 'interstellar', 'solar'],
    memory: ['remember', 'trauma', 'identity', 'dream', 'past'],
    twist: ['deception', 'illusion', 'secret', 'split', 'mystery'],
    ai: ['artificial', 'intelligence', 'android', 'robot', 'simulation', 'turing'],
  };

  const expanded = new Set(tokens.filter((t) => !STOP_WORDS.has(t)));
  for (const t of Array.from(expanded)) {
    const extra = synonyms[t];
    if (extra) {
      extra.forEach((word) => expanded.add(word));
    }
  }
  return Array.from(expanded);
}

export async function fetchSimilarMovies(movie: Movie, topN = 6): Promise<MovieRecommendation[]> {
  try {
    const data = await fetchJson<{ results: MovieRecommendation[] }>(
      `/api/recommendations/similar/${movie.id}?top_n=${topN}`,
      undefined,
      12000
    );
    if (Array.isArray(data.results) && data.results.length > 0) {
      return data.results;
    }
  } catch {
    // Transparent local fixture similarity fallback
  }

  const baseGenres = new Set(movie.genres.map((g) => g.toLowerCase()));
  const baseTokens = new Set(
    tokenize(`${movie.overview} ${movie.keywords} ${movie.director}`).filter((t) => !STOP_WORDS.has(t))
  );

  return CATALOG_FIXTURES.filter((cand) => cand.id !== movie.id)
    .map((cand) => {
      const genreOverlap = cand.genres.filter((g) => baseGenres.has(g.toLowerCase()));
      const candTokens = tokenize(`${cand.overview} ${cand.keywords} ${cand.director}`).filter(
        (t) => !STOP_WORDS.has(t)
      );
      const sharedTerms = candTokens.filter((t) => baseTokens.has(t)).slice(0, 4);
      const rawScore = genreOverlap.length * 18 + sharedTerms.length * 11 + (cand.director === movie.director ? 16 : 0);
      const matchPercentage = Math.min(96, Math.max(42, Math.round(rawScore)));
      const parts: string[] = [];
      if (cand.director === movie.director) parts.push(`Also directed by ${cand.director}`);
      if (genreOverlap.length > 0) parts.push(`shares ${genreOverlap.join(' & ')} sensibilities`);
      if (sharedTerms.length > 0) parts.push(`echoes motifs around ${sharedTerms.slice(0, 3).join(', ')}`);
      const explanation =
        parts.length > 0
          ? `Selected from fixture catalog: ${parts.join('; ')}.`
          : `Selected from fixture catalog for complementary tone and critical standing.`;

      return {
        ...cand,
        matchPercentage,
        commonTerms: sharedTerms,
        explanation,
        source: 'local-fixture' as const,
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage || b.rating - a.rating)
    .slice(0, topN);
}

export async function discoverMovies(req: DiscoverRequest): Promise<DiscoverResponse> {
  try {
    const data = await fetchJson<DiscoverResponse>(
      '/api/discover',
      {
        method: 'POST',
        body: JSON.stringify(req),
      },
      12000
    );
    if (data && Array.isArray(data.results)) {
      return {
        ...data,
        source: 'live-api',
      };
    }
  } catch {
    // Do NOT fake an AI response — return honest local fixture matching notice
  }

  const rawTokens = tokenize(req.query);
  const expanded = expandSemanticTokens(rawTokens);

  const scored = CATALOG_FIXTURES.filter((m) => {
    if (req.genre && req.genre !== 'All' && !m.genres.some((g) => g.toLowerCase() === req.genre?.toLowerCase())) {
      return false;
    }
    if (req.mood && req.mood !== 'All' && !m.moods.some((md) => md.toLowerCase() === req.mood?.toLowerCase())) {
      return false;
    }
    if (req.minRating && m.rating < req.minRating) {
      return false;
    }
    return true;
  })
    .map((m) => {
      const corpus = `${m.title} ${m.genres.join(' ')} ${m.overview} ${m.keywords} ${m.director} ${m.cast.join(' ')} ${m.moods.join(' ')}`.toLowerCase();
      const matched = expanded.filter((tok) => corpus.includes(tok));
      const directMatches = rawTokens.filter((t) => !STOP_WORDS.has(t) && corpus.includes(t));
      const score = directMatches.length * 22 + matched.length * 9 + m.rating * 1.4;
      const matchPercentage = expanded.length
        ? Math.min(97, Math.max(48, Math.round(score)))
        : Math.round(m.rating * 10);

      const explanationParts: string[] = [];
      if (directMatches.length > 0) {
        explanationParts.push(`Direct keyword match on ${directMatches.slice(0, 3).map((w) => `"${w}"`).join(', ')}`);
      } else if (matched.length > 0) {
        explanationParts.push(`Related thematic terms: ${matched.slice(0, 3).join(', ')}`);
      }
      if (req.mood && req.mood !== 'All') {
        explanationParts.push(`tagged "${req.mood}"`);
      }
      if (req.genre && req.genre !== 'All') {
        explanationParts.push(`in ${req.genre}`);
      }

      const explanation = explanationParts.length
        ? `Local fixture filter match — ${explanationParts.join(' · ')}. Connect the recommendation backend for full TF-IDF cosine ranking.`
        : `Highest-rated fixture titles matching your selected filters. Connect the recommendation backend for live natural-language ranking.`;

      return {
        ...m,
        matchPercentage,
        commonTerms: Array.from(new Set([...directMatches, ...matched])).slice(0, 4),
        explanation,
        source: 'local-fixture' as const,
        _score: score,
      };
    })
    .sort((a, b) => b._score - a._score || b.rating - a.rating)
    .slice(0, req.topN ?? 9)
    .map(({ _score: _omit, ...rest }) => rest);

  return {
    results: scored,
    source: 'local-fixture',
    message:
      'Live recommendation service is temporarily unavailable. Showing curated archive matches based on your filters.',
  };
}

export async function searchCatalog(query: string): Promise<{ results: Movie[]; source: 'live-api' | 'local-fixture' }> {
  const q = query.trim();
  if (!q) return { results: [], source: 'local-fixture' };

  try {
    const data = await fetchJson<{ results: Movie[] }>(`/api/search?q=${encodeURIComponent(q)}`);
    if (Array.isArray(data.results)) {
      return { results: data.results, source: 'live-api' };
    }
  } catch {
    // Fallback to fixture search
  }

  const lower = q.toLowerCase();
  const results = CATALOG_FIXTURES.filter((m) =>
    `${m.title} ${m.director} ${m.genres.join(' ')} ${m.cast.join(' ')} ${m.keywords} ${m.overview}`
      .toLowerCase()
      .includes(lower)
  ).sort((a, b) => {
    const aTitle = a.title.toLowerCase().includes(lower) ? 1 : 0;
    const bTitle = b.title.toLowerCase().includes(lower) ? 1 : 0;
    return bTitle - aTitle || b.rating - a.rating;
  });

  return { results, source: 'local-fixture' };
}

export function getAllGenres(movies: Movie[] = CATALOG_FIXTURES): string[] {
  const counts = new Map<string, number>();
  for (const m of movies) {
    for (const g of m.genres) {
      counts.set(g, (counts.get(g) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);
}

export const ALL_MOODS = [
  'Happy',
  'Sad',
  'Emotional',
  'Romantic',
  'Motivational',
  'Suspenseful',
  'Dark',
  'Relaxing',
  'Nostalgic',
  'Mind-bending',
] as const;

export function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
