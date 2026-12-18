import React from 'react';
import {
  GalleryHorizontalEnd,
  LayoutGrid,
  Menu,
  ShoppingBag,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { KapdaLogo } from './KapdaLogo';

export const Navbar: React.FC = () => {
  const bag = useStore((s) => s.bag);
  const bagPulseKey = useStore((s) => s.bagPulseKey);
  const viewMode = useStore((s) => s.viewMode);
  const isSoundEnabled = useStore((s) => s.isSoundEnabled);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const setViewMode = useStore((s) => s.setViewMode);
  const toggleMenu = useStore((s) => s.toggleMenu);
  const toggleBag = useStore((s) => s.toggleBag);
  const toggleSound = useStore((s) => s.toggleSound);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const isGrid = viewMode === 'grid';

  return (
    <header className="relative z-30 w-full bg-white/65 backdrop-blur-md border-b border-neutral-900/[0.06] transition-colors duration-700">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Left: Geometric Devanagari क mark + KAPDA wordmark */}
        <button
          type="button"
          onClick={() => {
            setActiveIndex(0);
            setViewMode('carousel');
          }}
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

        {/* Right: Carousel/Grid Toggle + SOUND Toggle + MENU trigger + Shopping Bag */}
        <div className="flex items-center gap-3.5 sm:gap-5">
          <button
            type="button"
            data-testid="view-mode-toggle"
            onClick={() => setViewMode(isGrid ? 'carousel' : 'grid')}
            aria-label={isGrid ? 'Switch to 3D carousel view' : 'Switch to grid view'}
            title={isGrid ? '3D Carousel View' : 'Catalog Grid View'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200/90 bg-white/80 text-neutral-700 transition-all hover:border-[#111111] hover:text-[#111111] focus:outline-none cursor-pointer"
          >
            {isGrid ? (
              <GalleryHorizontalEnd className="h-3.5 w-3.5 stroke-[1.75]" />
            ) : (
              <LayoutGrid className="h-3.5 w-3.5 stroke-[1.75]" />
            )}
          </button>

          <button
            type="button"
            data-testid="sound-toggle"
            onClick={toggleSound}
            aria-pressed={isSoundEnabled}
            aria-label={isSoundEnabled ? 'Mute tactile sound' : 'Enable tactile sound'}
            title={isSoundEnabled ? 'Tactile Sound: On' : 'Tactile Sound: Off'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all focus:outline-none cursor-pointer ${
              isSoundEnabled
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-neutral-200/90 bg-white/80 text-neutral-500 hover:border-[#111111] hover:text-[#111111]'
            }`}
          >
            {isSoundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 stroke-[1.75]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 stroke-[1.75]" />
            )}
          </button>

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
