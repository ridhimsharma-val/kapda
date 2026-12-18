import React, { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { CATALOG } from '../../data/catalog';
import { useStore } from '../../store/useStore';
import { formatINR } from '../../utils/formatCurrency';
import { KapdaLogo } from './KapdaLogo';

export const MenuDrawer: React.FC = () => {
  const isMenuOpen = useStore((s) => s.isMenuOpen);
  const activeIndex = useStore((s) => s.activeIndex);
  const toggleMenu = useStore((s) => s.toggleMenu);
  const setActiveIndex = useStore((s) => s.setActiveIndex);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleMenu(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMenuOpen, toggleMenu]);

  if (!isMenuOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Wardrobe Menu"
      onClick={() => toggleMenu(false)}
      className="animate-modal-backdrop fixed inset-0 z-50 flex justify-end bg-white/45 backdrop-blur-md"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="animate-drawer-slide flex h-full w-full max-w-lg flex-col justify-between border-l border-neutral-200 bg-white p-6 sm:p-8 shadow-2xl overflow-y-auto"
      >
        <div>
          <div className="flex items-center justify-between border-b border-neutral-100 pb-5">
            <div className="flex items-center gap-3">
              <KapdaLogo size={20} className="text-[#111111] shrink-0" />
              <div>
                <p className="text-[10px] font-semibold tracking-[0.26em] text-neutral-400 uppercase">
                  Curated Wardrobe
                </p>
                <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-[#111111]">
                  Season 01 Index
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleMenu(false)}
              aria-label="Close menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition-colors hover:border-[#111111] hover:text-[#111111] cursor-pointer"
            >
              <X className="h-4 w-4 stroke-[1.75]" />
            </button>
          </div>

          <ul className="mt-4 divide-y divide-neutral-100">
            {CATALOG.map((product, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      toggleMenu(false);
                    }}
                    className={`group flex w-full items-center gap-4 py-3.5 text-left transition-colors cursor-pointer ${
                      isCurrent ? 'studio-surface -mx-3 px-3 rounded-xl' : 'hover:opacity-80'
                    }`}
                  >
                    <span className="tabular-nums text-xs font-medium text-neutral-400 w-6">
                      {product.id}
                    </span>
                    <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg studio-surface p-1 border border-neutral-100">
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
                      <p className="text-[10px] font-semibold tracking-[0.2em] text-neutral-400 uppercase truncate">
                        {product.collection}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-[#111111] truncate">
                        {product.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-medium text-neutral-700 tabular-nums">
                        {formatINR(product.price)}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111111]" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-8 border-t border-neutral-100 pt-5">
          <p className="text-[10px] font-semibold tracking-[0.24em] text-neutral-400 uppercase">
            Atelier Philosophy
          </p>
          <p className="mt-2 text-xs leading-relaxed text-neutral-500">
            Seven foundational pieces milled in small runs across Tiruppur, Murshidabad,
            Ahmedabad, and Jaipur using unbleached organic fibres and natural mineral dyes.
          </p>
        </div>
      </aside>
    </div>
  );
};
