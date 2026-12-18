import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { selectIsOverlayOpen, useStore } from '../../store/useStore';

export const CustomCursor: React.FC = () => {
  const cursorMode = useStore((s) => s.cursorMode);
  const isOverlayOpen = useStore(selectIsOverlayOpen);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const lastLabelRef = useRef<'DRAG' | 'VIEW'>('DRAG');
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? true;
    const coarseOnly =
      (window.matchMedia?.('(pointer: coarse)').matches ?? false) && !finePointer;
    if (coarseOnly) {
      setEnabled(false);
      return;
    }
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = cursorRef.current;
    if (!el) return;

    gsap.set(el, { xPercent: -50, yPercent: -50 });
    const xTo = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setVisible(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      const insideStage = Boolean(
        target?.closest('[data-testid="garment-carousel-stage"]') &&
          !target.closest('button')
      );
      if (!insideStage) {
        const store = useStore.getState();
        if (store.isStageHovered || store.cursorMode !== 'default') {
          store.setStageHovered(false);
        }
      }
      setVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('blur', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('blur', handleLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const activeMode = isOverlayOpen ? 'default' : cursorMode;
  const isPill = activeMode === 'drag' || activeMode === 'view';
  const showPill = visible && !isOverlayOpen && isPill;
  if (activeMode === 'view') lastLabelRef.current = 'VIEW';
  else if (activeMode === 'drag') lastLabelRef.current = 'DRAG';

  return (
    <div
      ref={cursorRef}
      data-testid="custom-cursor"
      data-mode={activeMode}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-50 transition-opacity duration-150 ${
        showPill ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`flex h-7 items-center justify-center rounded-full bg-[#111111] px-3.5 text-[10px] font-semibold tracking-[0.22em] text-white uppercase shadow-[0_8px_24px_rgba(0,0,0,0.22)] transition-transform duration-150 ease-out ${
          activeMode === 'view'
            ? 'scale-105 ring-1 ring-white/25'
            : showPill
              ? 'scale-100'
              : 'scale-90'
        }`}
      >
        <span>{lastLabelRef.current}</span>
      </div>
    </div>
  );
};
