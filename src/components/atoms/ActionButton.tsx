'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ActionButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost';
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<'primary' | 'secondary' | 'ghost', string> = {
  primary:
    'bg-[#f5d283] hover:bg-[#ffe3a3] text-[#090710] font-bold shadow-md border border-transparent',
  secondary:
    'bg-white/[0.08] hover:bg-white/[0.16] text-[#f8f5ff] font-semibold border border-[#f5d283]/30',
  ghost:
    'bg-[#090710]/84 hover:bg-[#090710]/95 text-[#f5d283] font-semibold border border-[#f5d283]/35 shadow-lg',
};

export function ActionButton({
  variant = 'secondary',
  href,
  target,
  rel,
  onClick,
  disabled,
  className,
  ariaLabel,
  children,
}: ActionButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[36px] text-xs transition-colors duration-200 cursor-pointer active:scale-[0.98]',
    VARIANT_CLASSES[variant],
    disabled && 'opacity-60 pointer-events-none',
    className
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        aria-label={ariaLabel}
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={classes}
    >
      {children}
    </button>
  );
}
