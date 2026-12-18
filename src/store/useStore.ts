import { create } from 'zustand';
import { CATALOG, ColorwayOption, Product } from '../data/catalog';
import { playPop, playTick, unlockAudio } from '../utils/sound';

export type CursorMode = 'default' | 'drag' | 'view';
export type ViewMode = 'carousel' | 'grid';

export interface BagItem {
  product: Product;
  size: string;
  colorway: ColorwayOption;
  quantity: number;
}

interface StoreState {
  activeIndex: number;
  selectedProduct: Product | null;
  bag: BagItem[];
  isBagOpen: boolean;
  isMenuOpen: boolean;
  isCheckoutOpen: boolean;
  isSoundEnabled: boolean;
  viewMode: ViewMode;
  activeCollection: string;
  bagPulseKey: number;
  cursorMode: CursorMode;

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
  toggleBag: (open?: boolean) => void;
  toggleMenu: (open?: boolean) => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  toggleSound: () => void;
  setViewMode: (mode: ViewMode) => void;
  setActiveCollection: (collection: string) => void;
  setCursorMode: (mode: CursorMode) => void;
}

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

export const useStore = create<StoreState>((set, get) => ({
  activeIndex: 0,
  selectedProduct: null,
  bag: [],
  isBagOpen: false,
  isMenuOpen: false,
  isCheckoutOpen: false,
  isSoundEnabled: false,
  viewMode: 'carousel',
  activeCollection: 'ALL',
  bagPulseKey: 0,
  cursorMode: 'default',

  setActiveIndex: (index) => {
    const next = normalizeIndex(index);
    if (next !== get().activeIndex && get().isSoundEnabled) {
      playTick();
    }
    set({ activeIndex: next });
  },

  nextItem: () => {
    if (get().isSoundEnabled) playTick();
    set((state) => ({ activeIndex: normalizeIndex(state.activeIndex + 1) }));
  },

  prevItem: () => {
    if (get().isSoundEnabled) playTick();
    set((state) => ({ activeIndex: normalizeIndex(state.activeIndex - 1) }));
  },

  openQuickView: (product) => set({ selectedProduct: product, cursorMode: 'default' }),

  closeQuickView: () => set({ selectedProduct: null }),

  addToBag: (product, size, colorway) => {
    if (get().isSoundEnabled) playPop();
    set((state) => {
      const chosenColorway = colorway ?? product.colorways[0];
      const existing = state.bag.find((item) =>
        matchesBagItem(item, product.id, size, chosenColorway.name)
      );
      const nextBag = existing
        ? state.bag.map((item) =>
            matchesBagItem(item, product.id, size, chosenColorway.name)
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [...state.bag, { product, size, colorway: chosenColorway, quantity: 1 }];

      return {
        bag: nextBag,
        bagPulseKey: state.bagPulseKey + 1,
      };
    });
  },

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

  toggleBag: (open) =>
    set((state) => {
      const nextOpen = typeof open === 'boolean' ? open : !state.isBagOpen;
      return {
        isBagOpen: nextOpen,
        isMenuOpen: nextOpen ? false : state.isMenuOpen,
        cursorMode: nextOpen ? 'default' : state.cursorMode,
      };
    }),

  toggleMenu: (open) =>
    set((state) => {
      const nextOpen = typeof open === 'boolean' ? open : !state.isMenuOpen;
      return {
        isMenuOpen: nextOpen,
        isBagOpen: nextOpen ? false : state.isBagOpen,
        cursorMode: nextOpen ? 'default' : state.cursorMode,
      };
    }),

  openCheckout: () =>
    set({
      isBagOpen: false,
      isMenuOpen: false,
      isCheckoutOpen: true,
      cursorMode: 'default',
    }),

  closeCheckout: () => set({ isCheckoutOpen: false }),

  toggleSound: () => {
    const next = !get().isSoundEnabled;
    if (next) {
      unlockAudio();
      playTick();
    }
    set({ isSoundEnabled: next });
  },

  setViewMode: (mode) => set({ viewMode: mode, cursorMode: 'default' }),

  setActiveCollection: (collection) => set({ activeCollection: collection }),

  setCursorMode: (mode) => set({ cursorMode: mode }),
}));
