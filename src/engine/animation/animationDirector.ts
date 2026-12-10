'use client';

import * as THREE from 'three';
import gsap from 'gsap';
import { damp, damp3 } from 'maath/easing';
import {
  getAutoCinematicSpeed,
  getParallaxEnvelope,
  PORTAL_ENTRY_PROGRESS,
  PORTAL_EXIT_PROGRESS,
  sampleCameraTrack,
} from '@/config/cameraSplineConfig';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';
import { GSAP_EASE } from '@/engine/animation/easingPresets';
import { clampDelta, computeResponsiveFov } from '@/engine/scene/performanceBudget';

const _smoothedPos = new THREE.Vector3(0.6, 5.2, 14.0);
const _smoothedLook = new THREE.Vector3(0, 0.8, -14.0);
const _parallaxTarget = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _upVec = new THREE.Vector3();
const _forwardVec = new THREE.Vector3();
const _pointerTarget = { x: 0, y: 0 };
const _fovState = { value: 50 };

let activeTween: gsap.core.Tween | null = null;

/**
 * Kills any active GSAP timeline tween when manual scroll or interaction takes over.
 */
export function killProgressTween(): void {
  if (activeTween) {
    activeTween.kill();
    activeTween = null;
  }
}

/**
 * GSAP-powered smooth cinematic scrub tween to any target timeline progress [0..1].
 */
export function tweenToProgress(target: number, durationSec = 1.15): void {
  killProgressTween();
  const clamped = Math.max(0, Math.min(1, target));
  const proxy = { p: useInvitationStore.getState().progress };

  useInvitationStore.getState().setTargetProgress(clamped);
  activeTween = gsap.to(proxy, {
    p: clamped,
    duration: useInvitationStore.getState().reducedMotion ? 0.25 : durationSec,
    ease: GSAP_EASE.cinematic,
    onUpdate: () => {
      useInvitationStore.getState().setProgress(proxy.p, 0);
    },
    onComplete: () => {
      activeTween = null;
    },
  });
}

/**
 * Immediately snaps camera rig internal damped vectors when Replay/Jump happens.
 */
export function snapCameraRigToProgress(progress: number): void {
  const sample = sampleCameraTrack(progress);
  _smoothedPos.copy(sample.position);
  _smoothedLook.copy(sample.lookAt);
}

export interface CameraStepContext {
  camera: THREE.Camera;
  width: number;
  height: number;
  elapsed: number;
  rawDelta: number;
  prevProgressRef: { current: number };
  initializedRef: { current: boolean };
  isTabHiddenRef: { current: boolean };
}

/**
 * Frame-rate-independent (30Hz..144Hz) zero-allocation camera & timeline rig stepper
 * powered by maath/easing critically-damped springs.
 */
export function stepCameraRig(ctx: CameraStepContext): void {
  if (ctx.isTabHiddenRef.current) return;

  const delta = clampDelta(ctx.rawDelta);
  const store = useInvitationStore.getState();

  let currentP = store.progress;
  let velocity = 0;

  if (store.isGateOpened) {
    if (store.interactionMode === 'AUTO_CINEMATIC') {
      killProgressTween();
      const speed = getAutoCinematicSpeed(currentP);
      currentP = Math.min(1.0, currentP + speed * delta);
      velocity = speed;
      store.setProgress(currentP, velocity);
      if (currentP >= 0.999) {
        store.setInteractionMode('FREE_EXPLORE');
      }
    } else if (store.interactionMode === 'SCROLL_MANUAL' && !activeTween) {
      const diff = store.targetProgress - currentP;
      if (Math.abs(diff) > 0.0001) {
        const factor =
          Math.abs(diff) > 0.1
            ? Math.max(0.55, 1 - Math.exp(-16.0 * delta))
            : 1 - Math.exp(-16.0 * delta);
        const nextP = currentP + diff * factor;
        velocity = (nextP - currentP) / delta;
        currentP = nextP;
        store.setProgress(currentP, velocity);
      } else if (Math.abs(store.velocity) > 0.001) {
        store.setProgress(currentP, 0);
      }
    }
  }

  // Trigger Shoji Portal chime cleanly upon crossing portal threshold
  const prevP = ctx.prevProgressRef.current;
  if (
    store.isGateOpened &&
    ((prevP < PORTAL_ENTRY_PROGRESS && currentP >= PORTAL_ENTRY_PROGRESS) ||
      (prevP < PORTAL_EXIT_PROGRESS && currentP >= PORTAL_EXIT_PROGRESS))
  ) {
    audioManager.playShojiPortal();
  }
  ctx.prevProgressRef.current = currentP;

  const track = sampleCameraTrack(currentP);
  const reduced = store.reducedMotion;

  // Critically-damped pointer/gyro parallax (maath/easing)
  damp(_pointerTarget, 'x', reduced ? 0 : store.pointerOffset.x, 0.14, delta);
  damp(_pointerTarget, 'y', reduced ? 0 : store.pointerOffset.y, 0.14, delta);

  const envelope = getParallaxEnvelope(currentP);
  const amp = (store.interactionMode === 'FREE_EXPLORE' ? 1.45 : 0.72) * envelope;

  // Subtle Steadicam micro-breathing (disabled under prefers-reduced-motion)
  const breathAmp = reduced ? 0 : envelope;
  const breathX = Math.sin(ctx.elapsed * 0.85) * 0.032 * breathAmp;
  const breathY = Math.cos(ctx.elapsed * 1.1) * 0.025 * breathAmp;
  const breathRoll = Math.sin(ctx.elapsed * 0.6) * 0.0038 * breathAmp;

  _forwardVec.subVectors(track.lookAt, track.position).normalize();
  _rightVec.crossVectors(_forwardVec, ctx.camera.up).normalize();
  _upVec.crossVectors(_rightVec, _forwardVec).normalize();

  _parallaxTarget
    .copy(track.position)
    .addScaledVector(_rightVec, _pointerTarget.x * amp + breathX)
    .addScaledVector(_upVec, _pointerTarget.y * amp * 0.65 + breathY);

  if (!ctx.initializedRef.current) {
    _smoothedPos.copy(_parallaxTarget);
    _smoothedLook.copy(track.lookAt);
    _fovState.value = computeResponsiveFov(ctx.width, ctx.height) + track.fovBoost;
    ctx.initializedRef.current = true;
  } else {
    const dist = _smoothedPos.distanceTo(_parallaxTarget);
    if (dist > 3.5) {
      _smoothedPos.lerp(_parallaxTarget, 0.75);
      _smoothedLook.lerp(track.lookAt, 0.75);
    } else {
      const smoothTime = reduced ? 0.03 : 0.065;
      damp3(_smoothedPos, _parallaxTarget, smoothTime, delta);
      damp3(_smoothedLook, track.lookAt, smoothTime, delta);
    }
  }

  ctx.camera.position.copy(_smoothedPos);
  ctx.camera.lookAt(_smoothedLook);

  const totalRoll = track.roll + breathRoll;
  if (Math.abs(totalRoll) > 0.0005) {
    ctx.camera.rotateZ(totalRoll);
  }

  if (ctx.camera instanceof THREE.PerspectiveCamera) {
    const baseFov = computeResponsiveFov(ctx.width, ctx.height);
    const speedFovPull = Math.min(3.5, Math.abs(velocity) * 14);
    const targetFov = baseFov + track.fovBoost + speedFovPull;

    damp(_fovState, 'value', targetFov, 0.09, delta);
    if (Math.abs(ctx.camera.fov - _fovState.value) > 0.04) {
      ctx.camera.fov = _fovState.value;
      ctx.camera.updateProjectionMatrix();
    }
  }
}
