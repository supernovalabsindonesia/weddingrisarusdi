'use client';

import React, { Component, Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import {
  detectDeviceQualityTier,
  isWebGL2Supported,
  QUALITY_PRESETS,
} from '@/config/qualityTiers';
import { useInvitationStore } from '@/store/useInvitationStore';
import { CameraRig } from '@/components/canvas/CameraRig';
import { PostProcessingStack } from '@/components/canvas/PostProcessingStack';
import { InfinityCastleScene } from '@/components/canvas/scenes/InfinityCastleScene';
import { DualHashiraVortex } from '@/components/canvas/scenes/DualHashiraVortex';
import { ShojiPortalGateway } from '@/components/canvas/scenes/ShojiPortalGateway';
import { CastleGalleryCorridor } from '@/components/canvas/scenes/CastleGalleryCorridor';
import { WisteriaMeadowScene } from '@/components/canvas/scenes/WisteriaMeadowScene';
import { FallbackLiteView } from '@/components/fallback/FallbackLiteView';

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return <FallbackLiteView />;
    }
    return this.props.children;
  }
}

function AssetProgressBridge() {
  const { progress, active } = useProgress();
  const setLoadProgress = useInvitationStore((s) => s.setLoadProgress);
  const setAssetsLoaded = useInvitationStore((s) => s.setAssetsLoaded);

  useEffect(() => {
    if (!active && progress >= 100) {
      setAssetsLoaded(true);
    } else if (progress > 0) {
      setLoadProgress(progress);
    }
  }, [progress, active, setLoadProgress, setAssetsLoaded]);

  useEffect(() => {
    const id = setTimeout(() => {
      setAssetsLoaded(true);
    }, 2200);
    return () => clearTimeout(id);
  }, [setAssetsLoaded]);

  return null;
}

/**
 * Pre-compiles WebGL shaders while user is still on CoverGate so opening animation has zero stutter.
 */
function SceneShaderPrecompiler() {
  const { gl, scene, camera } = useThree();
  const compiled = useRef(false);

  useEffect(() => {
    if (compiled.current) return;
    const runCompile = () => {
      if (compiled.current) return;
      compiled.current = true;
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore if context unavailable during unmount
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(runCompile);
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = setTimeout(runCompile, 250);
    return () => clearTimeout(timer);
  }, [gl, scene, camera]);

  return null;
}

/**
 * Zero-allocation rolling EMA FPS governor: keeps HIGH locked by default,
 * only stepping down cleanly if sustained active FPS drops below 20 FPS for >4.5s.
 */
function AdaptiveFpsGovernor() {
  const emaFps = useRef(60);
  const lowFpsDuration = useRef(0);
  const gateOpenedElapsed = useRef(0);

  useFrame((_, rawDelta) => {
    const store = useInvitationStore.getState();
    if (!store.isGateOpened || store.isManualQuality) return;

    // Ignore tab-switch or pause spikes
    if (rawDelta > 0.25 || rawDelta <= 0.0001) return;

    gateOpenedElapsed.current += rawDelta;
    if (gateOpenedElapsed.current < 4.0) return; // Grace period

    const instFps = 1 / rawDelta;
    emaFps.current = emaFps.current * 0.92 + instFps * 0.08;

    if (emaFps.current < 12) {
      lowFpsDuration.current += rawDelta;
      if (lowFpsDuration.current > 6.0) {
        lowFpsDuration.current = 0;
        if (store.qualityTier === 'HIGH') {
          store.setQualityTier('MEDIUM');
        } else if (store.qualityTier === 'MEDIUM') {
          store.setQualityTier('LOW');
        }
      }
    } else {
      lowFpsDuration.current = Math.max(0, lowFpsDuration.current - rawDelta * 0.5);
    }
  });

  return null;
}

export function ExperienceCanvas() {
  const qualityTier = useInvitationStore((s) => s.qualityTier);
  const webglUnavailable = useInvitationStore((s) => s.webglUnavailable);
  const setQualityTier = useInvitationStore((s) => s.setQualityTier);
  const setWebglUnavailable = useInvitationStore((s) => s.setWebglUnavailable);
  const setPointerOffset = useInvitationStore((s) => s.setPointerOffset);
  const nudgeTargetProgress = useInvitationStore((s) => s.nudgeTargetProgress);

  const touchStartY = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const isDragging = useRef(false);

  useEffect(() => {
    if (!isWebGL2Supported()) {
      setWebglUnavailable(true);
      return;
    }
    detectDeviceQualityTier().then((tier) => {
      if (!useInvitationStore.getState().isManualQuality) {
        setQualityTier(tier);
      }
    });
  }, [setQualityTier, setWebglUnavailable]);

  useEffect(() => {
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 28));
      const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 28));
      setPointerOffset(nx * 0.65, -ny * 0.65);
    };
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [setPointerOffset]);

  if (webglUnavailable) {
    return <FallbackLiteView />;
  }

  const preset = QUALITY_PRESETS[qualityTier];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    const mult = isDragging.current ? 1.0 : 0.55;
    setPointerOffset(nx * mult, ny * mult);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDragging.current = true;
    touchStartY.current = e.clientY;
    touchStartX.current = e.clientX;
  };

  const handlePointerUp = () => {
    isDragging.current = false;
    touchStartY.current = null;
    touchStartX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((touch.clientY - rect.top) / rect.height) * 2 - 1);
    setPointerOffset(nx, ny);

    const state = useInvitationStore.getState();
    if (
      state.isGateOpened &&
      state.activeModal === 'NONE' &&
      state.interactionMode !== 'FREE_EXPLORE' &&
      touchStartY.current !== null &&
      touchStartX.current !== null
    ) {
      const dy = touchStartY.current - touch.clientY;
      const dx = Math.abs(touchStartX.current - touch.clientX);
      if (Math.abs(dy) > 12 && Math.abs(dy) > dx * 1.35) {
        nudgeTargetProgress(dy * 0.00042);
        touchStartY.current = touch.clientY;
        touchStartX.current = touch.clientX;
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const state = useInvitationStore.getState();
    if (!state.isGateOpened || state.activeModal !== 'NONE') return;
    nudgeTargetProgress(e.deltaY * 0.00032);
  };

  return (
    <CanvasErrorBoundary onError={() => setWebglUnavailable(true)}>
      <div
        className="fixed inset-0 h-[100dvh] w-full select-none touch-none"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          isDragging.current = false;
          setPointerOffset(0, 0);
        }}
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            touchStartY.current = e.touches[0].clientY;
            touchStartX.current = e.touches[0].clientX;
          }
        }}
        onTouchMove={handleTouchMove}
        onTouchEnd={() => {
          touchStartY.current = null;
          touchStartX.current = null;
          setPointerOffset(0, 0);
        }}
        onWheel={handleWheel}
      >
        <Canvas
          dpr={preset.dpr}
          camera={{ fov: 50, near: 0.1, far: 450, position: [0.6, 5.2, 14] }}
          gl={{
            antialias: preset.antialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (ev) => {
              ev.preventDefault();
              setWebglUnavailable(true);
            });
          }}
        >
          <color attach="background" args={['#090710']} />
          <Suspense fallback={null}>
            <AssetProgressBridge />
            <SceneShaderPrecompiler />
            <AdaptiveFpsGovernor />
            <CameraRig />
            <InfinityCastleScene />
            <DualHashiraVortex />
            <CastleGalleryCorridor />
            <ShojiPortalGateway />
            <WisteriaMeadowScene />
            <PostProcessingStack />
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
