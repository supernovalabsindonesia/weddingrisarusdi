'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Pause, Play } from 'lucide-react';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';

const RING_RADIUS = 23;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function PlayProgressButton() {
  const isGateOpened = useInvitationStore((s) => s.isGateOpened);
  const interactionMode = useInvitationStore((s) => s.interactionMode);
  const cinemaLetterbox = useInvitationStore((s) => s.cinemaLetterbox);
  const setInteractionMode = useInvitationStore((s) => s.setInteractionMode);

  const ringRef = useRef<SVGCircleElement>(null);

  // Sync progress strokeDashoffset via GSAP quickSetter + subscribeWithSelector (0 React re-renders)
  useEffect(() => {
    if (!isGateOpened || !ringRef.current) return;
    const setStroke = gsap.quickSetter(ringRef.current, 'strokeDashoffset');
    const apply = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      setStroke(RING_CIRCUMFERENCE * (1 - clamped));
    };

    apply(useInvitationStore.getState().progress);
    return useInvitationStore.subscribe((s) => s.progress, apply);
  }, [isGateOpened]);

  if (!isGateOpened) return null;

  const isPlayingCinematic = interactionMode === 'AUTO_CINEMATIC';

  const handleTogglePlay = () => {
    audioManager.playWindChime();
    if (isPlayingCinematic) {
      setInteractionMode('SCROLL_MANUAL');
    } else if (useInvitationStore.getState().progress >= 0.99) {
      useInvitationStore.getState().triggerReplay();
    } else {
      setInteractionMode('AUTO_CINEMATIC');
    }
  };

  return (
    <div
      className={`fixed inset-x-0 z-30 flex justify-center pointer-events-none transition-all duration-300 ${
        cinemaLetterbox ? 'bottom-12 sm:bottom-16' : 'bottom-4 sm:bottom-5'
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
  );
}
