import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface GoldButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-xs tracking-[0.08em]',
  md: 'px-6 py-2.5 text-sm tracking-[0.04em]',
  lg: 'px-8 py-3.5 text-sm tracking-[0.06em]',
};

export function GoldButton({
  children,
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: GoldButtonProps) {
  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold uppercase transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      style={{
        backgroundColor: 'var(--accent)',
        color: 'var(--accent-contrast)',
        boxShadow: '0 8px 24px -10px rgba(201, 164, 92, 0.45)',
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.backgroundColor = 'var(--accent)';
      }}
      {...props}
    >
      {children}
    </button>
  );
}
