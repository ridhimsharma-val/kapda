import React, { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { ColorwayOption, SIZE_GUIDE_DATA } from '../../data/catalog';
import { useStore } from '../../store/useStore';
import { formatINR } from '../../utils/formatCurrency';
import { playPop } from '../../utils/sound';
import { KapdaLogo } from './KapdaLogo';

type InfoTab = 'none' | 'size-guide' | 'fabric-care';

export const QuickViewModal: React.FC = () => {
  const product = useStore((s) => s.selectedProduct);
  const bag = useStore((s) => s.bag);
  const isSoundEnabled = useStore((s) => s.isSoundEnabled);
  const closeQuickView = useStore((s) => s.closeQuickView);
  const addToBag = useStore((s) => s.addToBag);
  const toggleBag = useStore((s) => s.toggleBag);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColorway, setSelectedColorway] = useState<ColorwayOption | null>(null);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<InfoTab>('none');

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.defaultSize);
      setSelectedColorway(product.colorways[0] ?? null);
      setAdded(false);
      setActiveTab('none');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeTab !== 'none') {
          setActiveTab('none');
        } else {
          closeQuickView();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, activeTab, closeQuickView]);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1500);
    return () => window.clearTimeout(timer);
  }, [added]);

  if (!product) return null;

  const currentColorway = selectedColorway ?? product.colorways[0];
  const sizeGuide = SIZE_GUIDE_DATA[product.fitCategory];

  const handleAdd = () => {
    addToBag(product, selectedSize || product.defaultSize, currentColorway);
    setAdded(true);
  };

  const toggleTab = (tab: Exclude<InfoTab, 'none'>) => {
    setActiveTab((prev) => (prev === tab ? 'none' : tab));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      data-testid="quick-view-modal"
      onClick={closeQuickView}
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-white/60 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-card relative w-full max-w-[780px] max-h-[92vh] overflow-y-auto rounded-2xl border border-neutral-200/80 bg-white shadow-2xl grid grid-cols-1 md:grid-cols-2"
      >
        {/* Top-right × close button */}
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close product quick view"
          className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-600 transition-all hover:border-[#111111] hover:text-[#111111] focus:outline-none cursor-pointer"
        >
          <X className="h-4 w-4 stroke-[1.75]" />
        </button>

        {/* Left Pane: Soft neutral studio box (bg-[#f7f7f7]) with garment centered over subtle KAPDA watermark */}
        <div className="relative flex min-h-[260px] sm:min-h-[340px] md:min-h-[480px] items-center justify-center overflow-hidden bg-[#f7f7f7] p-8 border-b md:border-b-0 md:border-r border-neutral-100">
          <span
            aria-hidden="true"
            className="font-watermark pointer-events-none absolute inset-0 flex items-center justify-center text-[74px] sm:text-[92px] tracking-[0.14em] text-neutral-900/[0.045] select-none"
          >
            KAPDA
          </span>

          <span className="absolute left-5 top-5 text-[10px] font-medium tracking-[0.26em] text-neutral-400 uppercase tabular-nums">
            {product.id} / 07
          </span>

          <div className="relative z-10 flex items-center justify-center w-full max-w-[260px]">
            <img
              src={product.image}
              alt={`${product.name} in ${currentColorway.name}`}
              style={{ filter: currentColorway.cssFilter }}
              onError={(e) => {
                e.currentTarget.src = product.fallbackImage;
              }}
              className="max-h-[300px] md:max-h-[350px] w-auto object-contain drop-shadow-[0_20px_22px_rgba(0,0,0,0.14)] transition-[filter,transform] duration-500 hover:scale-[1.03]"
            />
          </div>

          <span className="absolute bottom-4 left-5 right-5 text-center text-[10px] font-medium tracking-[0.2em] text-neutral-400 uppercase">
            {currentColorway.name}
          </span>
        </div>

        {/* Right Pane */}
        <div className="flex flex-col justify-between bg-white p-6 sm:p-7">
          <div>
            {/* Modal Header Brand Anchor + Uppercase fitTag */}
            <div className="flex items-center gap-2 pr-8">
              <KapdaLogo size={15} className="text-[#111111] shrink-0" />
              <span className="text-neutral-300">·</span>
              <p className="text-[10px] font-semibold tracking-[0.24em] text-neutral-400 uppercase">
                {product.fitTag}
              </p>
            </div>

            {/* Bold product title + right-aligned INR price */}
            <div className="mt-2 flex items-baseline justify-between gap-3">
              <h2
                id="quick-view-title"
                className="text-xl sm:text-[22px] font-bold tracking-[-0.02em] text-[#111111] leading-snug"
              >
                {product.name}
              </h2>
              <span className="shrink-0 text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#111111] tabular-nums">
                {formatINR(product.price)}
              </span>
            </div>

            {/* 2-line description */}
            <p className="mt-2.5 text-xs sm:text-[13px] leading-[1.55] text-neutral-500 line-clamp-2">
              {product.description}
            </p>

            {/* Interactive Colorway Switcher */}
            <div className="mt-4">
              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                  Colour
                </span>
                <span
                  data-testid="selected-colorway-label"
                  className="text-[11px] font-medium tracking-[0.16em] text-neutral-800 uppercase"
                >
                  {currentColorway.name}
                </span>
              </div>

              <div
                className="mt-2.5 flex items-center gap-2.5"
                role="radiogroup"
                aria-label="Select colorway"
              >
                {product.colorways.map((cw) => {
                  const isActive = currentColorway.name === cw.name;
                  return (
                    <button
                      key={cw.name}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      aria-label={`Select colorway ${cw.name}`}
                      title={cw.name}
                      onClick={() => {
                        if (isSoundEnabled) playPop();
                        setSelectedColorway(cw);
                      }}
                      className={`h-6 w-6 rounded-full border border-black/15 transition-all cursor-pointer focus:outline-none ${
                        isActive
                          ? 'ring-2 ring-[#111111] ring-offset-2 scale-105'
                          : 'opacity-75 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{ backgroundColor: cw.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector: interactive pill buttons (S, M, L, XL) */}
            <div className="mt-4">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                Select Size
              </span>

              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Select size">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        if (isSoundEnabled) playPop();
                        setSelectedSize(size);
                      }}
                      className={`min-w-[44px] rounded-full border px-4 py-1.5 text-xs font-medium tracking-[0.08em] transition-all cursor-pointer focus:outline-none ${
                        isSelected
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-[#111111]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mutually Exclusive Info Tabs: Compact Size Guide OR Minimalist Fabric & Care Grid */}
            {activeTab === 'size-guide' && (
              <div
                data-testid="size-guide-panel"
                className="animate-editorial-reveal mt-3.5 rounded-xl border border-neutral-200 bg-[#fafafa] p-3 text-left"
              >
                <p className="text-[10px] font-medium text-neutral-600">{sizeGuide.subtitle}</p>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full text-[11px] tabular-nums">
                    <thead>
                      <tr className="border-b border-neutral-200 text-neutral-400">
                        {sizeGuide.columns.map((col) => (
                          <th key={col} className="py-1 pr-2 font-medium text-left uppercase tracking-wider">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sizeGuide.rows.map((row) => (
                        <tr
                          key={row[0]}
                          className={`border-b border-neutral-100 last:border-b-0 ${
                            row[0] === selectedSize ? 'font-semibold text-[#111111]' : 'text-neutral-600'
                          }`}
                        >
                          {row.map((cell, idx) => (
                            <td key={idx} className="py-1 pr-2">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'fabric-care' && (
              <div
                data-testid="fabric-care-panel"
                className="animate-editorial-reveal mt-3.5 rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5 text-left"
              >
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                  <div>
                    <dt className="text-[9px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                      Weight (GSM)
                    </dt>
                    <dd className="mt-0.5 text-[11px] font-medium text-[#111111]">
                      {product.fabricSpecs.gsm}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[9px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                      Composition
                    </dt>
                    <dd className="mt-0.5 text-[11px] font-medium text-[#111111]">
                      {product.fabricSpecs.composition}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[9px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                      Weave
                    </dt>
                    <dd className="mt-0.5 text-[11px] font-medium text-[#111111]">
                      {product.fabricSpecs.weave}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[9px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                      Care Instructions
                    </dt>
                    <dd className="mt-0.5 text-[11px] font-medium text-[#111111]">
                      {product.fabricSpecs.care}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>

          {/* Action Row: Solid black pill + ADD TO BAG next to underlined SIZE GUIDE and FABRIC & CARE toggles */}
          <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-col gap-2.5">
            <button
              type="button"
              data-testid="add-to-bag-button"
              onClick={handleAdd}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[11px] font-semibold tracking-[0.2em] uppercase transition-all duration-300 focus:outline-none cursor-pointer ${
                added
                  ? 'bg-emerald-950 text-white scale-[1.01] shadow-md'
                  : 'bg-[#111111] text-white hover:bg-neutral-800 active:scale-[0.99]'
              }`}
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>ADDED TO BAG</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5 stroke-[2.25]" />
                  <span>ADD TO BAG</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between gap-3 pt-0.5">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => toggleTab('size-guide')}
                  className={`text-[10px] font-semibold tracking-[0.18em] uppercase underline underline-offset-4 transition-colors focus:outline-none cursor-pointer ${
                    activeTab === 'size-guide'
                      ? 'text-[#111111]'
                      : 'text-neutral-500 hover:text-[#111111]'
                  }`}
                >
                  SIZE GUIDE
                </button>
                <button
                  type="button"
                  onClick={() => toggleTab('fabric-care')}
                  className={`text-[10px] font-semibold tracking-[0.18em] uppercase underline underline-offset-4 transition-colors focus:outline-none cursor-pointer ${
                    activeTab === 'fabric-care'
                      ? 'text-[#111111]'
                      : 'text-neutral-500 hover:text-[#111111]'
                  }`}
                >
                  FABRIC &amp; CARE
                </button>
              </div>

              {bagCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    closeQuickView();
                    toggleBag(true);
                  }}
                  className="text-[10px] font-medium tracking-[0.16em] text-neutral-500 uppercase transition-colors hover:text-[#111111] cursor-pointer"
                >
                  Bag ({bagCount}) →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
