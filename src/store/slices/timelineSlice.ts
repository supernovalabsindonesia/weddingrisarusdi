import type { StateCreator } from 'zustand';
import {
  ACT_RANGES,
  getActForProgress,
  isProgressInsideMeadow,
} from '@/config/cameraSplineConfig';
import type { InvitationState, TimelineSlice } from '@/store/types';

export const createTimelineSlice: StateCreator<
  InvitationState,
  [['zustand/subscribeWithSelector', never]],
  [],
  TimelineSlice
> = (set, get) => ({
  progress: 0,
  targetProgress: 0,
  velocity: 0,
  currentAct: 1,
  isInsideMeadow: false,
  reducedMotion: false,

  setProgress: (p, velocity) => {
    const clamped = Math.max(0, Math.min(1, p));
    const nextAct = getActForProgress(clamped);
    const nextMeadow = isProgressInsideMeadow(clamped);
    const prev = get();

    if (
      prev.currentAct !== nextAct ||
      prev.isInsideMeadow !== nextMeadow ||
      Math.abs(prev.progress - clamped) > 0.0001 ||
      (velocity !== undefined && Math.abs(prev.velocity - velocity) > 0.0005)
    ) {
      set({
        progress: clamped,
        ...(velocity !== undefined ? { velocity } : {}),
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
      velocity: 0,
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
      velocity: 0,
      currentAct: getActForProgress(clamped),
      isInsideMeadow: isProgressInsideMeadow(clamped),
      interactionMode: 'SCROLL_MANUAL',
    });
  },

  triggerReplay: () =>
    set({
      progress: 0,
      targetProgress: 0,
      velocity: 0,
      currentAct: 1,
      isInsideMeadow: false,
      interactionMode: 'AUTO_CINEMATIC',
      activeModal: 'NONE',
    }),

  setReducedMotion: (reduced) => set({ reducedMotion: reduced }),
});
