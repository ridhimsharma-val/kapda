import React from 'react';

export const HeroHeader: React.FC = () => {
  return (
    <section className="relative z-20 mx-auto max-w-2xl px-5 pt-4 pb-1 sm:pt-6 sm:pb-2 text-center pointer-events-none select-none">
      <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.34em] text-neutral-500 uppercase">
        CURATED WARDROBE · 7 PIECES
      </p>
      <h1 className="mt-2 text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.03em] text-[#111111] leading-[1.06]">
        Kapda
      </h1>
      <p className="mt-1.5 text-xs sm:text-[14px] font-normal tracking-[0.01em] text-neutral-500">
        Crafted silhouettes for everyday stories.
      </p>
    </section>
  );
};
