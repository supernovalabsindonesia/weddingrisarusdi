'use client';

export function DressCodeSwatch({
  name,
  hex,
  borderHex,
  textHex,
}: {
  name: string;
  hex: string;
  borderHex: string;
  textHex: string;
}) {
  return (
    <span
      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold border shadow-sm"
      style={{
        backgroundColor: hex,
        borderColor: borderHex,
        color: textHex,
      }}
    >
      {name}
    </span>
  );
}
