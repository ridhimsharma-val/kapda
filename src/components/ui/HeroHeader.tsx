import React from 'react';

export const HeroHeader: React.FC = () => {
  return (
    <section className="relative z-20 mx-auto max-w-2xl px-5 pt-4 pb-1 sm:pt-5 sm:pb-1 text-center pointer-events-none select-none">
      <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.34em] text-neutral-500 uppercase">
        CURATED WARDROBE · 7 PIECES
      </p>
      <p className="mt-2 text-xs sm:text-[14px] font-normal tracking-[0.01em] text-neutral-500">
        Crafted silhouettes for everyday stories.
      </p>
    </section>
  );
};
