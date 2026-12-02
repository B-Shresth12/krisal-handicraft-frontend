import { create } from 'zustand';

export interface UiStoreState {
  cartDrawerOpen: boolean;
  mobileMenuOpen: boolean;
  mobileFilterOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;
  setCartDrawerOpen: (open: boolean) => void;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  openMobileFilter: () => void;
  closeMobileFilter: () => void;
  toggleMobileFilter: () => void;
  setMobileFilterOpen: (open: boolean) => void;
}

export const useUiStore = create<UiStoreState>((set) => ({
  cartDrawerOpen: false,
  mobileMenuOpen: false,
  mobileFilterOpen: false,
  openCartDrawer: () => set({ cartDrawerOpen: true }),
  closeCartDrawer: () => set({ cartDrawerOpen: false }),
  toggleCartDrawer: () => set((s) => ({ cartDrawerOpen: !s.cartDrawerOpen })),
  setCartDrawerOpen: (open) => set({ cartDrawerOpen: open }),
  openMobileMenu: () => set({ mobileMenuOpen: true }),
  closeMobileMenu: () => set({ mobileMenuOpen: false }),
  toggleMobileMenu: () => set((s) => ({ mobileMenuOpen: !s.mobileMenuOpen })),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  openMobileFilter: () => set({ mobileFilterOpen: true }),
  closeMobileFilter: () => set({ mobileFilterOpen: false }),
  toggleMobileFilter: () => set((s) => ({ mobileFilterOpen: !s.mobileFilterOpen })),
  setMobileFilterOpen: (open) => set({ mobileFilterOpen: open }),
}));
