import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_TITLES: Array<{ match: (path: string) => boolean; title: string; desc: string }> = [
  {
    match: (p) => p === '/',
    title: 'CineVerse AI — Discover Stories. Find Your Cinema.',
    desc: 'Luxury movie discovery across Bollywood, South Indian, Regional Indian, Hollywood, and International cinema.',
  },
  {
    match: (p) => p.startsWith('/bollywood'),
    title: 'Bollywood Cinema Hub — CineVerse AI',
    desc: 'Trending, classic, underrated, and top-rated Hindi cinema curated live from TMDB.',
  },
  {
    match: (p) => p.startsWith('/explore'),
    title: 'Explore Global Cinema — CineVerse AI',
    desc: 'Filter movies by industry, original language, genre, release year, popularity, and rating.',
  },
  {
    match: (p) => p.startsWith('/discover'),
    title: 'AI Discovery — CineVerse AI',
    desc: 'Natural-language movie discovery by mood, genre, language, release year, and similarity.',
  },
  {
    match: (p) => p.startsWith('/search'),
    title: 'Search Cinema — CineVerse AI',
    desc: 'Search films, directors, cast members, genres, and keywords across world cinema.',
  },
  {
    match: (p) => p.startsWith('/watchlist'),
    title: 'Watchlist — CineVerse AI',
    desc: 'Your personal screening list synced with your CineVerse AI account.',
  },
  {
    match: (p) => p.startsWith('/profile'),
    title: 'Profile & Taste Analytics — CineVerse AI',
    desc: 'Manage preferences, ratings, reviews, and view your personal visual taste profile.',
  },
  {
    match: (p) => p.startsWith('/login'),
    title: 'Sign In — CineVerse AI',
    desc: 'Access your CineVerse AI screening room and personalized recommendations.',
  },
  {
    match: (p) => p.startsWith('/register'),
    title: 'Create Account — CineVerse AI',
    desc: 'Join CineVerse AI for persistent watchlists, ratings, reviews, and personalized cinema.',
  },
  {
    match: (p) => p.startsWith('/movie/'),
    title: 'Film Details — CineVerse AI',
    desc: 'Overview, cast, ratings, reviews, and similar film recommendations.',
  },
];

export function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const entry = ROUTE_TITLES.find((r) => r.match(pathname)) ?? ROUTE_TITLES[0];
    document.title = entry.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', entry.desc);
  }, [pathname]);

  return null;
}
