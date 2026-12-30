import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  overDarkHero?: boolean;
  className?: string;
}

export function ThemeToggle({ overDarkHero = false, className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${className}`}
      style={
        overDarkHero
          ? {
              backgroundColor: 'rgba(16, 16, 15, 0.42)',
              borderColor: 'rgba(245, 241, 232, 0.25)',
              color: '#F5F1E8',
            }
          : {
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }
      }
    >
      {isDark ? <Sun size={17} strokeWidth={1.75} /> : <Moon size={17} strokeWidth={1.75} />}
    </button>
  );
}
