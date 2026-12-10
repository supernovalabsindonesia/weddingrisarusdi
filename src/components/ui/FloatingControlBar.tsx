'use client';

import { useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Compass,
  Film,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';
import { ACT_RANGES } from '@/config/cameraSplineConfig';

const RING_RADIUS = 23;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function FloatingControlBar() {
  const isGateOpened = useInvitationStore((s) => s.isGateOpened);
  const currentAct = useInvitationStore((s) => s.currentAct);
  const interactionMode = useInvitationStore((s) => s.interactionMode);
  const isAudioPlaying = useInvitationStore((s) => s.isAudioPlaying);
  const qualityTier = useInvitationStore((s) => s.qualityTier);
  const cinemaLetterbox = useInvitationStore((s) => s.cinemaLetterbox);
  const toastMessage = useInvitationStore((s) => s.toastMessage);
  const setInteractionMode = useInvitationStore((s) => s.setInteractionMode);
  const cycleQualityTier = useInvitationStore((s) => s.cycleQualityTier);
  const toggleCinemaLetterbox = useInvitationStore((s) => s.toggleCinemaLetterbox);
  const showToast = useInvitationStore((s) => s.showToast);

  const ringRef = useRef<SVGCircleElement>(null);

  // Direct DOM strokeDashoffset sync via transient Zustand subscribe (zero 60fps React re-renders)
  useEffect(() => {
    const updateRing = (p: number) => {
      if (!ringRef.current) return;
      const clamped = Math.max(0, Math.min(1, p));
      ringRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - clamped));
    };
    updateRing(useInvitationStore.getState().progress);
    return useInvitationStore.subscribe((state, prev) => {
      if (state.progress !== prev.progress) {
        updateRing(state.progress);
      }
    });
  }, [isGateOpened]);

  if (!isGateOpened) return null;

  const isPlayingCinematic = interactionMode === 'AUTO_CINEMATIC';

  const handleTogglePlay = () => {
    audioManager.playWindChime();
    if (isPlayingCinematic) {
      setInteractionMode('SCROLL_MANUAL');
    } else {
      if (useInvitationStore.getState().progress >= 0.99) {
        useInvitationStore.getState().triggerReplay();
      } else {
        setInteractionMode('AUTO_CINEMATIC');
      }
    }
  };

  const handleToggleFreeExplore = () => {
    audioManager.playWindChime();
    if (interactionMode === 'FREE_EXPLORE') {
      setInteractionMode('SCROLL_MANUAL');
      showToast('Kembali ke kontrol scroll timeline');
    } else {
      setInteractionMode('FREE_EXPLORE');
      showToast('Mode Jelajah 3D Aktif — geser layar untuk melihat sekeliling');
    }
  };

  const handleToggleLetterbox = () => {
    audioManager.playWindChime();
    toggleCinemaLetterbox();
  };

  const handleToggleAudio = () => {
    audioManager.toggleAudio();
  };

  const pillSurface =
    'bg-[#090710]/88 text-[#f8f5ff] border-[#f5d283]/30 shadow-[0_6px_24px_rgba(0,0,0,0.6)] hover:border-[#f5d283]/60 transition-colors duration-200';

  const currentActMeta = ACT_RANGES.find((a) => a.act === currentAct);

  return (
    <>
      {/* Top Floating HUD: Act Badge + Quality Tier + Cinema 21:9 + 3D Look + OST Pill */}
      <div
        className={`fixed inset-x-3 z-30 flex items-center justify-between gap-2 pointer-events-none transition-all duration-300 ${
          cinemaLetterbox ? 'top-14 sm:top-16' : 'top-3'
        }`}
      >
        <div
          className={`pointer-events-auto flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs ${pillSurface}`}
        >
          <span className="inline-block w-2 h-2 rounded-full bg-[#f5d283]" />
          <span className="font-semibold tracking-wide">
            Act {currentAct}: {currentActMeta?.label ?? ''}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              audioManager.playWindChime();
              cycleQualityTier();
            }}
            title="Ubah Kualitas Grafis 3D"
            aria-label={`Kualitas Grafis ${qualityTier}`}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-bold tracking-wider cursor-pointer ${pillSurface}`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#f5d283]" />
            <span>{qualityTier === 'MEDIUM' ? 'MED' : qualityTier}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleLetterbox}
            title="Mode Bioskop 21:9"
            aria-label="Mode Bioskop 21:9"
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              cinemaLetterbox
                ? 'bg-[#f5d283] text-[#090710] border-transparent font-semibold'
                : pillSurface
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-xs">21:9</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFreeExplore}
            title="Mode Jelajah 3D"
            aria-label="Mode Jelajah 3D"
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              interactionMode === 'FREE_EXPLORE'
                ? 'bg-[#7ce8ff] text-[#090710] border-transparent font-semibold'
                : pillSurface
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-xs">3D Look</span>
          </button>

          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={isAudioPlaying ? 'Matikan Musik' : 'Putar Musik'}
            title="Go Shiina ft. Nami Nakagawa — Kamado Tanjirou no Uta"
            className={`relative flex items-center gap-1.5 h-8 rounded-full border px-2.5 cursor-pointer ${pillSurface}`}
          >
            {isAudioPlaying ? (
              <Volume2 className="w-3.5 h-3.5 text-[#7ce8ff]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 opacity-60" />
            )}
            <span className="hidden md:inline text-[11px] font-medium text-[#f5d283]/95 max-w-[165px] truncate">
              Kamado Tanjirou no Uta
            </span>
          </button>
        </div>
      </div>

      {/* Toast Feedback Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-40 rounded-full bg-[#090710]/94 text-[#f8f5ff] border border-[#f5d283]/40 px-4 py-2 text-xs font-medium shadow-xl whitespace-nowrap"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Center: ONLY a Single Transparent Circular Play / Pause Button */}
      <div
        className={`fixed inset-x-0 z-30 flex justify-center pointer-events-none transition-all duration-300 ${
          cinemaLetterbox ? 'bottom-12 sm:bottom-16' : 'bottom-5'
        }`}
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlayingCinematic ? 'Jeda Perjalanan 3D' : 'Putar Perjalanan 3D'}
          title={isPlayingCinematic ? 'Jeda Perjalanan 3D' : 'Putar Perjalanan 3D'}
          data-testid="bottom-play-toggle"
          className="pointer-events-auto relative flex items-center justify-center w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 backdrop-blur-md border border-white/25 text-white/95 shadow-[0_8px_32px_rgba(0,0,0,0.38)] transition-all duration-200 cursor-pointer"
        >
          <svg
            viewBox="0 0 56 56"
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="28"
              cy="28"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2"
            />
            <circle
              ref={ringRef}
              cx="28"
              cy="28"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(245,210,131,0.9)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE}
            />
          </svg>
          {isPlayingCinematic ? (
            <Pause className="w-5 h-5 relative z-10" />
          ) : (
            <Play className="w-5 h-5 translate-x-0.5 relative z-10" />
          )}
        </button>
      </div>
    </>
  );
}
