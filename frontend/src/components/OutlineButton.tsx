import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface OutlineButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'hero' | 'gold' | 'danger';
  fullWidth?: boolean;
}

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-xs tracking-[0.08em]',
  md: 'px-6 py-2.5 text-sm tracking-[0.04em]',
  lg: 'px-8 py-3.5 text-sm tracking-[0.06em]',
};

export function OutlineButton({
  children,
  size = 'md',
  variant = 'default',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: OutlineButtonProps) {
  const styles =
    variant === 'hero'
      ? {
          color: '#F5F1E8',
          borderColor: 'rgba(245, 241, 232, 0.36)',
          backgroundColor: 'rgba(16, 16, 15, 0.38)',
        }
      : variant === 'gold'
        ? {
            color: 'var(--accent)',
            borderColor: 'var(--accent-border)',
            backgroundColor: 'var(--accent-soft)',
          }
        : variant === 'danger'
          ? {
              color: 'var(--danger)',
              borderColor: 'rgba(212, 123, 113, 0.35)',
              backgroundColor: 'transparent',
            }
          : {
              color: 'var(--text)',
              borderColor: 'var(--border)',
              backgroundColor: 'transparent',
            };

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full border font-medium uppercase backdrop-blur-sm transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      style={styles}
      onMouseEnter={(e) => {
        if (disabled) return;
        if (variant === 'hero') {
          e.currentTarget.style.borderColor = '#C9A45C';
          e.currentTarget.style.backgroundColor = 'rgba(201, 164, 92, 0.16)';
        } else if (variant === 'danger') {
          e.currentTarget.style.backgroundColor = 'var(--danger-soft)';
        } else {
          e.currentTarget.style.borderColor = 'var(--accent)';
          e.currentTarget.style.color = 'var(--accent)';
        }
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        Object.assign(e.currentTarget.style, styles);
      }}
      {...props}
    >
      {children}
    </button>
  );
}
