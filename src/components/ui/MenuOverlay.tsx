import React, { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { CATALOG, COLLECTION_FILTERS } from '../../data/catalog';
import { useStore } from '../../store/useStore';
import { formatINR } from '../../utils/formatCurrency';
import { KapdaLogo } from './KapdaLogo';

export const MenuOverlay: React.FC = () => {
  const isMenuOpen = useStore((s) => s.isMenuOpen);
  const activeIndex = useStore((s) => s.activeIndex);
  const activeCollection = useStore((s) => s.activeCollection);
  const toggleMenu = useStore((s) => s.toggleMenu);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const setViewMode = useStore((s) => s.setViewMode);
  const setActiveCollection = useStore((s) => s.setActiveCollection);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleMenu(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMenuOpen, toggleMenu]);

  if (!isMenuOpen) return null;

  const handleJumpToPiece = (idx: number) => {
    setActiveIndex(idx);
    setViewMode('carousel');
    toggleMenu(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-Screen Editorial Menu"
      data-testid="menu-overlay"
      className="animate-modal-backdrop fixed inset-0 z-50 flex flex-col bg-white/95 backdrop-blur-xl overflow-y-auto"
    >
      {/* Top Bar: KapdaLogo on left, CLOSE × on right */}
      <div className="mx-auto flex h-16 w-full max-w-[1440px] shrink-0 items-center justify-between px-5 sm:px-8 lg:px-12 border-b border-neutral-900/[0.06]">
        <button
          type="button"
          onClick={() => handleJumpToPiece(0)}
          className="flex items-center gap-3 cursor-pointer group focus:outline-none"
          aria-label="Kapda — Return to piece 01"
        >
          <KapdaLogo
            className="text-[#111111] transition-transform duration-300 group-hover:scale-105"
            size={24}
          />
          <span className="text-lg font-bold tracking-[0.2em] text-[#111111] uppercase font-sans">
            KAPDA
          </span>
        </button>

        <button
          type="button"
          onClick={() => toggleMenu(false)}
          aria-label="Close menu"
          className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#111111] uppercase transition-all hover:border-[#111111] focus:outline-none cursor-pointer"
        >
          <span>CLOSE</span>
          <X className="h-3.5 w-3.5 stroke-[1.75]" />
        </button>
      </div>

      {/* Main Split Editorial Layout */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-10 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-12 lg:gap-16 lg:px-12">
        {/* Left Column: Collection filter links + 3-line Kapda Atelier philosophy */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.28em] text-neutral-400 uppercase">
              Curated Chapters
            </p>

            <nav aria-label="Collection filters" className="mt-5 flex flex-col items-start gap-2.5">
              {COLLECTION_FILTERS.map((filter) => {
                const isSelected = activeCollection === filter.id;
                const matchCount =
                  filter.id === 'ALL'
                    ? CATALOG.length
                    : CATALOG.filter((item) => item.series === filter.id).length;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveCollection(filter.id)}
                    className={`group flex items-baseline gap-3 text-left transition-all cursor-pointer focus:outline-none ${
                      isSelected
                        ? 'text-[#111111] translate-x-1.5'
                        : 'text-neutral-400 hover:text-[#111111] hover:translate-x-1'
                    }`}
                  >
                    <span className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] uppercase">
                      {filter.label}
                    </span>
                    <span className="tabular-nums text-[11px] font-medium tracking-[0.14em] text-neutral-400">
                      0{matchCount}
                    </span>
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => {
                setViewMode('grid');
                toggleMenu(false);
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-[10px] font-semibold tracking-[0.2em] text-[#111111] uppercase transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-white cursor-pointer"
            >
              <span>
                {activeCollection === 'ALL'
                  ? 'Explore All in Grid View'
                  : `View ${activeCollection} in Grid`}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 3-line Kapda Atelier brand philosophy */}
          <div className="mt-10 border-t border-neutral-200/80 pt-6 max-w-md">
            <p className="text-[10px] font-semibold tracking-[0.26em] text-neutral-400 uppercase">
              Kapda Atelier Philosophy
            </p>
            <p className="mt-2.5 text-xs sm:text-[13px] leading-[1.65] text-neutral-500">
              Seven foundational silhouettes milled across Tiruppur, Murshidabad, Ahmedabad, and
              Jaipur from unbleached organic fibres and mineral dyes. Built in small studio batches
              with architectural restraint for quiet daily longevity.
            </p>
          </div>
        </div>

        {/* Right Column: Clean numbered quick-jump index (01-07) */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3">
            <p className="text-[10px] font-semibold tracking-[0.28em] text-neutral-400 uppercase">
              Quick-Jump Index · 01–07
            </p>
            {activeCollection !== 'ALL' && (
              <button
                type="button"
                onClick={() => setActiveCollection('ALL')}
                className="text-[10px] font-semibold tracking-[0.18em] text-neutral-500 uppercase underline underline-offset-4 hover:text-[#111111] cursor-pointer"
              >
                Show All 07
              </button>
            )}
          </div>

          <ul className="divide-y divide-neutral-200/70">
            {CATALOG.map((product, idx) => {
              const isCurrent = idx === activeIndex;
              const matchesFilter =
                activeCollection === 'ALL' || product.series === activeCollection;

              return (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => handleJumpToPiece(idx)}
                    className={`group flex w-full items-center gap-4 py-3.5 text-left transition-all cursor-pointer ${
                      matchesFilter ? 'opacity-100' : 'opacity-35 hover:opacity-85'
                    } ${isCurrent ? 'bg-neutral-100/75 -mx-3 px-3 rounded-xl' : ''}`}
                  >
                    <span className="tabular-nums text-xs font-medium text-neutral-400 w-7">
                      {product.id}
                    </span>

                    <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f7f7f7] p-1 border border-neutral-200/60">
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src = product.fallbackImage;
                        }}
                        className="h-full w-auto object-contain"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                        {product.collection} · {product.series}
                      </p>
                      <p className="mt-0.5 text-sm sm:text-[15px] font-medium text-[#111111]">
                        {product.name}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs sm:text-sm font-semibold text-[#111111] tabular-nums">
                        {formatINR(product.price)}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111111]" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};
