import React from 'react';
import { Bookmark } from 'lucide-react';
import { CATALOG, COLLECTION_FILTERS } from '../../data/catalog';
import { useStore } from '../../store/useStore';
import { formatINR } from '../../utils/formatCurrency';

export const CatalogGrid: React.FC = () => {
  const activeCollection = useStore((s) => s.activeCollection);
  const savedIds = useStore((s) => s.savedIds);
  const setActiveCollection = useStore((s) => s.setActiveCollection);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const openQuickView = useStore((s) => s.openQuickView);
  const toggleSaved = useStore((s) => s.toggleSaved);

  const visibleProducts =
    activeCollection === 'ALL'
      ? CATALOG
      : CATALOG.filter((item) => item.series === activeCollection);

  return (
    <section
      data-testid="catalog-grid"
      aria-label="Wardrobe catalog grid"
      className="animate-editorial-reveal relative z-20 mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 sm:px-8 lg:px-12"
    >
      {/* Editorial Grid Header & Series Filter Bar */}
      <div className="flex flex-col gap-4 border-b border-neutral-900/[0.06] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.28em] text-neutral-400 uppercase">
            CURATED WARDROBE · {visibleProducts.length}{' '}
            {visibleProducts.length === 1 ? 'PIECE' : 'PIECES'}
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#111111]">
            Archive Grid
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter collection">
          {COLLECTION_FILTERS.map((filter) => {
            const active = activeCollection === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveCollection(filter.id)}
                className={`rounded-full border px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase transition-all cursor-pointer focus:outline-none ${
                  active
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-neutral-200 bg-white/80 text-neutral-600 hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Desktop / 1-Column Mobile Editorial Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.map((product) => {
          const catalogIdx = CATALOG.findIndex((p) => p.id === product.id);
          const isSaved = savedIds.includes(product.id);
          return (
            <div key={product.id} className="group relative flex flex-col text-left">
              <button
                type="button"
                data-testid={`grid-card-${product.id}`}
                onClick={() => {
                  if (catalogIdx >= 0) setActiveIndex(catalogIdx);
                  openQuickView(product);
                }}
                className="flex w-full flex-col text-left focus:outline-none cursor-pointer"
              >
                <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#f7f7f7] p-8 border border-neutral-200/60 transition-all duration-300 group-hover:border-neutral-300 group-hover:shadow-md">
                  <span className="absolute left-4 top-4 tabular-nums text-[10px] font-medium tracking-[0.24em] text-neutral-400">
                    {product.id}
                  </span>

                  <span
                    aria-hidden="true"
                    className="font-watermark pointer-events-none absolute inset-0 flex items-center justify-center text-[64px] tracking-[0.14em] text-neutral-900/[0.035] select-none"
                  >
                    KAPDA
                  </span>

                  <img
                    src={product.image}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.src = product.fallbackImage;
                    }}
                    className="relative z-10 max-h-[82%] w-auto object-contain drop-shadow-[0_18px_20px_rgba(0,0,0,0.12)] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>

                <div className="mt-3.5 flex items-baseline justify-between gap-3 px-0.5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-neutral-400 uppercase truncate">
                      {product.collection}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#111111] truncate">
                      {product.name}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-[#111111] tabular-nums">
                    {formatINR(product.price)}
                  </span>
                </div>
              </button>

              <button
                type="button"
                data-testid={`grid-save-${product.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSaved(product.id);
                }}
                aria-pressed={isSaved}
                aria-label={
                  isSaved
                    ? `Remove ${product.name} from saved archive`
                    : `Save ${product.name} to archive`
                }
                title={isSaved ? 'Saved to archive' : 'Save piece'}
                className={`absolute right-3.5 top-3.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border transition-all focus:outline-none cursor-pointer ${
                  isSaved
                    ? 'border-[#111111]/25 bg-white text-[#111111] shadow-xs'
                    : 'border-neutral-200/80 bg-white/85 text-neutral-500 backdrop-blur-sm hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 stroke-[1.75] transition-colors ${
                    isSaved ? 'fill-[#111111] text-[#111111]' : ''
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
