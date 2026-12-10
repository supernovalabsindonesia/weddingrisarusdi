-- 1. Tabel Daftar Tamu (Untuk Personalisasi & Tracking)
CREATE TABLE IF NOT EXISTS public.guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    group_label TEXT DEFAULT 'General',
    max_pax INTEGER DEFAULT 2,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel RSVP & Ucapan Doa (Wishes)
CREATE TABLE IF NOT EXISTS public.rsvp_wishes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guest_name VARCHAR(100) NOT NULL,
    attendance_status VARCHAR(20) NOT NULL CHECK (attendance_status IN ('HADIR', 'TIDAK_HADIR', 'RAGU')),
    guest_count INTEGER NOT NULL DEFAULT 1 CHECK (guest_count BETWEEN 1 AND 5),
    message TEXT NOT NULL CHECK (char_length(message) BETWEEN 2 AND 500),
    character_badge VARCHAR(20) DEFAULT 'BOTH' CHECK (character_badge IN ('GIYU', 'SHINOBU', 'BOTH')),
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index untuk performa query ucapan terbaru
CREATE INDEX IF NOT EXISTS idx_rsvp_wishes_created_at ON public.rsvp_wishes (created_at DESC);

-- Aktifkan Row Level Security (RLS)
ALTER TABLE public.rsvp_wishes ENABLE ROW LEVEL SECURITY;

-- Policy: Publik dapat membaca ucapan yang disetujui/visible
CREATE POLICY "Public can read visible wishes"
ON public.rsvp_wishes FOR SELECT
USING (is_visible = TRUE);

-- Policy: Publik dapat mengirim RSVP/ucapan baru (rate-limited via API Route)
CREATE POLICY "Public can insert wishes"
ON public.rsvp_wishes FOR INSERT
WITH CHECK (TRUE);
