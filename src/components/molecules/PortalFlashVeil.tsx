'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useInvitationStore } from '@/store/useInvitationStore';

function computePortalFlashOpacity(p: number): number {
  const pulse = (center: number, halfWidth: number) => {
    const d = Math.abs(p - center);
    if (d >= halfWidth) return 0;
    const t = 1 - d / halfWidth;
    return t * t * 0.68;
  };
  return Math.max(pulse(0.5, 0.018), pulse(0.905, 0.018));
}

export function PortalFlashVeil() {
  const isGateOpened = useInvitationStore((s) => s.isGateOpened);
  const flashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isGateOpened || !flashRef.current) return;
    const el = flashRef.current;
    const setOpacity = gsap.quickSetter(el, 'opacity');
    const sync = (p: number) => {
      const op = computePortalFlashOpacity(p);
      setOpacity(op);
      el.style.display = op > 0.01 ? 'block' : 'none';
    };

    sync(useInvitationStore.getState().progress);
    return useInvitationStore.subscribe((s) => s.progress, sync);
  }, [isGateOpened]);

  if (!isGateOpened) return null;

  return (
    <div
      ref={flashRef}
      className="fixed inset-0 z-25 pointer-events-none hidden"
      style={{
        opacity: 0,
        background:
          'radial-gradient(circle at center, rgba(255,252,255,0.95) 0%, rgba(216,194,255,0.85) 55%, rgba(124,232,255,0.6) 100%)',
      }}
    />
  );
}
