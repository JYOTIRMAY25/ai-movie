import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { ALL_MOODS } from '../services/api';

interface FilterPanelProps {
  genres: string[];
  selectedGenre: string;
  onGenreChange: (genre: string) => void;
  selectedMood?: string;
  onMoodChange?: (mood: string) => void;
  minRating: number;
  onMinRatingChange: (rating: number) => void;
  sortBy?: string;
  onSortChange?: (sort: string) => void;
  onReset: () => void;
  showSort?: boolean;
  showMoods?: boolean;
}

export function FilterPanel({
  genres,
  selectedGenre,
  onGenreChange,
  selectedMood = 'All',
  onMoodChange,
  minRating,
  onMinRatingChange,
  sortBy = 'rating-desc',
  onSortChange,
  onReset,
  showSort = true,
  showMoods = true,
}: FilterPanelProps) {
  const hasActiveFilters =
    selectedGenre !== 'All' || selectedMood !== 'All' || minRating > 0;

  return (
    <div
      className="rounded-xl border p-5 md:p-6"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--text)' }}>
            Curate Selection
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {showSort && onSortChange && (
            <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="uppercase tracking-[0.12em]">Sort</span>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="rounded-full border px-3 py-1.5 text-xs outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              >
                <option value="rating-desc">Highest Rated</option>
                <option value="year-desc">Newest First</option>
                <option value="year-asc">Oldest First</option>
                <option value="title-asc">Title A–Z</option>
                <option value="votes-desc">Most Acclaimed</option>
              </select>
            </label>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer hover:opacity-80"
              style={{
                borderColor: 'var(--accent-border)',
                color: 'var(--accent)',
                backgroundColor: 'var(--accent-soft)',
              }}
            >
              <RotateCcw size={12} />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Genres */}
      <div className="mb-4">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
          Genre
        </p>
        <div className="flex flex-wrap gap-2">
          {['All', ...genres].map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => onGenreChange(genre)}
                className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer"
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
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 pt-2 md:grid-cols-[1fr_240px]">
        {showMoods && onMoodChange && (
          <div>
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
              Atmosphere / Mood
            </p>
            <div className="flex flex-wrap gap-2">
              {['All', ...ALL_MOODS].map((mood) => {
                const active = selectedMood === mood;
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => onMoodChange(mood)}
                    className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent-soft)',
                            borderColor: 'var(--accent)',
                            color: 'var(--accent)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            borderColor: 'var(--border)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    {mood}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="rating-filter"
              className="text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: 'var(--text-muted)' }}
            >
              Minimum Rating
            </label>
            <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
              {minRating > 0 ? `${minRating.toFixed(1)}+` : 'Any'}
            </span>
          </div>
          <input
            id="rating-filter"
            type="range"
            min={0}
            max={8.5}
            step={0.5}
            value={minRating}
            onChange={(e) => onMinRatingChange(parseFloat(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
