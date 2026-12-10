import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { weddingData } from '@/config/weddingData';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawGuest = searchParams.get('to')?.trim() || 'Tamu Undangan Terhormat';
  const guestName = rawGuest.slice(0, 72);

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage:
            'linear-gradient(135deg, #090710 0%, #0f294a 45%, #34205c 80%, #090710 100%)',
          color: '#f8f5ff',
          padding: '48px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            border: '2px solid rgba(216, 194, 255, 0.35)',
            borderRadius: '32px',
            backgroundColor: 'rgba(9, 7, 16, 0.58)',
            padding: '40px',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: 20,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: '#f5d283',
              marginBottom: 16,
            }}
          >
            MUGEN CHO &amp; MINAMO • 3D INVITATION
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 68,
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: '#ffffff',
              marginBottom: 10,
            }}
          >
            {weddingData.coupleCodeTitle}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 24,
              color: '#7ce8ff',
              marginBottom: 34,
            }}
          >
            {weddingData.akad.dateDisplay} • {weddingData.akad.venueName}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '20px 44px',
              borderRadius: '20px',
              border: '1px solid rgba(124, 232, 255, 0.38)',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
            }}
          >
            <div style={{ display: 'flex', fontSize: 18, color: '#d8c2ff', marginBottom: 6 }}>
              Undangan Khusus Untuk:
            </div>
            <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, color: '#ffffff' }}>
              {guestName}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
