"use client";
import { create } from "zustand";
import { CartItem, FilterState, Product, SortOption } from "@/types";

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, size: string, color: string) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
  itemCount: () => number;
}

interface WishlistStore {
  ids: Set<string>;
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
}

interface ShopStore {
  sort: SortOption;
  filters: FilterState;
  setSort: (sort: SortOption) => void;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  resetFilters: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const defaultFilters: FilterState = {
  categories: [],
  brands: [],
  sizes: [],
  colors: [],
  priceRange: [0, 10000],
  rating: null,
  delivery: null,
};

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isOpen: false,
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),
  addItem: (product, size, color) => {
    const items = get().items;
    const existing = items.find(
      (i) => i.product.id === product.id && i.size === size && i.color === color
    );
    if (existing) {
      set({
        items: items.map((i) =>
          i.product.id === product.id && i.size === size && i.color === color
            ? { ...i, quantity: i.quantity + 1 }
            : i
        ),
        isOpen: true,
      });
    } else {
      set({ items: [...items, { product, size, color, quantity: 1 }], isOpen: true });
    }
  },
  removeItem: (productId, size, color) =>
    set((s) => ({
      items: s.items.filter(
        (i) => !(i.product.id === productId && i.size === size && i.color === color)
      ),
    })),
  updateQuantity: (productId, size, color, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId, size, color);
      return;
    }
    set((s) => ({
      items: s.items.map((i) =>
        i.product.id === productId && i.size === size && i.color === color
          ? { ...i, quantity }
          : i
      ),
    }));
  },
  clearCart: () => set({ items: [] }),
  total: () => get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  ids: new Set(),
  toggle: (id) => {
    const ids = new Set(get().ids);
    if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    set({ ids });
  },
  has: (id) => get().ids.has(id),
}));

export const useShopStore = create<ShopStore>((set) => ({
  sort: "relevance",
  filters: defaultFilters,
  setSort: (sort) => set({ sort }),
  setFilter: (key, value) =>
    set((s) => ({ filters: { ...s.filters, [key]: value } })),
  resetFilters: () => set({ filters: defaultFilters }),
  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),
}));
