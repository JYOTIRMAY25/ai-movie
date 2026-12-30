import { Star } from 'lucide-react';

interface RatingBadgeProps {
  rating: number;
  max?: number;
  size?: 'sm' | 'md';
  variant?: 'solid' | 'overlay';
  className?: string;
}

export function RatingBadge({
  rating,
  max = 10,
  size = 'sm',
  variant = 'solid',
  className = '',
}: RatingBadgeProps) {
  const isOverlay = variant === 'overlay';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold tabular-nums ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      } ${className}`}
      style={
        isOverlay
          ? {
              backgroundColor: 'rgba(16, 16, 15, 0.80)',
              borderColor: 'rgba(201, 164, 92, 0.45)',
              color: '#F5F1E8',
              backdropFilter: 'blur(8px)',
            }
          : {
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent)',
            }
      }
      aria-label={`Rated ${rating.toFixed(1)} out of ${max}`}
    >
      <Star
        size={size === 'sm' ? 11 : 13}
        fill={isOverlay ? '#C9A45C' : 'currentColor'}
        stroke={isOverlay ? '#C9A45C' : 'currentColor'}
        aria-hidden="true"
      />
      {rating.toFixed(1)}
    </span>
  );
}
