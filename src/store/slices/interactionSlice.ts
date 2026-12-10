import type { StateCreator } from 'zustand';
import type { InteractionSlice, InvitationState } from '@/store/types';

export const createInteractionSlice: StateCreator<
  InvitationState,
  [['zustand/subscribeWithSelector', never]],
  [],
  InteractionSlice
> = (set, get) => ({
  interactionMode: 'AUTO_CINEMATIC',
  pointerOffset: { x: 0, y: 0 },

  setInteractionMode: (mode) =>
    set((state) => ({
      interactionMode: mode,
      targetProgress: state.progress,
      velocity: 0,
    })),

  setPointerOffset: (x, y) => {
    const state = get();
    state.pointerOffset.x = Math.max(-1, Math.min(1, x));
    state.pointerOffset.y = Math.max(-1, Math.min(1, y));
  },
});
