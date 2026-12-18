import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CATALOG, ColorwayOption, Product } from '../data/catalog';

export type CursorMode = 'default' | 'drag' | 'view';
export type ViewMode = 'carousel' | 'grid';

export interface BagItem {
  product: Product;
  size: string;
  colorway: ColorwayOption;
  quantity: number;
}

export interface StoreState {
  activeIndex: number;
  selectedProduct: Product | null;
  bag: BagItem[];
  savedIds: string[];
  isBagOpen: boolean;
  isSavedOpen: boolean;
  isMenuOpen: boolean;
  isCheckoutOpen: boolean;
  viewMode: ViewMode;
  activeCollection: string;
  bagPulseKey: number;
  cursorMode: CursorMode;
  isStageHovered: boolean;

  setActiveIndex: (index: number) => void;
  nextItem: () => void;
  prevItem: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToBag: (product: Product, size: string, colorway?: ColorwayOption) => void;
  removeFromBag: (productId: string, size?: string, colorwayName?: string) => void;
  updateQuantity: (
    productId: string,
    size: string,
    delta: number,
    colorwayName?: string
  ) => void;
  clearBag: () => void;
  toggleSaved: (productId: string) => void;
  moveSavedToBag: (productId: string, size?: string) => void;
  toggleBag: (open?: boolean) => void;
  toggleSavedDrawer: (open?: boolean) => void;
  toggleMenu: (open?: boolean) => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  setViewMode: (mode: ViewMode) => void;
  setActiveCollection: (collection: string) => void;
  setCursorMode: (mode: CursorMode) => void;
  setStageHovered: (hovered: boolean) => void;
}

export const selectIsOverlayOpen = (s: StoreState): boolean =>
  Boolean(s.selectedProduct) || s.isBagOpen || s.isSavedOpen || s.isMenuOpen || s.isCheckoutOpen;

const TOTAL_ITEMS = CATALOG.length;

function normalizeIndex(index: number): number {
  return ((index % TOTAL_ITEMS) + TOTAL_ITEMS) % TOTAL_ITEMS;
}

function matchesBagItem(
  item: BagItem,
  productId: string,
  size?: string,
  colorwayName?: string
): boolean {
  if (item.product.id !== productId) return false;
  if (size !== undefined && item.size !== size) return false;
  if (colorwayName !== undefined && item.colorway.name !== colorwayName) return false;
  return true;
}

function upsertBagItem(
  bag: BagItem[],
  product: Product,
  size: string,
  colorway?: ColorwayOption
): BagItem[] {
  const chosenColorway = colorway ?? product.colorways[0];
  const existing = bag.find((item) =>
    matchesBagItem(item, product.id, size, chosenColorway.name)
  );
  if (existing) {
    return bag.map((item) =>
      matchesBagItem(item, product.id, size, chosenColorway.name)
        ? { ...item, quantity: item.quantity + 1 }
        : item
    );
  }
  return [...bag, { product, size, colorway: chosenColorway, quantity: 1 }];
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      activeIndex: 0,
      selectedProduct: null,
      bag: [],
      savedIds: [],
      isBagOpen: false,
      isSavedOpen: false,
      isMenuOpen: false,
      isCheckoutOpen: false,
      viewMode: 'carousel',
      activeCollection: 'ALL',
      bagPulseKey: 0,
      cursorMode: 'default',
      isStageHovered: false,

      setActiveIndex: (index) => set({ activeIndex: normalizeIndex(index) }),

      nextItem: () =>
        set((state) => ({ activeIndex: normalizeIndex(state.activeIndex + 1) })),

      prevItem: () =>
        set((state) => ({ activeIndex: normalizeIndex(state.activeIndex - 1) })),

      openQuickView: (product) =>
        set({
          selectedProduct: product,
          isBagOpen: false,
          isSavedOpen: false,
          isStageHovered: false,
          cursorMode: 'default',
        }),

      closeQuickView: () => set({ selectedProduct: null }),

      addToBag: (product, size, colorway) =>
        set((state) => ({
          bag: upsertBagItem(state.bag, product, size, colorway),
          bagPulseKey: state.bagPulseKey + 1,
        })),

      removeFromBag: (productId, size, colorwayName) =>
        set((state) => ({
          bag: state.bag.filter(
            (item) => !matchesBagItem(item, productId, size, colorwayName)
          ),
        })),

      updateQuantity: (productId, size, delta, colorwayName) =>
        set((state) => ({
          bag: state.bag
            .map((item) =>
              matchesBagItem(item, productId, size, colorwayName)
                ? { ...item, quantity: item.quantity + delta }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      clearBag: () => set({ bag: [] }),

      toggleSaved: (productId) =>
        set((state) => {
          const exists = state.savedIds.includes(productId);
          return {
            savedIds: exists
              ? state.savedIds.filter((id) => id !== productId)
              : [...state.savedIds, productId],
          };
        }),

      moveSavedToBag: (productId, size) => {
        const product = CATALOG.find((p) => p.id === productId);
        if (!product) return;
        set((state) => ({
          bag: upsertBagItem(
            state.bag,
            product,
            size || product.defaultSize,
            product.colorways[0]
          ),
          savedIds: state.savedIds.filter((id) => id !== productId),
          bagPulseKey: state.bagPulseKey + 1,
        }));
      },

      toggleBag: (open) =>
        set((state) => {
          const nextOpen = typeof open === 'boolean' ? open : !state.isBagOpen;
          return {
            isBagOpen: nextOpen,
            isSavedOpen: false,
            isMenuOpen: nextOpen ? false : state.isMenuOpen,
            isStageHovered: nextOpen ? false : state.isStageHovered,
            cursorMode: nextOpen ? 'default' : state.cursorMode,
          };
        }),

      toggleSavedDrawer: (open) =>
        set((state) => {
          const nextOpen = typeof open === 'boolean' ? open : !state.isSavedOpen;
          return {
            isSavedOpen: nextOpen,
            isBagOpen: false,
            isMenuOpen: nextOpen ? false : state.isMenuOpen,
            isStageHovered: nextOpen ? false : state.isStageHovered,
            cursorMode: nextOpen ? 'default' : state.cursorMode,
          };
        }),

      toggleMenu: (open) =>
        set((state) => {
          const nextOpen = typeof open === 'boolean' ? open : !state.isMenuOpen;
          return {
            isMenuOpen: nextOpen,
            isBagOpen: nextOpen ? false : state.isBagOpen,
            isSavedOpen: nextOpen ? false : state.isSavedOpen,
            isStageHovered: nextOpen ? false : state.isStageHovered,
            cursorMode: nextOpen ? 'default' : state.cursorMode,
          };
        }),

      openCheckout: () =>
        set({
          isBagOpen: false,
          isSavedOpen: false,
          isMenuOpen: false,
          isCheckoutOpen: true,
          isStageHovered: false,
          cursorMode: 'default',
        }),

      closeCheckout: () => set({ isCheckoutOpen: false }),

      setViewMode: (mode) =>
        set({ viewMode: mode, isStageHovered: false, cursorMode: 'default' }),

      setActiveCollection: (collection) => set({ activeCollection: collection }),

      setCursorMode: (mode) => set({ cursorMode: mode }),

      setStageHovered: (hovered) =>
        set((state) => {
          const overlayOpen = selectIsOverlayOpen(state);
          if (!hovered || overlayOpen) {
            return { isStageHovered: false, cursorMode: 'default' };
          }
          return {
            isStageHovered: true,
            cursorMode: state.cursorMode === 'default' ? 'drag' : state.cursorMode,
          };
        }),
    }),
    {
      name: 'kapda-storage',
      partialize: (state) => ({
        bag: state.bag,
        savedIds: state.savedIds,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<
          Pick<StoreState, 'bag' | 'savedIds'>
        >;
        const savedIds = Array.isArray(persisted.savedIds)
          ? Array.from(
              new Set(persisted.savedIds.filter((id): id is string => typeof id === 'string'))
            )
          : currentState.savedIds;
        const bag = Array.isArray(persisted.bag)
          ? persisted.bag
              .filter(
                (item): item is BagItem =>
                  Boolean(
                    item &&
                      item.product &&
                      typeof item.product.id === 'string' &&
                      typeof item.quantity === 'number' &&
                      item.quantity > 0
                  )
              )
              .map((item) => {
                const freshProduct = CATALOG.find((p) => p.id === item.product.id);
                return freshProduct ? { ...item, product: freshProduct } : item;
              })
          : currentState.bag;
        return {
          ...currentState,
          bag,
          savedIds,
        };
      },
    }
  )
);
