import type { ActNumber } from '@/config/cameraSplineConfig';
import type { QualityTier } from '@/config/qualityTiers';

export type InteractionMode = 'AUTO_CINEMATIC' | 'SCROLL_MANUAL' | 'FREE_EXPLORE';
export type ModalType = 'NONE' | 'RSVP' | 'GIFT' | 'GALLERY' | 'EVENT_DETAILS';

export interface TimelineSlice {
  progress: number;
  targetProgress: number;
  velocity: number;
  currentAct: ActNumber;
  isInsideMeadow: boolean;
  reducedMotion: boolean;
  setProgress: (p: number, velocity?: number) => void;
  setTargetProgress: (p: number) => void;
  nudgeTargetProgress: (delta: number) => void;
  jumpToAct: (act: ActNumber) => void;
  jumpToProgress: (p: number) => void;
  triggerReplay: () => void;
  setReducedMotion: (reduced: boolean) => void;
}

export interface InteractionSlice {
  interactionMode: InteractionMode;
  pointerOffset: { x: number; y: number };
  setInteractionMode: (mode: InteractionMode) => void;
  setPointerOffset: (x: number, y: number) => void;
}

export interface UiSlice {
  isAssetsLoaded: boolean;
  loadProgress: number;
  isGateOpened: boolean;
  webglUnavailable: boolean;
  isAudioPlaying: boolean;
  customBgmUrl: string | null;
  qualityTier: QualityTier;
  isManualQuality: boolean;
  cinemaLetterbox: boolean;
  activeModal: ModalType;
  toastMessage: string | null;
  setLoadProgress: (val: number) => void;
  setAssetsLoaded: (loaded: boolean) => void;
  openGate: () => void;
  setAudioPlaying: (playing: boolean) => void;
  setCustomBgmUrl: (url: string | null) => void;
  setQualityTier: (tier: QualityTier) => void;
  cycleQualityTier: () => void;
  toggleCinemaLetterbox: () => void;
  setActiveModal: (modal: ModalType) => void;
  setWebglUnavailable: (unavailable: boolean) => void;
  showToast: (msg: string) => void;
}

export interface GuestSlice {
  guestName: string;
  setGuestName: (name: string) => void;
}

export type InvitationState = TimelineSlice & InteractionSlice & UiSlice & GuestSlice;
