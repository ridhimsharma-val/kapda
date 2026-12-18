import React, { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useThree } from '@react-three/fiber';
import { CATALOG } from '../../data/catalog';
import { useStore } from '../../store/useStore';
import { CarouselMotionRef, GarmentMesh } from './GarmentMesh';

interface GarmentCarousel3DProps {
  motionRef: React.MutableRefObject<CarouselMotionRef>;
  tweenRef: React.MutableRefObject<gsap.core.Tween | null>;
  isDraggingRef: React.MutableRefObject<boolean>;
  wasDragTimestampRef: React.MutableRefObject<number>;
  onProgressShift?: (progress: number) => void;
}

export function normalizeIndex(idx: number, total: number): number {
  return ((idx % total) + total) % total;
}

export function shortestWrappedDelta(fromFloat: number, toIndex: number, total: number): number {
  const fromMod = ((fromFloat % total) + total) % total;
  let delta = toIndex - fromMod;
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
  return delta;
}

export const GarmentCarousel3D: React.FC<GarmentCarousel3DProps> = ({
  motionRef,
  tweenRef,
  isDraggingRef,
  wasDragTimestampRef,
  onProgressShift,
}) => {
  const gl = useThree((s) => s.gl);
  const activeIndex = useStore((s) => s.activeIndex);
  const nextItem = useStore((s) => s.nextItem);
  const prevItem = useStore((s) => s.prevItem);
  const isOverlayOpen = useStore(
    (s) => Boolean(s.selectedProduct) || s.isBagOpen || s.isMenuOpen || s.isCheckoutOpen
  );
  const totalCount = CATALOG.length;

  const wheelStateRef = useRef({
    accum: 0,
    lastTriggerTime: 0,
    resetTimer: 0 as number | undefined,
  });

  const animateToIndex = useCallback(
    (targetIdx: number, duration = 0.75) => {
      const current = motionRef.current.progress;
      const delta = shortestWrappedDelta(current, targetIdx, totalCount);
      const targetProgress = current + delta;

      tweenRef.current?.kill();
      tweenRef.current = gsap.to(motionRef.current, {
        progress: targetProgress,
        duration,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: () => {
          onProgressShift?.(motionRef.current.progress);
        },
      });
    },
    [motionRef, onProgressShift, totalCount, tweenRef]
  );

  useEffect(() => {
    if (isDraggingRef.current) return;
    const currentWrapped = normalizeIndex(Math.round(motionRef.current.progress), totalCount);
    const diff = Math.abs(shortestWrappedDelta(motionRef.current.progress, activeIndex, totalCount));
    if (currentWrapped !== activeIndex || diff > 0.02) {
      animateToIndex(activeIndex);
    }
  }, [activeIndex, animateToIndex, isDraggingRef, motionRef, totalCount]);

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    if (isOverlayOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextItem();
      if (e.key === 'ArrowLeft') prevItem();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOverlayOpen, nextItem, prevItem]);

  // Debounced/throttled mouse-wheel & trackpad inertia listener on the canvas container
  useEffect(() => {
    const container = gl.domElement.parentElement ?? gl.domElement;
    const handleWheel = (e: WheelEvent) => {
      if (isOverlayOpen) return;
      e.preventDefault();

      const dominantDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(dominantDelta) < 4) return;

      const ws = wheelStateRef.current;
      const now = performance.now();

      if (ws.resetTimer) window.clearTimeout(ws.resetTimer);
      ws.resetTimer = window.setTimeout(() => {
        ws.accum = 0;
      }, 150);

      // Throttle rapid momentum bursts while allowing crisp single-step transitions
      if (now - ws.lastTriggerTime < 340) return;

      ws.accum += dominantDelta;
      if (Math.abs(ws.accum) >= 38) {
        ws.lastTriggerTime = now;
        const direction = ws.accum > 0 ? 1 : -1;
        ws.accum = 0;
        if (direction > 0) {
          nextItem();
        } else {
          prevItem();
        }
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
      if (wheelStateRef.current.resetTimer) {
        window.clearTimeout(wheelStateRef.current.resetTimer);
      }
    };
  }, [gl, isOverlayOpen, nextItem, prevItem]);

  return (
    <group position={[0, -0.02, 0]}>
      {CATALOG.map((product, idx) => (
        <GarmentMesh
          key={product.id}
          product={product}
          index={idx}
          totalCount={totalCount}
          motionRef={motionRef}
          wasDragTimestampRef={wasDragTimestampRef}
        />
      ))}
    </group>
  );
};
