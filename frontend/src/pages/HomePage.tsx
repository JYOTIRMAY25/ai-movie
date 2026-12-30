import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { HomeCatalogData, Movie, PersonalizedHomeData } from '../types/movie';
import { fetchPersonalizedHomeApi, getAllGenres } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { HeroBanner } from '../components/HeroBanner';
import { MovieCarousel, type CarouselTab } from '../components/MovieCarousel';
import { MovieCard } from '../components/MovieCard';
import { GenreCard } from '../components/GenreCard';
import { GoldButton } from '../components/GoldButton';
import { SkeletonCard } from '../components/SkeletonCard';

interface HomePageProps {
  movies: Movie[];
  homeData: HomeCatalogData | null;
  loading: boolean;
  source: 'live-api' | 'local-fixture';
}

const GENRE_SUBTITLES: Record<string, string> = {
  Drama: 'Character-driven masterpieces',
  'Science Fiction': 'Visions beyond the horizon',
  Action: 'Kinetic craft & precision',
  Adventure: 'Grand journeys & frontiers',
  Thriller: 'Razor-sharp suspense',
  Crime: 'Noir, power & consequence',
  Mystery: 'Puzzles of memory & truth',
  Romance: 'Love stories across cinema',
  Comedy: 'Wit, warmth & timing',
  Fantasy: 'Mythic worlds imagined',
};

export function HomePage({ movies, homeData, loading }: HomePageProps) {
  const { isAuthenticated, user } = useAuth();
  const [personalized, setPersonalized] = useState<PersonalizedHomeData | null>(null);

  useEffect(() => {
    let active = true;
    fetchPersonalizedHomeApi(10)
      .then((res) => {
        if (active) setPersonalized(res);
      })
      .catch(() => {
        if (active) setPersonalized(null);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id]);

  const heroMovie =
    homeData?.hero ?? movies.find((m) => m.title === 'Interstellar') ?? movies[0];

  const trending =
    homeData?.trending ?? [...movies].sort((a, b) => b.voteCount - a.voteCount).slice(0, 12);

  const bollywood = homeData?.bollywoodSpotlight ?? [];
  const hollywood =
    homeData?.hollywoodCollection ??
    movies.filter((m) => m.originalLanguage === 'en' || !m.originalLanguage).slice(0, 12);

  const southByLang = homeData?.southByLanguage ?? {};
  const southTabs: CarouselTab[] = [
    { key: 'all', label: 'All South Indian', movies: homeData?.southIndian ?? [], viewAllTo: '/explore?industry=South+Indian' },
    { key: 'ta', label: 'Tamil', movies: southByLang.ta ?? [], viewAllTo: '/explore?language=ta' },
    { key: 'te', label: 'Telugu', movies: southByLang.te ?? [], viewAllTo: '/explore?language=te' },
    { key: 'ml', label: 'Malayalam', movies: southByLang.ml ?? [], viewAllTo: '/explore?language=ml' },
    { key: 'kn', label: 'Kannada', movies: southByLang.kn ?? [], viewAllTo: '/explore?language=kn' },
  ];

  const regionalByLang = homeData?.regionalByLanguage ?? {};
  const regionalTabs: CarouselTab[] = [
    { key: 'all', label: 'All Regional', movies: homeData?.regionalIndian ?? [], viewAllTo: '/explore?industry=Regional+Indian' },
    { key: 'bn', label: 'Bengali', movies: regionalByLang.bn ?? [], viewAllTo: '/explore?language=bn' },
    { key: 'mr', label: 'Marathi', movies: regionalByLang.mr ?? [], viewAllTo: '/explore?language=mr' },
    { key: 'pa', label: 'Punjabi', movies: regionalByLang.pa ?? [], viewAllTo: '/explore?language=pa' },
  ];

  const intlByLang = homeData?.internationalByLanguage ?? {};
  const intlTabs: CarouselTab[] = [
    { key: 'all', label: 'All World Cinema', movies: homeData?.international ?? [], viewAllTo: '/explore?industry=International' },
    { key: 'ko', label: 'Korean', movies: intlByLang.ko ?? [], viewAllTo: '/explore?language=ko' },
    { key: 'ja', label: 'Japanese', movies: intlByLang.ja ?? [], viewAllTo: '/explore?language=ja' },
    { key: 'fr', label: 'French', movies: intlByLang.fr ?? [], viewAllTo: '/explore?language=fr' },
    { key: 'es', label: 'Spanish', movies: intlByLang.es ?? [], viewAllTo: '/explore?language=es' },
  ];

  const indianClassics = homeData?.indianClassics ?? [];
  const hiddenGems = homeData?.hiddenGems ?? movies.filter((m) => m.isHiddenGem);

  const genreCounts = getAllGenres(movies)
    .slice(0, 8)
    .map((genre) => ({
      genre,
      count: movies.filter((m) => m.genres.includes(genre)).length,
    }));

  if (loading || !heroMovie) {
    return (
      <div className="cv-container pb-16 pt-28">
        <div className="cv-skeleton mb-14 h-[62vh] w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-16 md:gap-20">
      {/* 1. Featured Movie */}
      <HeroBanner movie={heroMovie} />

      {/* 2. Trending Now */}
      <MovieCarousel
        eyebrow="Global Pulse"
        title="Trending Now"
        movies={trending}
        viewAllTo="/explore?sort=popularity-desc"
        viewAllLabel="View All"
      />

      {/* Phase 5 Personalized Homepage Sections */}
      {personalized && personalized.recommendedForYou.length > 0 && (
        <MovieCarousel
          eyebrow={
            personalized.personalized
              ? 'Tailored to Your Taste'
              : personalized.isGuest
                ? 'Curated Starting Point'
                : 'Build Your Taste Profile'
          }
          title="Recommended For You"
          subtitle={
            personalized.personalized
              ? `Hybrid TF-IDF & preference picks${
                  personalized.excludedWatchedCount > 0
                    ? ` · ${personalized.excludedWatchedCount} watched excluded`
                    : ''
                }${personalized.tmdbFallback ? ' · Local catalog backup' : ''}.`
              : 'Sign in and rate or save films to unlock deeply personalized recommendations.'
          }
          movies={personalized.recommendedForYou}
          viewAllTo="/discover"
          viewAllLabel="AI Discovery"
        />
      )}

      {personalized && personalized.becauseYouWatched.items.length > 0 && (
        <MovieCarousel
          eyebrow="Viewing History"
          title={
            personalized.becauseYouWatched.seedTitle
              ? `Because You Watched ${personalized.becauseYouWatched.seedTitle}`
              : 'Because You Watched'
          }
          subtitle="Similar narrative themes, genres, and cinema sensibilities drawn from your watched list."
          movies={personalized.becauseYouWatched.items}
          viewAllTo="/watchlist"
          viewAllLabel="View Watchlist"
        />
      )}

      {personalized && personalized.basedOnYourRatings.items.length > 0 && (
        <MovieCarousel
          eyebrow="High-Rated Signal"
          title={
            personalized.basedOnYourRatings.seedTitle
              ? `Based on Your Ratings`
              : 'Based on Your Ratings'
          }
          subtitle={
            personalized.basedOnYourRatings.seedTitle
              ? `Inspired by ${personalized.basedOnYourRatings.seedTitle} (${personalized.basedOnYourRatings.seedRating}/10).`
              : 'Films matching your highest personal ratings.'
          }
          movies={personalized.basedOnYourRatings.items}
          viewAllTo="/profile"
          viewAllLabel="Your Ratings"
        />
      )}

      {personalized && personalized.yourFavouriteGenres.items.length > 0 && (
        <MovieCarousel
          eyebrow="Genre Affinity"
          title="Your Favourite Genres"
          subtitle={
            personalized.yourFavouriteGenres.genres.length > 0
              ? `Curated across ${personalized.yourFavouriteGenres.genres.join(', ')}.`
              : 'Diverse acclaimed picks across core genres.'
          }
          movies={personalized.yourFavouriteGenres.items}
          viewAllTo={
            personalized.yourFavouriteGenres.genres[0]
              ? `/explore?genre=${encodeURIComponent(personalized.yourFavouriteGenres.genres[0])}`
              : '/explore'
          }
          viewAllLabel="Explore Genres"
        />
      )}

      {personalized && personalized.hiddenGemsForYou.length > 0 && (
        <MovieCarousel
          eyebrow="Under-the-Radar Picks"
          title="Hidden Gems For You"
          subtitle="Acclaimed, lesser-known titles matched to your language and genre preferences."
          movies={personalized.hiddenGemsForYou}
          viewAllTo="/explore?collection=hidden-gems&sort=rating-desc"
          viewAllLabel="View All"
        />
      )}

      {/* 3. Bollywood Spotlight */}
      {bollywood.length > 0 && (
        <MovieCarousel
          eyebrow="Hindi Cinema"
          title="Bollywood Spotlight"
          subtitle="Trending, acclaimed, and contemporary storytelling from Mumbai's Hindi film industry."
          movies={bollywood}
          viewAllTo="/bollywood"
          viewAllLabel="Explore Bollywood"
        />
      )}

      {/* 4. Hollywood Collection */}
      {hollywood.length > 0 && (
        <MovieCarousel
          eyebrow="English Language"
          title="Hollywood Collection"
          movies={hollywood}
          viewAllTo="/explore?industry=Hollywood&sort=popularity-desc"
          viewAllLabel="View All"
        />
      )}

      {/* 5. South Indian Cinema (Tamil, Telugu, Malayalam, Kannada) */}
      {(homeData?.southIndian?.length ?? 0) > 0 && (
        <MovieCarousel
          eyebrow="Distinct Regional Voices"
          title="South Indian Cinema"
          subtitle="Separate, celebrated traditions across Tamil, Telugu, Malayalam, and Kannada film industries."
          movies={homeData?.southIndian ?? []}
          tabs={southTabs}
          viewAllLabel="View All"
        />
      )}

      {/* 6. Regional Indian Cinema (Bengali, Marathi, Punjabi) */}
      {(homeData?.regionalIndian?.length ?? 0) > 0 && (
        <MovieCarousel
          eyebrow="Across India"
          title="Regional Indian Cinema"
          subtitle="Award-winning storytelling in Bengali, Marathi, Punjabi, and regional Indian languages."
          movies={homeData?.regionalIndian ?? []}
          tabs={regionalTabs}
          viewAllLabel="View All"
        />
      )}

      {/* 7. International Cinema (Korean, Japanese, French, Spanish) */}
      {(homeData?.international?.length ?? 0) > 0 && (
        <MovieCarousel
          eyebrow="World Cinema"
          title="International Cinema"
          subtitle="Masterworks from Korea, Japan, France, Spain, and beyond."
          movies={homeData?.international ?? []}
          tabs={intlTabs}
          viewAllLabel="View All"
        />
      )}

      {/* 8. Indian Classics */}
      {indianClassics.length > 0 && (
        <MovieCarousel
          eyebrow="Timeless Heritage"
          title="Indian Classics"
          subtitle="Enduring classics across Hindi, Tamil, Telugu, Malayalam, Bengali, and Marathi cinema."
          movies={indianClassics}
          viewAllTo="/explore?collection=indian-classics&sort=rating-desc"
          viewAllLabel="View All"
        />
      )}

      {/* 9. Hidden Gems */}
      <section className="cv-container" aria-label="Hidden Gems">
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="cv-eyebrow mb-2">Curator’s Vault</p>
            <h2 className="font-display text-2xl font-medium tracking-tight md:text-3xl" style={{ color: 'var(--text)' }}>
              Hidden Gems
            </h2>
            <p className="mt-1.5 max-w-xl text-sm" style={{ color: 'var(--text-muted)' }}>
              Acclaimed, under-the-radar cinema rewarded on closer viewing.
            </p>
          </div>
          <Link
            to="/explore?collection=hidden-gems&sort=rating-desc"
            className="text-xs font-medium uppercase tracking-[0.14em] hover:opacity-80"
            style={{ color: 'var(--accent)' }}
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5 xl:grid-cols-6">
          {hiddenGems.slice(0, 12).map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </section>

      {/* AI Discovery Callout */}
      <section className="cv-container" aria-label="AI Discovery introduction">
        <div className="cv-film-grain relative overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--accent-border)' }}>
          <img
            src="/assets/hero-discovery.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(16,16,15,0.95) 0%, rgba(16,16,15,0.82) 52%, rgba(16,16,15,0.42) 100%)',
            }}
          />
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 px-7 py-12 md:flex-row md:items-center md:px-12 md:py-16">
            <div className="max-w-xl">
              <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                <Sparkles size={13} />
                Multilingual Discovery
              </p>
              <h2 className="font-display text-3xl font-medium leading-tight text-[#F5F1E8] md:text-4xl">
                Try “Malayalam mystery movies” or “Movies similar to 3 Idiots”.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#CBC5B8] md:text-base">
                Natural-language discovery powered by live TMDB metadata and TF-IDF cosine ranking
                across Hindi, South Indian, regional, Hollywood, and world cinema.
              </p>
            </div>

            <Link to="/discover" className="shrink-0">
              <GoldButton size="lg">
                Open AI Discovery
                <ArrowRight size={16} />
              </GoldButton>
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Discover by Genre */}
      <section className="cv-container" aria-label="Discover by Genre">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="cv-eyebrow mb-2">Taxonomy</p>
            <h2 className="font-display text-2xl font-medium tracking-tight md:text-3xl" style={{ color: 'var(--text)' }}>
              Discover by Genre
            </h2>
          </div>
          <Link
            to="/explore#genres"
            className="text-xs font-medium uppercase tracking-[0.14em] hover:opacity-80"
            style={{ color: 'var(--accent)' }}
          >
            All Genres
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {genreCounts.map(({ genre, count }) => (
            <GenreCard
              key={genre}
              genre={genre}
              count={count}
              subtitle={GENRE_SUBTITLES[genre]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
