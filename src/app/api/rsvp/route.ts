import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getSupabaseClient } from '@/lib/supabaseClient';
import {
  rsvpSubmissionSchema,
  type RsvpWishRecord,
} from '@/lib/validationSchemas';

const SEED_WISHES: RsvpWishRecord[] = [
  {
    id: 'seed-1',
    guest_name: 'Keluarga Besar Iwan Setiawan',
    attendance_status: 'HADIR',
    guest_count: 4,
    character_badge: 'SHINOBU',
    message:
      'Barakallahu lakuma wa baraka alaikuma Risa & Rusdi! Semoga Allah SWT senantiasa melimpahkan sakinah, mawaddah, wa rahmah hingga ke surga-Nya.',
    created_at: '2026-12-01T09:15:00.000Z',
  },
  {
    id: 'seed-2',
    guest_name: 'Keluarga Besar Wahyu Turnawan',
    attendance_status: 'HADIR',
    guest_count: 4,
    character_badge: 'GIYU',
    message:
      'Selamat menempuh hidup baru Rusdi & Risa. Semoga menjadi pasangan yang saling menenangkan dan selalu dalam lindungan Allah SWT.',
    created_at: '2026-12-03T14:20:00.000Z',
  },
  {
    id: 'seed-3',
    guest_name: 'Tanjiro Kamado & Sahabat Bandung',
    attendance_status: 'HADIR',
    guest_count: 2,
    character_badge: 'BOTH',
    message:
      'Sampai jumpa di Masjid Raya Al-Jabbar dan KOAT Coffee! Siap pakai dress code Ice Blue untuk hari bahagia Risa & Rusdi.',
    created_at: '2026-12-06T07:45:00.000Z',
  },
];

const LOCAL_STORE_PATH = path.join(process.cwd(), 'data', 'rsvp-store.json');
let memoryFallbackStore: RsvpWishRecord[] = [...SEED_WISHES];

// Basic in-memory rate limit map (IP -> last submit timestamp)
const rateLimitMap = new Map<string, number>();

async function readLocalWishes(): Promise<RsvpWishRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Initialize local store cleanly if missing
    try {
      await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
      await fs.writeFile(
        LOCAL_STORE_PATH,
        JSON.stringify(SEED_WISHES, null, 2),
        'utf-8'
      );
      return SEED_WISHES;
    } catch {
      return memoryFallbackStore;
    }
  }
  return memoryFallbackStore;
}

async function writeLocalWish(record: RsvpWishRecord): Promise<void> {
  memoryFallbackStore = [record, ...memoryFallbackStore];
  try {
    const current = await readLocalWishes();
    const updated = [record, ...current];
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(updated, null, 2), 'utf-8');
  } catch {
    // Read-only filesystem (e.g. serverless without Supabase) keeps memoryFallbackStore
  }
}

function summarize(wishes: RsvpWishRecord[]) {
  let hadirCount = 0;
  let totalPax = 0;
  let tidakHadirCount = 0;
  let raguCount = 0;

  for (const w of wishes) {
    if (w.attendance_status === 'HADIR') {
      hadirCount++;
      totalPax += w.guest_count;
    } else if (w.attendance_status === 'TIDAK_HADIR') {
      tidakHadirCount++;
    } else {
      raguCount++;
    }
  }

  return { hadirCount, totalPax, tidakHadirCount, raguCount, totalEntries: wishes.length };
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('rsvp_wishes')
      .select('id, guest_name, attendance_status, guest_count, character_badge, message, created_at')
      .eq('is_visible', true)
      .order('created_at', { ascending: false })
      .limit(100);

    if (!error && data) {
      const wishes = data as RsvpWishRecord[];
      return NextResponse.json({ wishes, summary: summarize(wishes), source: 'supabase' });
    }
  }

  const wishes = await readLocalWishes();
  return NextResponse.json({ wishes, summary: summarize(wishes), source: 'local' });
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const last = rateLimitMap.get(ip) ?? 0;
  if (now - last < 4000) {
    return NextResponse.json(
      { error: 'Mohon tunggu beberapa detik sebelum mengirim ucapan lagi.' },
      { status: 429 }
    );
  }
  rateLimitMap.set(ip, now);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Format JSON tidak valid.' }, { status: 400 });
  }

  const parsed = rsvpSubmissionSchema.safeParse({
    ...(typeof body === 'object' && body !== null ? body : {}),
    guest_count: Number((body as Record<string, unknown>)?.guest_count ?? 1),
    character_badge: (body as Record<string, unknown>)?.character_badge ?? 'BOTH',
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Input tidak valid.' },
      { status: 400 }
    );
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('rsvp_wishes')
      .insert({
        guest_name: parsed.data.guest_name,
        attendance_status: parsed.data.attendance_status,
        guest_count: parsed.data.guest_count,
        character_badge: parsed.data.character_badge,
        message: parsed.data.message,
      })
      .select('id, guest_name, attendance_status, guest_count, character_badge, message, created_at')
      .single();

    if (!error && data) {
      return NextResponse.json({ wish: data, source: 'supabase' }, { status: 201 });
    }
  }

  const newRecord: RsvpWishRecord = {
    id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ...parsed.data,
    created_at: new Date().toISOString(),
  };

  await writeLocalWish(newRecord);
  return NextResponse.json({ wish: newRecord, source: 'local' }, { status: 201 });
}
