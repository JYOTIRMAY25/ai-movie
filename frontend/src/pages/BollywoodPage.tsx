import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Sparkles } from 'lucide-react';
import type { BollywoodCatalogData } from '../types/movie';
import { fetchBollywoodCatalog } from '../services/api';
import { HeroBanner } from '../components/HeroBanner';
import { MovieCarousel, type CarouselTab } from '../components/MovieCarousel';
import { SkeletonCard } from '../components/SkeletonCard';
import { GoldButton } from '../components/GoldButton';

export function BollywoodPage() {
  const [data, setData] = useState<BollywoodCatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchBollywoodCatalog()
      .then((res) => {
        if (!active) return;
        setData(res);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to reach the live Bollywood TMDB endpoint. Ensure api_server.py is running.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="cv-container pb-16 pt-28">
        <div className="cv-skeleton mb-14 h-[58vh] w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="cv-container flex min-h-[70vh] flex-col items-center justify-center pb-16 pt-28 text-center">
        <Film size={32} style={{ color: 'var(--accent)' }} className="mb-4" />
        <h1 className="font-display text-3xl font-medium" style={{ color: 'var(--text)' }}>
          Bollywood Hub Unavailable
        </h1>
        <p className="mt-2 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
          {error}
        </p>
        <Link to="/explore?language=hi" className="mt-6">
          <GoldButton>Browse Explore</GoldButton>
        </Link>
      </div>
    );
  }

  const genreTabs: CarouselTab[] = Object.entries(data.byGenre).map(([genre, movies]) => ({
    key: genre,
    label: genre,
    movies,
    viewAllTo: `/explore?language=hi&genre=${encodeURIComponent(genre)}`,
  }));

  return (
    <div className="flex flex-col gap-16 md:gap-20">
      {data.hero && <HeroBanner movie={data.hero} />}

      <div className="cv-container -mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="cv-eyebrow mb-2">Hindi Language Cinema</p>
          <h2 className="font-display text-3xl font-medium md:text-4xl" style={{ color: 'var(--text)' }}>
            Bollywood Cinema Hub
          </h2>
          <p className="mt-2 max-w-2xl text-sm" style={{ color: 'var(--text-muted)' }}>
            Curated strictly from Hindi-language (`original_language = hi`) TMDB releases—distinct
            from South Indian and regional Indian cinema.
          </p>
        </div>
        <Link to="/discover">
          <GoldButton size="sm">
            <Sparkles size={14} />
            Ask AI Discovery
          </GoldButton>
        </Link>
      </div>

      {/* 1. Trending Bollywood */}
      <MovieCarousel
        eyebrow="Momentum"
        title="Trending Bollywood Movies"
        movies={data.trending}
        viewAllTo="/explore?language=hi&sort=popularity-desc"
      />

      {/* 2. Popular Hindi Movies */}
      <MovieCarousel
        eyebrow="Audience Favorites"
        title="Popular Hindi Movies"
        movies={data.popular}
        viewAllTo="/explore?language=hi&sort=votes-desc"
      />

      {/* 3. New Hindi Releases */}
      <MovieCarousel
        eyebrow="Fresh in Theatres"
        title="New Hindi Releases"
        movies={data.newReleases}
        viewAllTo="/explore?collection=bollywood-new&sort=release-desc"
      />

      {/* 4. Highly Rated Bollywood */}
      <MovieCarousel
        eyebrow="Critical Acclaim"
        title="Highly Rated Bollywood Movies"
        movies={data.topRated}
        viewAllTo="/explore?language=hi&sort=rating-desc"
      />

      {/* 5. Classic Bollywood */}
      <MovieCarousel
        eyebrow="Golden Heritage"
        title="Classic Bollywood Movies"
        subtitle="Landmark Hindi cinema released through 2005."
        movies={data.classics}
        viewAllTo="/explore?language=hi&year=Classic&sort=rating-desc"
      />

      {/* 6. Underrated Hindi */}
      <MovieCarousel
        eyebrow="Hidden Treasures"
        title="Underrated Hindi Movies"
        subtitle="High-rated Hindi films with smaller global vote counts that deserve wider discovery."
        movies={data.underrated}
        viewAllTo="/explore?collection=underrated-hindi&sort=rating-desc"
      />

      {/* 7. Bollywood by Genre */}
      <MovieCarousel
        eyebrow="Browse Hindi Genres"
        title="Bollywood Movies by Genre"
        movies={data.byGenre.Drama ?? []}
        tabs={genreTabs}
        viewAllLabel="View Genre"
      />
    </div>
  );
}
