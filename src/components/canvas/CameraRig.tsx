'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import {
  getAutoCinematicSpeed,
  getParallaxEnvelope,
  PORTAL_ENTRY_PROGRESS,
  PORTAL_EXIT_PROGRESS,
  sampleCameraTrack,
} from '@/config/cameraSplineConfig';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';

const _smoothedPos = new THREE.Vector3(0.6, 5.2, 14.0);
const _smoothedLook = new THREE.Vector3(0, 0.8, -14.0);
const _parallaxTarget = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _upVec = new THREE.Vector3();
const _forwardVec = new THREE.Vector3();

export function CameraRig() {
  const { camera, size } = useThree();
  const smoothedPointer = useRef({ x: 0, y: 0 });
  const prevProgress = useRef(0);
  const initialized = useRef(false);

  // Reset camera immediately when Replay / Jump occurs
  useEffect(() => {
    const unsub = useInvitationStore.subscribe((state, prevState) => {
      if (
        state.interactionMode === 'SCROLL_MANUAL' &&
        Math.abs(state.progress - prevState.progress) > 0.04
      ) {
        const sample = sampleCameraTrack(state.progress);
        _smoothedPos.copy(sample.position);
        _smoothedLook.copy(sample.lookAt);
        prevProgress.current = state.progress;
      }
    });
    return unsub;
  }, []);

  useFrame((r3fState, rawDelta) => {
    const delta = Math.min(0.05, rawDelta);
    const elapsed = r3fState.clock.elapsedTime;
    const store = useInvitationStore.getState();

    // Responsive FOV: slightly wider on narrow portrait 9:16 smartphones
    const aspect = size.width / Math.max(1, size.height);
    const baseFov = aspect < 0.72 ? 58 : aspect < 1.0 ? 52 : 45;

    let currentP = store.progress;

    if (store.isGateOpened) {
      if (store.interactionMode === 'AUTO_CINEMATIC') {
        const speed = getAutoCinematicSpeed(currentP);
        currentP = Math.min(1.0, currentP + speed * delta);
        store.setProgress(currentP);
        if (currentP >= 0.999) {
          store.setInteractionMode('FREE_EXPLORE');
        }
      } else if (store.interactionMode === 'SCROLL_MANUAL') {
        const diff = store.targetProgress - currentP;
        if (Math.abs(diff) > 0.0001) {
          const baseFactor = 1 - Math.exp(-16.0 * delta);
          const factor = Math.abs(diff) > 0.1 ? Math.max(0.55, baseFactor) : baseFactor;
          currentP = currentP + diff * factor;
          store.setProgress(currentP);
        }
      }
    }

    // Detect crossing into or out of Wisteria Meadow portal to play Shoji chime once
    const prevP = prevProgress.current;
    if (
      store.isGateOpened &&
      ((prevP < PORTAL_ENTRY_PROGRESS && currentP >= PORTAL_ENTRY_PROGRESS) ||
        (prevP < PORTAL_EXIT_PROGRESS && currentP >= PORTAL_EXIT_PROGRESS))
    ) {
      audioManager.playShojiPortal();
    }
    prevProgress.current = currentP;

    // Sample Catmull-Rom track
    const track = sampleCameraTrack(currentP);

    // Smooth touch/pointer/gyro parallax offset
    const damp = 1 - Math.exp(-6.0 * delta);
    smoothedPointer.current.x +=
      (store.pointerOffset.x - smoothedPointer.current.x) * damp;
    smoothedPointer.current.y +=
      (store.pointerOffset.y - smoothedPointer.current.y) * damp;

    const envelope = getParallaxEnvelope(currentP);
    const amp = (store.interactionMode === 'FREE_EXPLORE' ? 1.45 : 0.72) * envelope;

    // Subtle virtual Steadicam micro-breathing attenuated cleanly at portal crossings
    const breathX = Math.sin(elapsed * 0.85) * 0.035 * envelope;
    const breathY = Math.cos(elapsed * 1.1) * 0.028 * envelope;
    const breathRoll = Math.sin(elapsed * 0.6) * 0.004 * envelope;

    _forwardVec.subVectors(track.lookAt, track.position).normalize();
    _rightVec.crossVectors(_forwardVec, camera.up).normalize();
    _upVec.crossVectors(_rightVec, _forwardVec).normalize();

    _parallaxTarget
      .copy(track.position)
      .addScaledVector(_rightVec, smoothedPointer.current.x * amp + breathX)
      .addScaledVector(_upVec, smoothedPointer.current.y * amp * 0.65 + breathY);

    // Keep camera responsive during fast wheel scrubs or low-FPS frames:
    // snap closer whenever smoothed distance trails the track by > 2.2m.
    if (!initialized.current) {
      _smoothedPos.copy(_parallaxTarget);
      _smoothedLook.copy(track.lookAt);
      initialized.current = true;
    } else {
      const dist = _smoothedPos.distanceTo(_parallaxTarget);
      if (dist > 3.5) {
        _smoothedPos.lerp(_parallaxTarget, 0.72);
        _smoothedLook.lerp(track.lookAt, 0.72);
      } else {
        const camDamp = 1 - Math.exp(-22.0 * delta);
        _smoothedPos.lerp(_parallaxTarget, camDamp);
        _smoothedLook.lerp(track.lookAt, camDamp);
      }
    }

    camera.position.copy(_smoothedPos);
    camera.lookAt(_smoothedLook);

    const totalRoll = track.roll + breathRoll;
    if (Math.abs(totalRoll) > 0.0005) {
      camera.rotateZ(totalRoll);
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = baseFov + track.fovBoost;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-16 * delta));
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
