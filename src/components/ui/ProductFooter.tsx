import React from 'react';
import { CATALOG } from '../../data/catalog';
import { useStore } from '../../store/useStore';
import { formatINR } from '../../utils/formatCurrency';

export const ProductFooter: React.FC = () => {
  const activeIndex = useStore((s) => s.activeIndex);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const openQuickView = useStore((s) => s.openQuickView);

  const product = CATALOG[activeIndex];

  return (
    <footer className="relative z-30 w-full">
      {/* Centered pagination dots (active dot expands into dark pill) directly above info row */}
      <div className="pointer-events-none flex justify-center pb-3">
        <div
          className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 backdrop-blur-sm border border-neutral-200/70"
          role="tablist"
          aria-label="Wardrobe pieces"
        >
          {CATALOG.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Select piece ${item.id}: ${item.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active ? 'w-6 bg-[#111111]' : 'w-1.5 bg-neutral-300 hover:bg-neutral-500'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Synced Bottom Info Row */}
      <div className="w-full border-t border-neutral-900/[0.06] bg-white/65 backdrop-blur-md transition-colors duration-700">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5 lg:px-12">
          {/* Left: Large thin index (01-07), uppercase collection label, 2-line description crossfading on change */}
          <div
            key={product.id}
            className="animate-editorial-reveal flex items-start sm:items-center gap-4 sm:gap-7 max-w-2xl"
          >
            <span
              data-testid="active-index"
              className="tabular-nums text-4xl sm:text-5xl font-extralight tracking-[-0.04em] leading-none text-[#111111] select-none"
            >
              {product.id}
            </span>

            <div className="min-w-0">
              <p
                data-testid="active-collection"
                className="text-[10px] sm:text-[11px] font-semibold tracking-[0.26em] text-[#111111] uppercase"
              >
                {product.collection}
              </p>
              <p
                data-testid="active-description"
                className="mt-1 text-xs sm:text-[13px] font-normal leading-[1.45] text-neutral-500 line-clamp-2"
              >
                {product.description}
              </p>
            </div>
          </div>

          {/* Right: Subtle MSRP label above formatted INR price */}
          <div
            key={`${product.id}-price`}
            className="animate-editorial-reveal flex items-center justify-between sm:justify-end gap-5 sm:gap-6 shrink-0"
          >
            <div className="flex flex-col sm:items-end">
              <span className="text-[10px] font-medium tracking-[0.2em] text-neutral-400 uppercase tabular-nums">
                MSRP <span className="line-through ml-1">{formatINR(product.msrp)}</span>
              </span>
              <span
                data-testid="active-price"
                className="mt-0.5 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#111111] tabular-nums"
              >
                {formatINR(product.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => openQuickView(product)}
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-[10px] font-semibold tracking-[0.22em] text-[#111111] uppercase transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-white focus:outline-none cursor-pointer"
            >
              Quick View
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
