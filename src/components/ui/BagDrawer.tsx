import React, { useEffect, useState } from 'react';
import { Bookmark, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CATALOG, Product } from '../../data/catalog';
import { useStore } from '../../store/useStore';
import { formatINR } from '../../utils/formatCurrency';
import { KapdaLogo } from './KapdaLogo';

export const BagDrawer: React.FC = () => {
  const isBagOpen = useStore((s) => s.isBagOpen);
  const isSavedOpen = useStore((s) => s.isSavedOpen);
  const bag = useStore((s) => s.bag);
  const savedIds = useStore((s) => s.savedIds);
  const toggleBag = useStore((s) => s.toggleBag);
  const toggleSavedDrawer = useStore((s) => s.toggleSavedDrawer);
  const toggleSaved = useStore((s) => s.toggleSaved);
  const moveSavedToBag = useStore((s) => s.moveSavedToBag);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromBag = useStore((s) => s.removeFromBag);
  const openCheckout = useStore((s) => s.openCheckout);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const openQuickView = useStore((s) => s.openQuickView);

  const [savedSizes, setSavedSizes] = useState<Record<string, string>>({});

  const isDrawerOpen = isBagOpen || isSavedOpen;
  const activeTab: 'bag' | 'saved' = isSavedOpen ? 'saved' : 'bag';

  const closeDrawer = () => toggleBag(false);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleBag(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isDrawerOpen, toggleBag]);

  if (!isDrawerOpen) return null;

  const totalCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = bag.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const savedProducts = savedIds
    .map((id) => CATALOG.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const handleInspectSaved = (product: Product) => {
    const idx = CATALOG.findIndex((p) => p.id === product.id);
    if (idx >= 0) setActiveIndex(idx);
    closeDrawer();
    openQuickView(product);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeTab === 'saved' ? 'Saved Archive' : 'Shopping Bag'}
      data-testid="bag-drawer"
      onClick={closeDrawer}
      className="animate-modal-backdrop fixed inset-0 z-50 flex justify-end bg-white/45 backdrop-blur-md"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="animate-drawer-slide flex h-full w-full max-w-md flex-col justify-between border-l border-neutral-200 bg-white p-6 sm:p-8 shadow-2xl"
      >
        <div className="border-b border-neutral-100 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <KapdaLogo size={20} className="text-[#111111] shrink-0" />
              <div>
                <p className="text-[10px] font-semibold tracking-[0.26em] text-neutral-400 uppercase">
                  {activeTab === 'saved' ? 'Wishlist Archive' : 'Your Selection'}
                </p>
                <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-[#111111]">
                  {activeTab === 'saved'
                    ? `Saved Archive (${savedProducts.length})`
                    : `Shopping Bag (${totalCount})`}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close drawer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition-colors hover:border-[#111111] hover:text-[#111111] cursor-pointer"
            >
              <X className="h-4 w-4 stroke-[1.75]" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Bag and Saved Archive"
            className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-neutral-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'bag'}
              data-testid="drawer-tab-bag"
              onClick={() => toggleBag(true)}
              className={`rounded-full py-2 text-[10px] font-semibold tracking-[0.2em] uppercase transition-all cursor-pointer focus:outline-none ${
                activeTab === 'bag'
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'text-neutral-500 hover:text-[#111111]'
              }`}
            >
              BAG ({totalCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'saved'}
              data-testid="drawer-tab-saved"
              onClick={() => toggleSavedDrawer(true)}
              className={`rounded-full py-2 text-[10px] font-semibold tracking-[0.2em] uppercase transition-all cursor-pointer focus:outline-none ${
                activeTab === 'saved'
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'text-neutral-500 hover:text-[#111111]'
              }`}
            >
              SAVED ({savedProducts.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {activeTab === 'bag' ? (
            bag.length === 0 ? (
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
            )
          ) : savedProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center px-6">
              <Bookmark className="h-8 w-8 text-neutral-300 stroke-[1.5]" />
              <p className="mt-4 text-sm font-medium text-[#111111]">No saved pieces yet</p>
              <p className="mt-1.5 text-xs text-neutral-500 leading-relaxed">
                Bookmark pieces from the grid or quick view to keep your curated wardrobe archive
                within reach.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {savedProducts.map((product) => {
                const chosenSize = savedSizes[product.id] ?? product.defaultSize;
                return (
                  <li
                    key={product.id}
                    data-testid={`saved-item-${product.id}`}
                    className="flex gap-4 py-4"
                  >
                    <button
                      type="button"
                      onClick={() => handleInspectSaved(product)}
                      aria-label={`Inspect ${product.name}`}
                      className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl studio-surface p-1.5 border border-neutral-100 transition-colors hover:border-neutral-300 cursor-pointer"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src = product.fallbackImage;
                        }}
                        className="h-full w-auto object-contain"
                      />
                    </button>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => handleInspectSaved(product)}
                            className="text-left text-sm font-medium text-[#111111] truncate hover:underline underline-offset-4 cursor-pointer block max-w-full"
                          >
                            {product.name}
                          </button>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-neutral-500">
                            <span>{product.colorName}</span>
                            <span>·</span>
                            <span className="font-semibold text-[#111111] tabular-nums">
                              {formatINR(product.price)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          data-testid={`remove-saved-${product.id}`}
                          onClick={() => toggleSaved(product.id)}
                          aria-label={`Remove ${product.name} from saved archive`}
                          title="Remove from saved"
                          className="text-neutral-400 hover:text-[#111111] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1" role="radiogroup" aria-label={`Size for ${product.name}`}>
                          {product.sizes.map((size) => {
                            const active = chosenSize === size;
                            return (
                              <button
                                key={size}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() =>
                                  setSavedSizes((prev) => ({ ...prev, [product.id]: size }))
                                }
                                className={`h-6 min-w-[26px] rounded-full border px-1.5 text-[10px] font-semibold tracking-wider transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#111111] bg-[#111111] text-white'
                                    : 'border-neutral-200 bg-white text-neutral-600 hover:border-[#111111]'
                                }`}
                              >
                                {size}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          data-testid={`move-to-bag-${product.id}`}
                          onClick={() => moveSavedToBag(product.id, chosenSize)}
                          className="rounded-full bg-[#111111] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-neutral-800 cursor-pointer"
                        >
                          MOVE TO BAG
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {activeTab === 'bag' && bag.length > 0 && (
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
              data-testid="proceed-to-checkout"
              onClick={openCheckout}
              className="mt-4 w-full rounded-full bg-[#111111] py-3.5 text-xs font-semibold tracking-[0.22em] text-white uppercase transition-colors hover:bg-neutral-800 cursor-pointer"
            >
              Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
