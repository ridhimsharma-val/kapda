import React from 'react';
import { Menu, ShoppingBag } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { KapdaLogo } from './KapdaLogo';

export const Navbar: React.FC = () => {
  const bag = useStore((s) => s.bag);
  const bagPulseKey = useStore((s) => s.bagPulseKey);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const toggleMenu = useStore((s) => s.toggleMenu);
  const toggleBag = useStore((s) => s.toggleBag);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="relative z-30 w-full bg-white/65 backdrop-blur-md border-b border-neutral-900/[0.06] transition-colors duration-700">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Left: Geometric Devanagari क mark + KAPDA wordmark */}
        <button
          type="button"
          onClick={() => setActiveIndex(0)}
          className="text-left focus:outline-none"
          aria-label="Kapda — Return to piece 01"
        >
          <div className="flex items-center gap-3 cursor-pointer group">
            <KapdaLogo
              className="text-[#111111] transition-transform duration-300 group-hover:scale-105"
              size={24}
            />
            <span className="text-lg font-bold tracking-[0.2em] text-[#111111] uppercase font-sans">
              KAPDA
            </span>
          </div>
        </button>

        {/* Right: MENU trigger + shopping bag icon with small black item-count pill when bag.length > 0 */}
        <div className="flex items-center gap-5 sm:gap-7">
          <button
            type="button"
            onClick={() => toggleMenu(true)}
            className="group flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] text-neutral-700 uppercase transition-colors hover:text-[#111111] focus:outline-none cursor-pointer"
            aria-label="Open wardrobe menu"
          >
            <Menu className="h-3.5 w-3.5 stroke-[1.75] transition-transform duration-200 group-hover:scale-105" />
            <span>MENU</span>
          </button>

          <button
            type="button"
            onClick={() => toggleBag(true)}
            key={bagPulseKey}
            className={`group relative flex items-center justify-center rounded-full p-2 text-[#111111] transition-colors hover:bg-neutral-100 focus:outline-none cursor-pointer ${
              bagPulseKey > 0 ? 'animate-bag-pop' : ''
            }`}
            aria-label={`Open shopping bag (${bagCount} items)`}
          >
            <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" />
            {bag.length > 0 && (
              <span
                data-testid="bag-count"
                className="tabular-nums absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#111111] px-1 text-[9px] font-semibold leading-none text-white"
              >
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
