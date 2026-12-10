'use client';

interface EventScheduleBlockProps {
  title: string;
  dateDisplay: string;
  timeDisplay: string;
  venueName: string;
  address: string;
  eyebrowNumeral: string;
}

export function EventScheduleBlock({
  title,
  dateDisplay,
  timeDisplay,
  venueName,
  address,
  eyebrowNumeral,
}: EventScheduleBlockProps) {
  return (
    <div>
      <p className="font-editorial text-[11px] uppercase tracking-[0.22em] font-bold text-[#f5d283]">
        {eyebrowNumeral} • {title} • {dateDisplay}
      </p>
      <p className="text-xs font-semibold text-[#7ce8ff] mt-0.5">
        {timeDisplay} • <strong className="text-white">{venueName}</strong>
      </p>
      <p className="text-[11px] sm:text-xs text-[#d8c2ff]/88 mt-0.5 leading-snug">
        {address}
      </p>
    </div>
  );
}
