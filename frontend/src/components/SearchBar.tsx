import { Search, X } from 'lucide-react';
import type { FormEvent } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  large?: boolean;
  submitLabel?: string;
  className?: string;
  autoFocus?: boolean;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search films, directors, actors, or themes...',
  large = false,
  submitLabel = 'Search',
  className = '',
  autoFocus = false,
}: SearchBarProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex w-full items-center gap-2 rounded-full border transition-all duration-200 focus-within:border-[var(--accent)] ${
        large ? 'p-2 pl-5' : 'px-4 py-2'
      } ${className}`}
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
      role="search"
    >
      <Search
        size={large ? 20 : 17}
        className="shrink-0"
        style={{ color: 'var(--accent)' }}
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        aria-label={placeholder}
        className={`w-full min-w-0 bg-transparent outline-none ${
          large ? 'py-2 text-base md:text-lg' : 'py-1 text-sm'
        }`}
        style={{ color: 'var(--text)' }}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer hover:opacity-80"
          style={{ color: 'var(--text-muted)' }}
        >
          <X size={16} />
        </button>
      )}
      {onSubmit && large && (
        <button
          type="submit"
          className="shrink-0 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity cursor-pointer hover:opacity-90"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-contrast)',
          }}
        >
          {submitLabel}
        </button>
      )}
    </form>
  );
}
