'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface StatusPillProps {
  active?: boolean;
  tone?: 'gold' | 'cyan';
  onClick?: () => void;
  title?: string;
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
}

const SURFACE_BASE =
  'bg-[#090710]/88 text-[#f8f5ff] border-[#f5d283]/30 shadow-[0_6px_24px_rgba(0,0,0,0.6)] hover:border-[#f5d283]/60';

export function StatusPill({
  active = false,
  tone = 'gold',
  onClick,
  title,
  ariaLabel,
  className,
  children,
}: StatusPillProps) {
  const activeStyle =
    tone === 'cyan'
      ? 'bg-[#7ce8ff] text-[#090710] border-transparent font-semibold'
      : 'bg-[#f5d283] text-[#090710] border-transparent font-semibold';

  const classes = cn(
    'flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium transition-colors duration-200',
    onClick && 'cursor-pointer',
    active ? activeStyle : SURFACE_BASE,
    className
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={ariaLabel ?? title}
        className={classes}
      >
        {children}
      </button>
    );
  }

  return (
    <div title={title} className={classes}>
      {children}
    </div>
  );
}
