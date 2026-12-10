import type { StateCreator } from 'zustand';
import type { QualityTier } from '@/config/qualityTiers';
import type { InvitationState, UiSlice } from '@/store/types';

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const createUiSlice: StateCreator<
  InvitationState,
  [['zustand/subscribeWithSelector', never]],
  [],
  UiSlice
> = (set, get) => ({
  isAssetsLoaded: false,
  loadProgress: 0,
  isGateOpened: false,
  webglUnavailable: false,
  isAudioPlaying: false,
  customBgmUrl: null,
  qualityTier: 'HIGH',
  isManualQuality: false,
  cinemaLetterbox: false,
  activeModal: 'NONE',
  toastMessage: null,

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
      velocity: 0,
      currentAct: 1,
      isInsideMeadow: false,
    }),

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
});
