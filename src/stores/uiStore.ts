import { create } from 'zustand';

export interface UiStoreState {
  cartDrawerOpen: boolean;
  mobileMenuOpen: boolean;
  mobileFilterOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  setMobileFilterOpen: (open: boolean) => void;
}

export const useUiStore = create<UiStoreState>((set) => ({
  cartDrawerOpen: false,
  mobileMenuOpen: false,
  mobileFilterOpen: false,
  openCartDrawer: () => set({ cartDrawerOpen: true }),
  closeCartDrawer: () => set({ cartDrawerOpen: false }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setMobileFilterOpen: (open) => set({ mobileFilterOpen: open }),
}));
