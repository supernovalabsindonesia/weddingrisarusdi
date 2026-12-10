'use client';

import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  targetIso: string;
  theme?: 'light' | 'dark';
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeRemaining(targetIso: string): TimeRemaining {
  const target = new Date(targetIso).getTime();
  const now = Date.now();
  const diff = Math.max(0, target - now);

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPast: false,
  };
}

export function CountdownTimer({ targetIso, theme = 'light' }: CountdownTimerProps) {
  const [time, setTime] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    setTime(computeRemaining(targetIso));
    const id = setInterval(() => {
      setTime(computeRemaining(targetIso));
    }, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  const boxes = [
    { label: 'Hari', value: time ? String(time.days).padStart(2, '0') : '--' },
    { label: 'Jam', value: time ? String(time.hours).padStart(2, '0') : '--' },
    { label: 'Menit', value: time ? String(time.minutes).padStart(2, '0') : '--' },
    { label: 'Detik', value: time ? String(time.seconds).padStart(2, '0') : '--' },
  ];

  const boxStyle =
    theme === 'light'
      ? 'bg-white/95 border-[#4a2c7a]/20 text-[#1b1a26] shadow-sm'
      : 'bg-[#110d1d]/90 border-[#d8c2ff]/25 text-[#f8f5ff]';

  const labelStyle = theme === 'light' ? 'text-[#4a2c7a]' : 'text-[#d8c2ff]';

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3" aria-label="Hitung mundur acara">
      {boxes.map((item) => (
        <div
          key={item.label}
          className={`flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl border ${boxStyle}`}
        >
          <span className="font-editorial text-xl sm:text-2xl font-bold leading-none tabular-nums">
            {item.value}
          </span>
          <span className={`text-[10px] uppercase tracking-widest mt-1 font-medium ${labelStyle}`}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
