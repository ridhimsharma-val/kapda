import { create } from 'zustand';
import { CATALOG, Product } from '../data/catalog';

export type CursorMode = 'default' | 'drag' | 'view';
export type ViewMode = 'carousel' | 'grid';

export interface BagItem {
  product: Product;
  size: string;
  quantity: number;
}

interface StoreState {
  activeIndex: number;
  selectedProduct: Product | null;
  bag: BagItem[];
  isBagOpen: boolean;
  isMenuOpen: boolean;
  viewMode: ViewMode;
  activeCollection: string;
  bagPulseKey: number;
  cursorMode: CursorMode;

  setActiveIndex: (index: number) => void;
  nextItem: () => void;
  prevItem: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToBag: (product: Product, size: string) => void;
  removeFromBag: (productId: string, size?: string) => void;
  updateQuantity: (productId: string, size: string, delta: number) => void;
  clearBag: () => void;
  toggleBag: (open?: boolean) => void;
  toggleMenu: (open?: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  setActiveCollection: (collection: string) => void;
  setCursorMode: (mode: CursorMode) => void;
}

const TOTAL_ITEMS = CATALOG.length;

function normalizeIndex(index: number): number {
  return ((index % TOTAL_ITEMS) + TOTAL_ITEMS) % TOTAL_ITEMS;
}

export const useStore = create<StoreState>((set) => ({
  activeIndex: 0,
  selectedProduct: null,
  bag: [],
  isBagOpen: false,
  isMenuOpen: false,
  viewMode: 'carousel',
  activeCollection: 'ALL',
  bagPulseKey: 0,
  cursorMode: 'default',

  setActiveIndex: (index) => set({ activeIndex: normalizeIndex(index) }),

  nextItem: () =>
    set((state) => ({ activeIndex: normalizeIndex(state.activeIndex + 1) })),

  prevItem: () =>
    set((state) => ({ activeIndex: normalizeIndex(state.activeIndex - 1) })),

  openQuickView: (product) => set({ selectedProduct: product, cursorMode: 'default' }),

  closeQuickView: () => set({ selectedProduct: null }),

  addToBag: (product, size) =>
    set((state) => {
      const existing = state.bag.find(
        (item) => item.product.id === product.id && item.size === size
      );
      const nextBag = existing
        ? state.bag.map((item) =>
            item.product.id === product.id && item.size === size
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [...state.bag, { product, size, quantity: 1 }];

      return {
        bag: nextBag,
        bagPulseKey: state.bagPulseKey + 1,
      };
    }),

  removeFromBag: (productId, size) =>
    set((state) => ({
      bag: state.bag.filter((item) =>
        size !== undefined
          ? !(item.product.id === productId && item.size === size)
          : item.product.id !== productId
      ),
    })),

  updateQuantity: (productId, size, delta) =>
    set((state) => ({
      bag: state.bag
        .map((item) =>
          item.product.id === productId && item.size === size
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

  setViewMode: (mode) => set({ viewMode: mode, cursorMode: 'default' }),

  setActiveCollection: (collection) => set({ activeCollection: collection }),

  setCursorMode: (mode) => set({ cursorMode: mode }),
}));
