'use client';

import { Droplets, Sparkles } from 'lucide-react';
import { cn } from '@/lib/cn';

interface BrideGroomProfileProps {
  fullName: string;
  parents: string;
  instagram: string;
  instagramUrl: string;
  tone: 'lavender' | 'cyan';
}

export function BrideGroomProfile({
  fullName,
  parents,
  instagram,
  instagramUrl,
  tone,
}: BrideGroomProfileProps) {
  const isLavender = tone === 'lavender';

  return (
    <div>
      <h2
        className={cn(
          'font-calligraphy text-[clamp(1.55rem,5vw,2.25rem)] leading-tight',
          isLavender ? 'text-[#d8c2ff]' : 'text-[#7ce8ff]'
        )}
      >
        {fullName}
      </h2>
      <p className="text-[11px] sm:text-xs text-[#f8f5ff]/85 mt-0.5 leading-snug">
        {parents}
      </p>
      <a
        href={instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'mt-1 inline-flex items-center gap-1 rounded-full bg-white/[0.07] border px-3 py-0.5 text-xs font-semibold hover:bg-white/[0.14] transition-colors',
          isLavender
            ? 'border-[#d8c2ff]/35 text-[#d8c2ff]'
            : 'border-[#7ce8ff]/35 text-[#7ce8ff]'
        )}
      >
        {isLavender ? (
          <Sparkles className="w-3 h-3 text-[#d8c2ff]" />
        ) : (
          <Droplets className="w-3 h-3 text-[#7ce8ff]" />
        )}
        <span>{instagram}</span>
      </a>
    </div>
  );
}
