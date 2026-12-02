import { useShallow } from 'zustand/react/shallow';
import { useWishlistStore } from '@/stores/wishlistStore';

export interface WishlistFacadeValue {
  wishlistIds: string[];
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

  return {
    wishlistIds,
    wishlistCount: wishlistIds.length,
    toggleWishlist,
    isInWishlist,
    clearWishlist,
  };
}
