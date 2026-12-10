import type { Metadata } from 'next';
import fs from 'node:fs';
import path from 'node:path';
import { weddingData } from '@/config/weddingData';
import { InvitationApp } from '@/components/InvitationApp';

type SearchParamsPromise = Promise<{ [key: string]: string | string[] | undefined }>;

function extractGuestName(raw: string | string[] | undefined): string {
  const val = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = (val ?? '').trim();
  return trimmed.length > 0 ? trimmed.slice(0, 100) : 'Tamu Undangan Terhormat';
}

function detectCustomBgmUrl(): string | null {
  const candidates = [
    weddingData.assets.bgmUrl,
    weddingData.assets.fallbackBgmUrl,
  ];
  for (const rel of candidates) {
    const abs = path.join(process.cwd(), 'public', rel.replace(/^\//, ''));
    if (fs.existsSync(abs)) return rel;
  }
  return null;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}): Promise<Metadata> {
  const params = await searchParams;
  const guestName = extractGuestName(params.to);
  const ogUrl = `/api/og?to=${encodeURIComponent(guestName)}`;

  return {
    title: `Undangan Pernikahan ${weddingData.coupleTitle} — ${guestName}`,
    description: `Kepada Yth. ${guestName}, kami mengundang Anda menghadiri pernikahan ${weddingData.bride.fullName} & ${weddingData.groom.fullName}.`,
    openGraph: {
      title: `The Wedding of ${weddingData.coupleTitle}`,
      description: `Khusus untuk ${guestName} • ${weddingData.akad.dateDisplay}`,
      images: [ogUrl],
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const params = await searchParams;
  const guestName = extractGuestName(params.to);
  const detectedBgmUrl = detectCustomBgmUrl();

  return (
    <InvitationApp
      initialGuestName={guestName}
      detectedBgmUrl={detectedBgmUrl}
    />
  );
}
