'use client';

import { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  ExternalLink,
  KeyRound,
  MessageCircle,
  Users,
  Sparkles,
} from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import type { RsvpWishRecord } from '@/lib/validationSchemas';

interface RsvpSummary {
  hadirCount: number;
  totalPax: number;
  tidakHadirCount: number;
  raguCount: number;
  totalEntries: number;
}

export default function AdminPage() {
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');

  const [guestInput, setGuestInput] = useState('Keluarga Besar Bandung');
  const [origin, setOrigin] = useState('http://localhost:3000');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const [wishes, setWishes] = useState<RsvpWishRecord[]>([]);
  const [summary, setSummary] = useState<RsvpSummary | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    fetch('/api/rsvp')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.wishes)) setWishes(data.wishes);
        if (data.summary) setSummary(data.summary);
      })
      .catch(() => {});
  }, [unlocked]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = process.env.NEXT_PUBLIC_ADMIN_PIN || '202612';
    if (pinInput.trim() === expected) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('PIN salah. Default demo PIN: 202612');
    }
  };

  const personalUrl = `${origin}/?to=${encodeURIComponent(
    guestInput.trim() || 'Tamu Undangan'
  )}`;

  const whatsappMessage = `Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\nDengan memohon rahmat Allah SWT, kami mengundang *${
    guestInput.trim() || 'Bapak/Ibu/Saudara/i'
  }* untuk menghadiri pernikahan kami:\n\n*${weddingData.bride.fullName}* & *${
    weddingData.groom.fullName
  }*\n\n${weddingData.akad.dateDisplay}\n${weddingData.akad.venueName} & ${
    weddingData.resepsi.venueName
  }\n\nBuka undangan digital 3D interaktif melalui tautan berikut:\n${personalUrl}\n\nMerupakan kehormatan bagi kami apabila berkenan hadir dan memberikan doa restu.`;

  const copyText = async (text: string, which: 'link' | 'msg') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'link') {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      } else {
        setCopiedMsg(true);
        setTimeout(() => setCopiedMsg(false), 2000);
      }
    } catch {
      // noop
    }
  };

  if (!unlocked) {
    return (
      <div className="min-h-[100dvh] bg-[#090710] text-[#f8f5ff] flex items-center justify-center p-4">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm rounded-3xl border border-[#d8c2ff]/25 bg-[#120e22] p-6 shadow-2xl text-center"
        >
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#4a2c7a]/40 border border-[#d8c2ff]/30 flex items-center justify-center mb-4">
            <KeyRound className="w-5 h-5 text-[#7ce8ff]" />
          </div>
          <h1 className="font-editorial text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-xs text-[#d8c2ff]/75 mt-1 mb-5">
            {weddingData.projectTitle} • Generator Link &amp; Rekap RSVP
          </p>

          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Masukkan PIN (202612)"
            className="w-full rounded-xl border border-white/15 bg-[#090710] px-4 py-3 text-sm text-center tracking-widest text-white focus:outline-none focus:ring-2 focus:ring-[#9b72cf]"
          />
          {pinError && <p className="text-xs text-rose-400 mt-2">{pinError}</p>}

          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#7ce8ff] to-[#d8c2ff] text-[#090710] font-bold text-sm py-3 cursor-pointer"
          >
            Masuk Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] h-[100dvh] overflow-y-auto bg-[#090710] text-[#f8f5ff] p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#7ce8ff]">
              {weddingData.projectTitle}
            </p>
            <h1 className="font-editorial text-3xl font-bold">
              Generator Link &amp; Rekap RSVP
            </h1>
          </div>
          <a
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d8c2ff]/30 bg-white/5 px-4 py-2 text-xs font-semibold hover:bg-white/10"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#d8c2ff]" />
            <span>Lihat Undangan 3D</span>
          </a>
        </header>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Total Pax Hadir" value={summary.totalPax} accent="text-[#7ce8ff]" />
            <StatCard label="Konfirmasi Hadir" value={summary.hadirCount} accent="text-emerald-400" />
            <StatCard label="Masih Ragu" value={summary.raguCount} accent="text-amber-300" />
            <StatCard label="Total Ucapan" value={summary.totalEntries} accent="text-[#d8c2ff]" />
          </div>
        )}

        {/* Guest Link Generator */}
        <section className="rounded-3xl border border-white/10 bg-[#120e22] p-5 sm:p-6 space-y-4">
          <h2 className="font-editorial text-xl font-bold flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-[#7ce8ff]" />
            <span>Generator Undangan WhatsApp</span>
          </h2>

          <div>
            <label className="block text-xs text-[#d8c2ff]/80 mb-1.5">
              Nama Tamu Undangan
            </label>
            <input
              type="text"
              value={guestInput}
              onChange={(e) => setGuestInput(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#090710] px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#9b72cf]"
            />
          </div>

          <div className="rounded-xl border border-white/10 bg-[#090710]/70 p-3 flex items-center justify-between gap-3">
            <code className="text-xs text-[#7ce8ff] break-all">{personalUrl}</code>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copyText(personalUrl, 'link')}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Tersalin' : 'Salin Link'}</span>
              </button>
              <a
                href={personalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-[#4a2c7a] px-3 py-1.5 text-xs font-semibold hover:bg-[#5b3894]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyText(whatsappMessage, 'msg')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7ce8ff] to-[#d8c2ff] text-[#090710] px-4 py-2.5 text-xs font-bold cursor-pointer"
            >
              {copiedMsg ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedMsg ? 'Teks WA Tersalin!' : 'Salin Teks Undangan WhatsApp'}</span>
            </button>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2c6e58] text-white px-4 py-2.5 text-xs font-bold hover:bg-[#245947]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Kirim via WhatsApp</span>
            </a>
          </div>
        </section>

        {/* RSVP List */}
        <section className="rounded-3xl border border-white/10 bg-[#120e22] p-5 sm:p-6">
          <h2 className="font-editorial text-xl font-bold flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-[#d8c2ff]" />
            <span>Daftar Konfirmasi &amp; Ucapan ({wishes.length})</span>
          </h2>
          <div className="space-y-3">
            {wishes.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-white/10 bg-[#090710]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{w.guest_name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-[#d8c2ff]">
                      {w.attendance_status} • {w.guest_count} pax
                    </span>
                  </div>
                  <p className="text-xs text-white/80 mt-1">{w.message}</p>
                </div>
                <span className="text-[11px] text-white/45 shrink-0">
                  {new Date(w.created_at).toLocaleDateString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#120e22] p-4">
      <p className="text-[11px] text-[#d8c2ff]/70">{label}</p>
      <p className={`font-editorial text-3xl font-bold mt-1 ${accent}`}>{value}</p>
    </div>
  );
}
