'use client';

import { Compass, Film, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';
import { ACT_RANGES } from '@/config/cameraSplineConfig';
import { StatusPill } from '@/components/atoms/StatusPill';

export function TopHudToolbar() {
  const isGateOpened = useInvitationStore((s) => s.isGateOpened);
  const currentAct = useInvitationStore((s) => s.currentAct);
  const interactionMode = useInvitationStore((s) => s.interactionMode);
  const isAudioPlaying = useInvitationStore((s) => s.isAudioPlaying);
  const qualityTier = useInvitationStore((s) => s.qualityTier);
  const cinemaLetterbox = useInvitationStore((s) => s.cinemaLetterbox);
  const setInteractionMode = useInvitationStore((s) => s.setInteractionMode);
  const cycleQualityTier = useInvitationStore((s) => s.cycleQualityTier);
  const toggleCinemaLetterbox = useInvitationStore((s) => s.toggleCinemaLetterbox);
  const showToast = useInvitationStore((s) => s.showToast);

  if (!isGateOpened) return null;

  const currentActMeta = ACT_RANGES.find((a) => a.act === currentAct);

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

  return (
    <div
      className={`fixed inset-x-2.5 sm:inset-x-3.5 z-30 flex items-center justify-between gap-2 pointer-events-none transition-all duration-300 ${
        cinemaLetterbox ? 'top-14 sm:top-16' : 'top-3'
      }`}
    >
      <div className="pointer-events-auto">
        <StatusPill>
          <span className="inline-block w-2 h-2 rounded-full bg-[#f5d283]" />
          <span className="font-semibold tracking-wide truncate max-w-[140px] sm:max-w-none">
            Act {currentAct}: {currentActMeta?.label ?? ''}
          </span>
        </StatusPill>
      </div>

      <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5">
        <StatusPill
          onClick={() => {
            audioManager.playWindChime();
            cycleQualityTier();
          }}
          title="Ubah Kualitas Grafis 3D"
          ariaLabel={`Kualitas Grafis ${qualityTier}`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#f5d283]" />
          <span className="font-bold tracking-wider">
            {qualityTier === 'MEDIUM' ? 'MED' : qualityTier}
          </span>
        </StatusPill>

        <StatusPill
          active={cinemaLetterbox}
          tone="gold"
          onClick={() => {
            audioManager.playWindChime();
            toggleCinemaLetterbox();
          }}
          title="Mode Bioskop 21:9"
          ariaLabel="Mode Bioskop 21:9"
        >
          <Film className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">21:9</span>
        </StatusPill>

        <StatusPill
          active={interactionMode === 'FREE_EXPLORE'}
          tone="cyan"
          onClick={handleToggleFreeExplore}
          title="Mode Jelajah 3D"
          ariaLabel="Mode Jelajah 3D"
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">3D Look</span>
        </StatusPill>

        <StatusPill
          onClick={() => audioManager.toggleAudio()}
          title="Go Shiina ft. Nami Nakagawa — Kamado Tanjirou no Uta"
          ariaLabel={isAudioPlaying ? 'Matikan Musik' : 'Putar Musik'}
          className="h-8"
        >
          {isAudioPlaying ? (
            <Volume2 className="w-3.5 h-3.5 text-[#7ce8ff]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 opacity-60" />
          )}
          <span className="hidden md:inline text-[11px] text-[#f5d283]/95 max-w-[165px] truncate">
            Kamado Tanjirou no Uta
          </span>
        </StatusPill>
      </div>
    </div>
  );
}
