import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { mockProducts } from '@/data/mockProducts';
import { orderService } from '@/services/orderService';
import { useCartStore, type CartVariantInput } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type { CartLine, EnrichedCartItem, OrderTotals } from '@/types/store';

export interface CartFacadeValue {
  cartLines: CartLine[];
  items: EnrichedCartItem[];
  cartCount: number;
  subtotal: number;
  pricingSummary: OrderTotals;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: string, variant?: CartVariantInput, quantity?: number) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
}

export function useCart(): CartFacadeValue {
  const { cartLines, addItem, updateQuantity, removeItem, clearCart } = useCartStore(
    useShallow((s) => ({
      cartLines: s.cartLines,
      addItem: s.addItem,
      updateQuantity: s.updateQuantity,
      removeItem: s.removeItem,
      clearCart: s.clearCart,
    }))
  );

  const { isCartOpen, openCart, closeCart } = useUiStore(
    useShallow((s) => ({
      isCartOpen: s.cartDrawerOpen,
      openCart: s.openCartDrawer,
      closeCart: s.closeCartDrawer,
    }))
  );

  const items = useMemo<EnrichedCartItem[]>(() => {
    return cartLines.reduce<EnrichedCartItem[]>((acc, line) => {
      const product = mockProducts.find((p) => p.id === line.productId);
      if (!product) return acc;

      const linePrice = product.price;
      const lineTotal = linePrice * line.quantity;

      acc.push({
        ...line,
        product,
        price: linePrice,
        lineTotal,
      });
      return acc;
    }, []);
  }, [cartLines]);

  const cartCount = useMemo(
    () => cartLines.reduce((acc, line) => acc + line.quantity, 0),
    [cartLines]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.lineTotal, 0),
    [items]
  );

  const pricingSummary = useMemo(
    () => orderService.calculateTotals(subtotal, 'standard'),
    [subtotal]
  );

  return {
    cartLines,
    items,
    cartCount,
    subtotal,
    pricingSummary,
    isCartOpen,
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}
