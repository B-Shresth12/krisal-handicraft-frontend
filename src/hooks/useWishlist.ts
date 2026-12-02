import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { mockProducts } from '@/data/mockProducts';
import { useWishlistStore } from '@/stores/wishlistStore';
import type { Product } from '@/types/store';

export interface WishlistFacadeValue {
  wishlistIds: string[];
  wishlistProducts: Product[];
  wishlistCount: number;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

export function useWishlist(): WishlistFacadeValue {
  const { wishlistIds, toggleWishlist, isInWishlist, clearWishlist } = useWishlistStore(
    useShallow((s) => ({
      wishlistIds: s.wishlistIds,
      toggleWishlist: s.toggle,
      isInWishlist: s.isInWishlist,
      clearWishlist: s.clear,
    }))
  );

  const wishlistProducts = useMemo<Product[]>(() => {
    return wishlistIds
      .map((id) => mockProducts.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [wishlistIds]);

  return {
    wishlistIds,
    wishlistProducts,
    wishlistCount: wishlistIds.length,
    toggleWishlist,
    isInWishlist,
    clearWishlist,
  };
}
