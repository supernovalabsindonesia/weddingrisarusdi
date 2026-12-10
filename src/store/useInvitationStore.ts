import { create } from 'zustand';
import {
  ACT_RANGES,
  ActNumber,
  getActForProgress,
  isProgressInsideMeadow,
} from '@/config/cameraSplineConfig';
import type { QualityTier } from '@/config/qualityTiers';

export type InteractionMode = 'AUTO_CINEMATIC' | 'SCROLL_MANUAL' | 'FREE_EXPLORE';
export type ModalType = 'NONE' | 'RSVP' | 'GIFT' | 'GALLERY' | 'EVENT_DETAILS';

export interface InvitationState {
  // Lifecycle
  isAssetsLoaded: boolean;
  loadProgress: number;
  isGateOpened: boolean;
  guestName: string;
  webglUnavailable: boolean;

  // Timeline & Navigation (0.00 -> 1.00)
  progress: number;
  targetProgress: number;
  currentAct: ActNumber;
  isInsideMeadow: boolean;
  interactionMode: InteractionMode;

  // Interactive Parallax Offset (normalized -1..1)
  pointerOffset: { x: number; y: number };

  // Audio & Settings
  isAudioPlaying: boolean;
  customBgmUrl: string | null;
  qualityTier: QualityTier;
  isManualQuality: boolean;
  cinemaLetterbox: boolean;
  activeModal: ModalType;
  toastMessage: string | null;

  // Actions
  setGuestName: (name: string) => void;
  setLoadProgress: (val: number) => void;
  setAssetsLoaded: (loaded: boolean) => void;
  openGate: () => void;
  setProgress: (p: number) => void;
  setTargetProgress: (p: number) => void;
  nudgeTargetProgress: (delta: number) => void;
  jumpToAct: (act: ActNumber) => void;
  jumpToProgress: (p: number) => void;
  triggerReplay: () => void;
  setInteractionMode: (mode: InteractionMode) => void;
  setPointerOffset: (x: number, y: number) => void;
  setAudioPlaying: (playing: boolean) => void;
  setCustomBgmUrl: (url: string | null) => void;
  setQualityTier: (tier: QualityTier) => void;
  cycleQualityTier: () => void;
  toggleCinemaLetterbox: () => void;
  setActiveModal: (modal: ModalType) => void;
  setWebglUnavailable: (unavailable: boolean) => void;
  showToast: (msg: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useInvitationStore = create<InvitationState>((set, get) => ({
  isAssetsLoaded: false,
  loadProgress: 0,
  isGateOpened: false,
  guestName: 'Tamu Undangan Terhormat',
  webglUnavailable: false,

  progress: 0,
  targetProgress: 0,
  currentAct: 1,
  isInsideMeadow: false,
  interactionMode: 'AUTO_CINEMATIC',

  pointerOffset: { x: 0, y: 0 },

  isAudioPlaying: false,
  customBgmUrl: null,
  qualityTier: 'HIGH',
  isManualQuality: false,
  cinemaLetterbox: false,
  activeModal: 'NONE',
  toastMessage: null,

  setGuestName: (name) => set({ guestName: name }),

  setLoadProgress: (val) =>
    set({ loadProgress: Math.max(0, Math.min(100, Math.round(val))) }),

  setAssetsLoaded: (loaded) =>
    set({ isAssetsLoaded: loaded, loadProgress: loaded ? 100 : get().loadProgress }),

  openGate: () =>
    set({
      isGateOpened: true,
      interactionMode: 'AUTO_CINEMATIC',
      progress: 0,
      targetProgress: 0,
      currentAct: 1,
      isInsideMeadow: false,
    }),

  // Transient-friendly progress update: only emits act/world updates when discrete boundaries cross.
  setProgress: (p) => {
    const clamped = Math.max(0, Math.min(1, p));
    const nextAct = getActForProgress(clamped);
    const nextMeadow = isProgressInsideMeadow(clamped);
    const prev = get();

    if (
      prev.currentAct !== nextAct ||
      prev.isInsideMeadow !== nextMeadow ||
      Math.abs(prev.progress - clamped) > 0.0001
    ) {
      set({
        progress: clamped,
        ...(prev.currentAct !== nextAct ? { currentAct: nextAct } : {}),
        ...(prev.isInsideMeadow !== nextMeadow ? { isInsideMeadow: nextMeadow } : {}),
      });
    }
  },

  setTargetProgress: (p) =>
    set({ targetProgress: Math.max(0, Math.min(1, p)) }),

  nudgeTargetProgress: (delta) => {
    const prev = get();
    const base =
      prev.interactionMode === 'AUTO_CINEMATIC' ? prev.progress : prev.targetProgress;
    const next = Math.max(0, Math.min(1, base + delta));
    set({
      targetProgress: next,
      interactionMode: 'SCROLL_MANUAL',
    });
  },

  jumpToAct: (act) => {
    const found = ACT_RANGES.find((r) => r.act === act);
    if (!found) return;
    const p = found.jumpTarget;
    set({
      progress: p,
      targetProgress: p,
      currentAct: act,
      isInsideMeadow: isProgressInsideMeadow(p),
      interactionMode: 'SCROLL_MANUAL',
      activeModal: 'NONE',
    });
  },

  jumpToProgress: (p) => {
    const clamped = Math.max(0, Math.min(1, p));
    set({
      progress: clamped,
      targetProgress: clamped,
      currentAct: getActForProgress(clamped),
      isInsideMeadow: isProgressInsideMeadow(clamped),
      interactionMode: 'SCROLL_MANUAL',
    });
  },

  triggerReplay: () =>
    set({
      progress: 0,
      targetProgress: 0,
      currentAct: 1,
      isInsideMeadow: false,
      interactionMode: 'AUTO_CINEMATIC',
      activeModal: 'NONE',
    }),

  setInteractionMode: (mode) =>
    set((state) => ({
      interactionMode: mode,
      targetProgress: state.progress,
    })),

  setPointerOffset: (x, y) => {
    const state = get();
    state.pointerOffset.x = Math.max(-1, Math.min(1, x));
    state.pointerOffset.y = Math.max(-1, Math.min(1, y));
  },

  setAudioPlaying: (playing) => set({ isAudioPlaying: playing }),

  setCustomBgmUrl: (url) => set({ customBgmUrl: url }),

  setQualityTier: (tier) => set({ qualityTier: tier }),

  cycleQualityTier: () => {
    const order: QualityTier[] = ['HIGH', 'MEDIUM', 'LOW'];
    const cur = get().qualityTier;
    const next = order[(order.indexOf(cur) + 1) % order.length];
    set({ qualityTier: next, isManualQuality: true });
    get().showToast(`Kualitas Grafis 3D: ${next}`);
  },

  toggleCinemaLetterbox: () => {
    const next = !get().cinemaLetterbox;
    set({ cinemaLetterbox: next });
    get().showToast(next ? 'Mode Bioskop 21:9 Aktif' : 'Mode Layar Penuh Aktif');
  },

  setActiveModal: (modal) => set({ activeModal: modal }),

  setWebglUnavailable: (unavailable) => set({ webglUnavailable: unavailable }),

  showToast: (msg) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toastMessage: msg });
    toastTimer = setTimeout(() => {
      set({ toastMessage: null });
    }, 3000);
  },
}));
