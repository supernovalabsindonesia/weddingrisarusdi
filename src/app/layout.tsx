import type { Metadata, Viewport } from 'next';
import {
  Shojumaru,
  Great_Vibes,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';
import { weddingData } from '@/config/weddingData';

const shojumaru = Shojumaru({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-shojumaru',
  display: 'swap',
});

const greatVibes = Great_Vibes({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-great-vibes',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-cormorant',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#090710',
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: `${weddingData.coupleTitle} — Mugen Chō & Minamo 3D Wedding Invitation`,
  description: `Undangan Pernikahan Digital 3D Interaktif ${weddingData.groom.fullName} & ${weddingData.bride.fullName}. Terinspirasi oleh dualitas Water Hashira & Insect Hashira.`,
  openGraph: {
    title: `The Wedding of ${weddingData.coupleTitle}`,
    description: `${weddingData.akad.dateDisplay} • ${weddingData.resepsi.venueName}`,
    images: ['/api/og'],
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${shojumaru.variable} ${greatVibes.variable} ${cormorant.variable} ${plusJakarta.variable}`}
    >
      <body className="bg-[#090710] text-[#f8f5ff] antialiased selection:bg-[#9b72cf]/30 selection:text-white overflow-hidden">
        {children}
      </body>
    </html>
  );
}
