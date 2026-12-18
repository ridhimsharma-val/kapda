import React, { useCallback, useEffect } from 'react';
import gsap from 'gsap';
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
  const activeIndex = useStore((s) => s.activeIndex);
  const nextItem = useStore((s) => s.nextItem);
  const prevItem = useStore((s) => s.prevItem);
  const isOverlayOpen = useStore(
    (s) => Boolean(s.selectedProduct) || s.isBagOpen || s.isMenuOpen
  );
  const totalCount = CATALOG.length;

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

  useEffect(() => {
    if (isOverlayOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextItem();
      if (e.key === 'ArrowLeft') prevItem();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOverlayOpen, nextItem, prevItem]);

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
