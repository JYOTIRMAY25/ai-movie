import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface GenreCardProps {
  genre: string;
  count: number;
  subtitle?: string;
}

export function GenreCard({ genre, count, subtitle }: GenreCardProps) {
  return (
    <Link
      to={`/explore?genre=${encodeURIComponent(genre)}`}
      className="group relative flex min-h-[124px] flex-col justify-between overflow-hidden rounded-xl border p-5 transition-all duration-200 hover:-translate-y-0.5"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)',
        }}
      />
      <div className="flex items-start justify-between gap-3">
        <span className="font-display text-xl font-medium tracking-tight" style={{ color: 'var(--text)' }}>
          {genre}
        </span>
        <ArrowUpRight
          size={17}
          className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          style={{ color: 'var(--accent)' }}
        />
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {subtitle ?? 'Curated selection'}
        </span>
        <span
          className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums"
          style={{
            borderColor: 'var(--accent-border)',
            color: 'var(--accent)',
            backgroundColor: 'var(--accent-soft)',
          }}
        >
          {count} {count === 1 ? 'film' : 'films'}
        </span>
      </div>
    </Link>
  );
}
