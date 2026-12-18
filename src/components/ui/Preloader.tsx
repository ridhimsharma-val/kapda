import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { KapdaLogo } from './KapdaLogo';

const INTRO_STORAGE_KEY = 'kapda_intro_seen';

function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export const Preloader: React.FC = () => {
  const [shouldShow, setShouldShow] = useState<boolean>(() => !hasSeenIntro());
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!shouldShow || !curtainRef.current || !logoWrapRef.current) return;

    const ctx = gsap.context(() => {
      const shapes = Array.from(
        logoWrapRef.current?.querySelectorAll<SVGGeometryElement>('line, circle, path') ?? []
      );

      shapes.forEach((shape) => {
        const length = shape.getTotalLength();
        gsap.set(shape, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
      });

      if (captionRef.current) {
        gsap.set(captionRef.current, { opacity: 0, y: 6 });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          try {
            window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
          } catch {
            // Ignore restricted storage environments
          }
          setShouldShow(false);
        },
      });

      tl.to(shapes, {
        strokeDashoffset: 0,
        duration: 0.9,
        ease: 'power2.inOut',
        stagger: 0.06,
      });

      if (captionRef.current) {
        tl.to(
          captionRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.25,
            ease: 'power2.out',
          },
          '-=0.25'
        );
      }

      tl.to(curtainRef.current, {
        yPercent: -100,
        duration: 0.7,
        ease: 'power4.inOut',
        delay: 0.14,
      });
    }, curtainRef);

    return () => ctx.revert();
  }, [shouldShow]);

  if (!shouldShow) return null;

  return (
    <div
      ref={curtainRef}
      data-testid="preloader"
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white pointer-events-auto select-none"
    >
      <div ref={logoWrapRef} className="flex items-center justify-center">
        <KapdaLogo size={64} className="text-[#111111]" />
      </div>
      <span
        ref={captionRef}
        className="mt-4 text-[10px] font-semibold tracking-[0.34em] text-neutral-400 uppercase"
      >
        KAPDA
      </span>
    </div>
  );
};
