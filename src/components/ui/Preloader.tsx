import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { KapdaLogo } from './KapdaLogo';

export const Preloader: React.FC = () => {
  const [shouldShow, setShouldShow] = useState(true);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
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
          setShouldShow(false);
        },
      });

      tl.to(shapes, {
        strokeDashoffset: 0,
        duration: 0.9,
        ease: 'power2.inOut',
        stagger: 0.12,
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
          '-=0.3'
        );
      }

      tl.to(
        curtainRef.current,
        {
          yPercent: -100,
          duration: 0.75,
          ease: 'power4.inOut',
        },
        '+=0.25'
      );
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
        <KapdaLogo size={72} className="text-[#111111]" />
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
