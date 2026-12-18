import { useCallback, useRef } from 'react';
import { CATALOG } from './data/catalog';
import { useStore } from './store/useStore';
import { Navbar } from './components/ui/Navbar';
import { HeroHeader } from './components/ui/HeroHeader';
import { ProductFooter } from './components/ui/ProductFooter';
import { QuickViewModal } from './components/ui/QuickViewModal';
import { BagDrawer } from './components/ui/BagDrawer';
import { MenuDrawer } from './components/ui/MenuDrawer';
import { CustomCursor } from './components/ui/CustomCursor';
import { StudioCanvas } from './components/scene/StudioCanvas';

export function App() {
  const activeIndex = useStore((s) => s.activeIndex);
  const selectedProduct = useStore((s) => s.selectedProduct);
  const watermarkTextRef = useRef<HTMLSpanElement | null>(null);

  const activeProduct = CATALOG[activeIndex];

  const handleProgressShift = useCallback((progress: number) => {
    if (!watermarkTextRef.current) return;
    const shiftX = Math.sin(progress * 0.45) * -18;
    watermarkTextRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}px, -3%, 0)`;
  }, []);

  return (
    <div
      data-testid="studio-shell"
      data-studio-bg={activeProduct.studioBg}
      style={{ backgroundColor: activeProduct.studioBg }}
      className="relative flex min-h-dvh h-dvh flex-col justify-between overflow-hidden text-[#111111] transition-colors duration-700 ease-in-out"
    >
      {/* Studio Backdrop Layer (blurs smoothly behind Quick-View Modal) */}
      <div
        className={`flex flex-1 flex-col justify-between min-h-0 transition-[filter,transform] duration-300 ease-out ${
          selectedProduct ? 'blur-[6px] scale-[0.994]' : ''
        }`}
      >
        <Navbar />

        <main className="relative flex flex-1 flex-col min-h-0 overflow-hidden">
          <HeroHeader />

          {/* Giant ultra-light KAPDA Watermark sitting behind the 3D garments */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
          >
            <span
              ref={watermarkTextRef}
              style={{ transform: 'translate3d(0px, -3%, 0)' }}
              className="font-watermark will-change-transform whitespace-nowrap text-[24vw] sm:text-[21vw] lg:text-[18.5vw] leading-none tracking-[0.09em] text-neutral-900/[0.06]"
            >
              KAPDA
            </span>
          </div>

          <StudioCanvas onProgressShift={handleProgressShift} />
        </main>

        <ProductFooter />
      </div>

      <QuickViewModal />
      <BagDrawer />
      <MenuDrawer />
      <CustomCursor />
    </div>
  );
}

export default App;
