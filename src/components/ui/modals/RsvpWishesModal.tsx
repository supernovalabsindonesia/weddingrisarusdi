'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send, Users, Droplets, Sparkles } from 'lucide-react';
import { useInvitationStore } from '@/store/useInvitationStore';
import {
  rsvpSubmissionSchema,
  type RsvpSubmissionInput,
  type RsvpWishRecord,
} from '@/lib/validationSchemas';
import { WashiModalShell } from './WashiModalShell';

export function RsvpWishesModal() {
  const activeModal = useInvitationStore((s) => s.activeModal);
  const guestName = useInvitationStore((s) => s.guestName);
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);
  const showToast = useInvitationStore((s) => s.showToast);

  const isOpen = activeModal === 'RSVP';

  const [wishes, setWishes] = useState<RsvpWishRecord[]>([]);
  const [loadingWishes, setLoadingWishes] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RsvpSubmissionInput>({
    resolver: zodResolver(rsvpSubmissionSchema),
    defaultValues: {
      guest_name: guestName === 'Tamu Undangan Terhormat' ? '' : guestName,
      attendance_status: 'HADIR',
      guest_count: 2,
      character_badge: 'BOTH',
      message: '',
    },
  });

  const selectedBadge = watch('character_badge');

  useEffect(() => {
    if (!isOpen) return;
    setLoadingWishes(true);
    fetch('/api/rsvp')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.wishes)) {
          setWishes(data.wishes);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingWishes(false));
  }, [isOpen]);

  const onSubmit = async (values: RsvpSubmissionInput) => {
    setSubmitting(true);
    const optimisticRecord: RsvpWishRecord = {
      id: `temp-${Date.now()}`,
      ...values,
      created_at: new Date().toISOString(),
    };
    setWishes((prev) => [optimisticRecord, ...prev]);

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Gagal mengirim RSVP');
      }
      if (json.wish) {
        setWishes((prev) =>
          prev.map((w) => (w.id === optimisticRecord.id ? json.wish : w))
        );
      }
      reset({
        guest_name: values.guest_name,
        attendance_status: values.attendance_status,
        guest_count: values.guest_count,
        character_badge: values.character_badge,
        message: '',
      });
      showToast('Terima kasih! Konfirmasi & doa Anda telah tersimpan.');
    } catch (err) {
      setWishes((prev) => prev.filter((w) => w.id !== optimisticRecord.id));
      showToast(err instanceof Error ? err.message : 'Gagal mengirim ucapan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <WashiModalShell
      isOpen={isOpen}
      onClose={() => setActiveModal('NONE')}
      title="RSVP & Ucapan Doa"
      subtitle="Buku Tamu Korps Hashira"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-[#4a2c7a] mb-1">
            Nama Lengkap / Keluarga
          </label>
          <input
            {...register('guest_name')}
            placeholder="Contoh: Tanjiro Kamado & Keluarga"
            className="w-full rounded-xl border border-[#4a2c7a]/20 bg-white/85 px-3.5 py-2.5 text-sm text-[#1b1a26] placeholder:text-[#1b1a26]/40 focus:outline-none focus:ring-2 focus:ring-[#9b72cf]"
          />
          {errors.guest_name && (
            <p className="text-xs text-rose-600 mt-1">{errors.guest_name.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#4a2c7a] mb-1">
              Kehadiran
            </label>
            <select
              {...register('attendance_status')}
              className="w-full rounded-xl border border-[#4a2c7a]/20 bg-white/85 px-3 py-2.5 text-sm text-[#1b1a26] focus:outline-none focus:ring-2 focus:ring-[#9b72cf]"
            >
              <option value="HADIR">InsyaAllah Hadir</option>
              <option value="RAGU">Masih Ragu</option>
              <option value="TIDAK_HADIR">Berhalangan Hadir</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a2c7a] mb-1">
              Jumlah Tamu
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-[#4a2c7a]/60 absolute left-3 top-3 pointer-events-none" />
              <select
                {...register('guest_count', { valueAsNumber: true })}
                className="w-full rounded-xl border border-[#4a2c7a]/20 bg-white/85 pl-9 pr-3 py-2.5 text-sm text-[#1b1a26] focus:outline-none focus:ring-2 focus:ring-[#9b72cf]"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} Orang
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Character Badge Selection */}
        <div>
          <label className="block text-xs font-semibold text-[#4a2c7a] mb-1.5">
            Pilih Lencana Doa
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'GIYU', label: 'Tim Rusdi', color: 'border-[#1d7afc] bg-[#1d7afc]/10 text-[#0f294a]' },
                { id: 'BOTH', label: 'Keduanya', color: 'border-[#9b72cf] bg-[#9b72cf]/15 text-[#4a2c7a]' },
                { id: 'SHINOBU', label: 'Tim Risa', color: 'border-[#a8e6cf] bg-[#a8e6cf]/25 text-[#2c6e58]' },
              ] as const
            ).map((badge) => (
              <button
                key={badge.id}
                type="button"
                onClick={() => setValue('character_badge', badge.id)}
                className={`flex items-center justify-center gap-1 rounded-xl border py-2 px-2 text-xs font-semibold transition-all cursor-pointer ${
                  selectedBadge === badge.id
                    ? `${badge.color} ring-2 ring-[#9b72cf]/50`
                    : 'border-[#4a2c7a]/15 bg-white/60 text-[#1b1a26]/70'
                }`}
              >
                {badge.id === 'GIYU' ? (
                  <Droplets className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{badge.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4a2c7a] mb-1">
            Ucapan &amp; Doa Restu
          </label>
          <textarea
            {...register('message')}
            rows={3}
            placeholder="Tuliskan doa terbaik untuk Risa & Rusdi..."
            className="w-full rounded-xl border border-[#4a2c7a]/20 bg-white/85 px-3.5 py-2.5 text-sm text-[#1b1a26] placeholder:text-[#1b1a26]/40 focus:outline-none focus:ring-2 focus:ring-[#9b72cf]"
          />
          {errors.message && (
            <p className="text-xs text-rose-600 mt-1">{errors.message.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f294a] via-[#4a2c7a] to-[#6b1d2c] text-white font-semibold text-sm py-3 shadow-md hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}</span>
        </button>
      </form>

      {/* Realtime Wishes Feed */}
      <div className="mt-6 pt-4 border-t border-[#4a2c7a]/15">
        <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-[#4a2c7a] mb-3">
          Ucapan Sahabat &amp; Keluarga ({wishes.length})
        </h4>

        {loadingWishes ? (
          <p className="text-xs text-[#4a2c7a]/70 py-4 text-center">
            Memuat doa &amp; ucapan...
          </p>
        ) : (
          <div className="space-y-2.5">
            {wishes.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-[#4a2c7a]/12 bg-white/80 p-3.5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm text-[#1b1a26]">
                    {w.guest_name}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      w.attendance_status === 'HADIR'
                        ? 'bg-emerald-100 text-emerald-800'
                        : w.attendance_status === 'RAGU'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {w.attendance_status === 'HADIR'
                      ? `Hadir (${w.guest_count})`
                      : w.attendance_status === 'RAGU'
                        ? 'Ragu'
                        : 'Berhalangan'}
                  </span>
                </div>
                <p className="text-xs text-[#1b1a26]/85 leading-relaxed">
                  {w.message}
                </p>
                <div className="mt-2 flex items-center justify-between text-[10px] text-[#4a2c7a]/65">
                  <span>
                    {w.character_badge === 'GIYU'
                      ? 'Water Hashira Badge'
                      : w.character_badge === 'SHINOBU'
                        ? 'Insect Hashira Badge'
                        : 'Giyu × Shinobu Badge'}
                  </span>
                  <span>
                    {new Date(w.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </WashiModalShell>
  );
}
