export interface CastMember {
  name: string;
  character: string;
  profileUrl: string;
}

export type IndustryName =
  | 'Bollywood'
  | 'South Indian'
  | 'Regional Indian'
  | 'Hollywood'
  | 'International';

export interface Movie {
  id: number;
  title: string;
  originalTitle?: string;
  originalLanguage?: string;
  languageLabel?: string;
  industry?: IndustryName;
  originCountries?: string[];
  tagline: string;
  genres: string[];
  overview: string;
  keywords: string;
  cast: string[];
  castMembers?: CastMember[];
  director: string;
  rating: number;
  voteCount: number;
  popularity?: number;
  releaseDate: string;
  year: number;
  runtime: number;
  posterUrl: string;
  backdropUrl: string;
  isHiddenGem: boolean;
  moods: string[];
  isFixture?: boolean;
  source?: string;
}

export interface HomeCatalogData {
  hero: Movie;
  trending: Movie[];
  bollywoodSpotlight: Movie[];
  hollywoodCollection: Movie[];
  southIndian: Movie[];
  southByLanguage: Record<string, Movie[]>;
  regionalIndian: Movie[];
  regionalByLanguage: Record<string, Movie[]>;
  international: Movie[];
  internationalByLanguage: Record<string, Movie[]>;
  indianClassics: Movie[];
  hiddenGems: Movie[];
  recommended: Movie[];
  movies: Movie[];
  source: 'live-api' | 'local-fixture';
}

export interface BollywoodCatalogData {
  hero: Movie | null;
  trending: Movie[];
  popular: Movie[];
  newReleases: Movie[];
  topRated: Movie[];
  classics: Movie[];
  underrated: Movie[];
  byGenre: Record<string, Movie[]>;
  source: 'live-api' | 'local-fixture';
}

export interface ExploreParams {
  industry?: string;
  language?: string;
  genre?: string;
  year?: string;
  minRating?: number;
  sort?: string;
  collection?: string;
  q?: string;
  page?: number;
}

export interface ExploreResponse {
  movies: Movie[];
  page: number;
  totalPages: number;
  totalResults: number;
  source: 'live-api' | 'local-fixture';
}

export interface ScoreBreakdown {
  tfidf: number;
  genre: number;
  language: number;
  industry: number;
  quality: number;
  mood: number;
}

export interface MovieRecommendation extends Movie {
  matchPercentage: number;
  commonTerms: string[];
  explanation: string;
  scoreBreakdown?: ScoreBreakdown;
  source: 'live-api' | 'local-fixture' | 'local-catalog';
}

export interface PersonalizedHomeData {
  personalized: boolean;
  isGuest: boolean;
  isColdStart: boolean;
  excludedWatchedCount: number;
  tmdbFallback: boolean;
  dataSource: 'tmdb-live' | 'local-catalog';
  recommendedForYou: MovieRecommendation[];
  becauseYouWatched: {
    seedTitle: string | null;
    items: MovieRecommendation[];
  };
  basedOnYourRatings: {
    seedTitle: string | null;
    seedRating: number | null;
    items: MovieRecommendation[];
  };
  yourFavouriteGenres: {
    genres: string[];
    items: MovieRecommendation[];
  };
  hiddenGemsForYou: MovieRecommendation[];
}

export interface TasteMetricItem {
  key: string;
  label: string;
  score: number;
  share: number;
}

export interface VisualTasteProfile {
  isColdStart: boolean;
  averageRating: number | null;
  ratedCount: number;
  watchedCount: number;
  watchlistCount: number;
  favouriteGenres: TasteMetricItem[];
  favouriteLanguages: TasteMetricItem[];
  favouriteIndustries: TasteMetricItem[];
  ratingDistribution: Array<{ score: number; count: number }>;
}

export interface DiscoverRequest {
  query: string;
  mood?: string;
  genre?: string;
  language?: string;
  industry?: string;
  minRating?: number;
  topN?: number;
}

export interface DiscoverResponse {
  results: MovieRecommendation[];
  source: 'live-api' | 'local-fixture' | 'local-catalog';
  tmdbFallback?: boolean;
  detectedSignals?: string[];
  personalized?: boolean;
  message?: string;
}

export type WatchStatus = 'unwatched' | 'watched';

export type CollectionName = 'Saved' | 'Favorites' | 'Tonight' | 'Rewatch';

export interface WatchlistEntry {
  movie: Movie;
  status: WatchStatus;
  collection: CollectionName;
  userRating: number | null;
  addedAt: string;
}

export type ThemeMode = 'dark' | 'light';

export interface UserPreferences {
  preferred_languages: string[];
  preferred_genres: string[];
  preferred_industries: string[];
  updated_at?: string | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  created_at: string;
  watchlist_count: number;
  ratings_count: number;
  preferences?: UserPreferences | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

export interface WatchlistApiRecord {
  id: number;
  movie_id: number;
  movie_title: string;
  poster_url: string;
  release_year: number;
  tmdb_rating: number;
  runtime: number;
  original_language: string;
  language_label: string;
  industry: string;
  genres: string[];
  collection: CollectionName;
  status: WatchStatus;
  added_at: string;
}

export interface MovieRatingRecord {
  id: number;
  movie_id: number;
  movie_title: string;
  poster_url: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiHealth {
  connected: boolean;
  tmdbEnabled?: boolean;
  databaseConnected?: boolean;
  baseUrl: string;
  authEnabled: boolean;
  recommenderEngine?: string;
  industries?: string[];
}
