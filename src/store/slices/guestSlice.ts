import type { StateCreator } from 'zustand';
import type { GuestSlice, InvitationState } from '@/store/types';

export const createGuestSlice: StateCreator<
  InvitationState,
  [['zustand/subscribeWithSelector', never]],
  [],
  GuestSlice
> = (set) => ({
  guestName: 'Tamu Undangan Terhormat',
  setGuestName: (name) => set({ guestName: name }),
});
