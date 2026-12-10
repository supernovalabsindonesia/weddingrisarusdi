'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function SectionEyebrow({
  children,
  tone = 'gold',
  className,
}: {
  children: ReactNode;
  tone?: 'gold' | 'cyan';
  className?: string;
}) {
  return (
    <p
      className={cn(
        'font-editorial text-[11px] uppercase tracking-[0.24em] font-bold',
        tone === 'cyan' ? 'text-[#7ce8ff]' : 'text-[#f5d283]',
        className
      )}
    >
      {children}
    </p>
  );
}
