import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { InvitationState } from '@/store/types';
import { createTimelineSlice } from '@/store/slices/timelineSlice';
import { createInteractionSlice } from '@/store/slices/interactionSlice';
import { createUiSlice } from '@/store/slices/uiSlice';
import { createGuestSlice } from '@/store/slices/guestSlice';

export type { InteractionMode, ModalType, InvitationState } from '@/store/types';

export const useInvitationStore = create<InvitationState>()(
  subscribeWithSelector((...args) => ({
    ...createTimelineSlice(...args),
    ...createInteractionSlice(...args),
    ...createUiSlice(...args),
    ...createGuestSlice(...args),
  }))
);
