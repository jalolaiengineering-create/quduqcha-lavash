import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  block?: boolean;
  loading?: boolean;
};

// Liquid glass: asosiy — qora shisha + yashil nur, ikkilamchi — oq xira shisha
const variants = {
  primary: 'liquid glow-brand',
  secondary: 'liquid-light',
  ghost: 'bg-transparent text-brand',
  danger: 'liquid-light text-danger',
};

// Rasmdagidek kapsula shakli
const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-[54px] px-6 text-base',
};

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn('inline-block h-5 w-5 animate-spin rounded-full border-[2.5px] border-current border-r-transparent', className)}
      role="status"
      aria-label="Yuklanmoqda"
    />
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  loading,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold transition-transform duration-150 active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100',
        variants[variant],
        sizes[size],
        block && 'w-full',
        className
      )}
      {...rest}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
}
