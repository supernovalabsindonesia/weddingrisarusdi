'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useInvitationStore } from '@/store/useInvitationStore';
import {
  killProgressTween,
  snapCameraRigToProgress,
  stepCameraRig,
} from '@/engine/animation/animationDirector';

export function CameraRig() {
  const { camera, size } = useThree();
  const prevProgressRef = useRef(0);
  const initializedRef = useRef(false);
  const isTabHiddenRef = useRef(false);

  // Respect tab visibility so backgrounded tabs never cause large delta jumps
  useEffect(() => {
    const onVisibility = () => {
      isTabHiddenRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Sync reduced motion preference cleanly into Zustand timeline slice
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    useInvitationStore.getState().setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => {
      useInvitationStore.getState().setReducedMotion(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Snap camera & kill active GSAP tweens on abrupt jump/replay
  useEffect(() => {
    const unsubProgress = useInvitationStore.subscribe(
      (s) => s.progress,
      (nextP, prevP) => {
        if (Math.abs(nextP - prevP) > 0.04) {
          snapCameraRigToProgress(nextP);
          prevProgressRef.current = nextP;
        }
      }
    );
    const unsubMode = useInvitationStore.subscribe(
      (s) => s.interactionMode,
      (mode) => {
        if (mode === 'AUTO_CINEMATIC') {
          killProgressTween();
        }
      }
    );
    return () => {
      unsubProgress();
      unsubMode();
    };
  }, []);

  useFrame((r3fState, rawDelta) => {
    stepCameraRig({
      camera,
      width: size.width,
      height: size.height,
      elapsed: r3fState.clock.elapsedTime,
      rawDelta,
      prevProgressRef,
      initializedRef,
      isTabHiddenRef,
    });
  });

  return null;
}
