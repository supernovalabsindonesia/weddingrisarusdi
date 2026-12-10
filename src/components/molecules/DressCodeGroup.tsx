'use client';

import { DressCodeSwatch } from '@/components/atoms/DressCodeSwatch';

export interface DressCodeItemProps {
  readonly name: string;
  readonly hex: string;
  readonly borderHex: string;
  readonly textHex: string;
}

export function DressCodeGroup({
  title,
  items,
}: {
  title: string;
  items: readonly DressCodeItemProps[];
}) {
  return (
    <div className="mt-2 pt-2 border-t border-white/10">
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#f5d283] font-bold mb-1.5">
        {title}
      </p>
      <div className="flex items-center justify-center gap-1.5 flex-wrap">
        {items.map((swatch) => (
          <DressCodeSwatch
            key={swatch.name}
            name={swatch.name}
            hex={swatch.hex}
            borderHex={swatch.borderHex}
            textHex={swatch.textHex}
          />
        ))}
      </div>
    </div>
  );
}
