import { NextResponse } from 'next/server';
import { weddingData } from '@/config/weddingData';

function toIcsUtc(iso: string): string {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export async function GET() {
  const nowStamp = toIcsUtc(new Date().toISOString());

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mugen Cho & Minamo//Wedding Invitation//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:akad-${weddingData.hashtag}@mugenchominamo`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toIcsUtc(weddingData.akad.isoStart)}`,
    `DTEND:${toIcsUtc(weddingData.akad.isoEnd)}`,
    `SUMMARY:Akad Nikah ${weddingData.coupleTitle}`,
    `DESCRIPTION:Akad Nikah ${weddingData.groom.fullName} & ${weddingData.bride.fullName}. Lokasi: ${weddingData.akad.venueName}`,
    `LOCATION:${weddingData.akad.venueName}, ${weddingData.akad.address}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:Pengingat H-1 Pernikahan ${weddingData.coupleTitle}`,
    'END:VALARM',
    'END:VEVENT',
    'BEGIN:VEVENT',
    `UID:resepsi-${weddingData.hashtag}@mugenchominamo`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toIcsUtc(weddingData.resepsi.isoStart)}`,
    `DTEND:${toIcsUtc(weddingData.resepsi.isoEnd)}`,
    `SUMMARY:${weddingData.resepsi.title} — ${weddingData.coupleTitle}`,
    `DESCRIPTION:${weddingData.resepsi.title} ${weddingData.bride.fullName} & ${weddingData.groom.fullName}. Dress Code: Ice Blue, Casual Black, atau Broken White.`,
    `LOCATION:${weddingData.resepsi.venueName}, ${weddingData.resepsi.address}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return new NextResponse(icsLines, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="undangan-risa-rusdi.ics"',
      'Cache-Control': 'no-store',
    },
  });
}
