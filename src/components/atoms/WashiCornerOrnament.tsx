'use client';

export function WashiCornerOrnament({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-2 rounded-[1.35rem] border border-[#f5d283]/25" />
      <span className="pointer-events-none absolute -top-2 -left-2 w-3 h-3 border-t-2 border-l-2 border-[#f5d283]/65 rounded-tl-md" />
      <span className="pointer-events-none absolute -top-2 -right-2 w-3 h-3 border-t-2 border-r-2 border-[#f5d283]/65 rounded-tr-md" />
      <span className="pointer-events-none absolute -bottom-2 -left-2 w-3 h-3 border-b-2 border-l-2 border-[#f5d283]/65 rounded-bl-md" />
      <span className="pointer-events-none absolute -bottom-2 -right-2 w-3 h-3 border-b-2 border-r-2 border-[#f5d283]/65 rounded-br-md" />
      {children}
    </div>
  );
}
