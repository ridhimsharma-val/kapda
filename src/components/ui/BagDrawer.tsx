import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatINR } from '../../utils/formatCurrency';
import { KapdaLogo } from './KapdaLogo';

export const BagDrawer: React.FC = () => {
  const isBagOpen = useStore((s) => s.isBagOpen);
  const bag = useStore((s) => s.bag);
  const toggleBag = useStore((s) => s.toggleBag);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromBag = useStore((s) => s.removeFromBag);
  const clearBag = useStore((s) => s.clearBag);

  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    if (!isBagOpen) {
      setCheckedOut(false);
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleBag(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isBagOpen, toggleBag]);

  if (!isBagOpen) return null;

  const totalCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bag.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={() => toggleBag(false)}
      className="animate-modal-backdrop fixed inset-0 z-50 flex justify-end bg-white/45 backdrop-blur-md"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="animate-drawer-slide flex h-full w-full max-w-md flex-col justify-between border-l border-neutral-200 bg-white p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 pb-5">
          <div className="flex items-center gap-3">
            <KapdaLogo size={20} className="text-[#111111] shrink-0" />
            <div>
              <p className="text-[10px] font-semibold tracking-[0.26em] text-neutral-400 uppercase">
                Your Selection
              </p>
              <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-[#111111]">
                Shopping Bag ({totalCount})
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleBag(false)}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition-colors hover:border-[#111111] hover:text-[#111111] cursor-pointer"
          >
            <X className="h-4 w-4 stroke-[1.75]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950 text-white">
                <Check className="h-5 w-5" />
              </div>
              <p className="mt-4 text-base font-semibold text-[#111111]">
                Atelier Reservation Placed
              </p>
              <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                Your curated Kapda pieces are reserved for dispatch with complimentary cotton
                garment care bags.
              </p>
              <button
                type="button"
                onClick={() => toggleBag(false)}
                className="mt-6 rounded-full bg-[#111111] px-6 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-white uppercase cursor-pointer"
              >
                Return to Wardrobe
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-6">
              <ShoppingBag className="h-8 w-8 text-neutral-300 stroke-[1.5]" />
              <p className="mt-4 text-sm font-medium text-[#111111]">Your bag is empty</p>
              <p className="mt-1.5 text-xs text-neutral-500 leading-relaxed">
                Click any centered garment in the 3D studio arc to inspect its fabric and select a
                size.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {bag.map((item) => {
                const key = `${item.product.id}-${item.size}-${item.colorway.name}`;
                return (
                  <li key={key} className="flex gap-4 py-4">
                    <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl studio-surface p-1.5 border border-neutral-100">
                      <img
                        src={item.product.image}
                        alt={`${item.product.name} — ${item.colorway.name}`}
                        style={{ filter: item.colorway.cssFilter }}
                        onError={(e) => {
                          e.currentTarget.src = item.product.fallbackImage;
                        }}
                        className="h-full w-auto object-contain"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#111111] truncate">
                            {item.product.name}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: item.colorway.hex }}
                            />
                            <span>{item.colorway.name}</span>
                            <span>·</span>
                            <span>Size {item.size}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromBag(item.product.id, item.size, item.colorway.name)
                          }
                          aria-label={`Remove ${item.product.name} (${item.colorway.name})`}
                          className="text-neutral-400 hover:text-[#111111] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-neutral-200 px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, item.size, -1, item.colorway.name)
                            }
                            aria-label="Decrease quantity"
                            className="p-1 text-neutral-500 hover:text-[#111111] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, item.size, 1, item.colorway.name)
                            }
                            aria-label="Increase quantity"
                            className="p-1 text-neutral-500 hover:text-[#111111] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#111111] tabular-nums">
                          {formatINR(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {bag.length > 0 && !checkedOut && (
          <div className="border-t border-neutral-100 pt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">Estimated Subtotal</span>
              <span className="text-lg font-semibold text-[#111111] tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-neutral-400">
              Complimentary insured courier across India.
            </p>
            <button
              type="button"
              onClick={() => {
                setCheckedOut(true);
                clearBag();
              }}
              className="mt-4 w-full rounded-full bg-[#111111] py-3.5 text-xs font-semibold tracking-[0.22em] text-white uppercase transition-colors hover:bg-neutral-800 cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
