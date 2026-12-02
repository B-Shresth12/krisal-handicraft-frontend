import { useEffect, useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useShallow } from 'zustand/react/shallow';
import { queryKeys } from '@/queries/queryKeys';
import { orderService } from '@/services/orderService';
import { useCartStore, type CartVariantInput } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type {
  AppliedCoupon,
  CartIssue,
  CartLine,
  CartQuoteRequest,
  EnrichedCartItem,
  OrderTotals,
  OrderTotalsNpr,
  ShippingMethodId,
} from '@/types/store';

export interface CartPricingOptions {
  deliveryMethod?: ShippingMethodId;
  country?: string;
}

export interface CartFacadeValue {
  cartLines: CartLine[];
  /** Server-priced lines. Quantities mirror the local cart so steppers react instantly. */
  items: EnrichedCartItem[];
  cartCount: number;
  /** Null while the cart is empty or the first quote is loading. */
  totals: OrderTotals | null;
  totalsNpr: OrderTotalsNpr | null;
  couponCode: string;
  coupon: AppliedCoupon | null;
  couponError: string | null;
  issues: CartIssue[];
  isPricing: boolean;
  pricingError: Error | null;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: string, variant?: CartVariantInput, quantity?: number) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
}

export function useCart(options: CartPricingOptions = {}): CartFacadeValue {
  const { cartLines, couponCode, setCouponCode, addItem, updateQuantity, removeItem, clearCart } =
    useCartStore(
      useShallow((s) => ({
        cartLines: s.cartLines,
        couponCode: s.couponCode,
        setCouponCode: s.setCouponCode,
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

  const request: CartQuoteRequest = {
    items: cartLines,
    couponCode: couponCode || undefined,
    deliveryMethod: options.deliveryMethod,
    country: options.country,
  };

  const quoteQuery = useQuery({
    queryKey: queryKeys.cart.quote(request),
    queryFn: () => orderService.quoteCart(request),
    enabled: cartLines.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 1000 * 30,
  });
  const quote = cartLines.length > 0 ? quoteQuery.data : undefined;

  // Products deleted or deactivated in the admin are dropped by the API; drop them locally too.
  useEffect(() => {
    if (!quoteQuery.data || quoteQuery.isPlaceholderData) return;
    const pricedIds = new Set(quoteQuery.data.items.map((item) => item.lineId));
    for (const issue of quoteQuery.data.issues) {
      if (issue.code === 'unavailable' && !pricedIds.has(issue.lineId)) removeItem(issue.lineId);
    }
  }, [quoteQuery.data, quoteQuery.isPlaceholderData, removeItem]);

  const items = useMemo<EnrichedCartItem[]>(() => {
    if (!quote) return [];
    const localQuantity = new Map(cartLines.map((line) => [line.lineId, line.quantity]));
    return quote.items
      .filter((item) => localQuantity.has(item.lineId))
      .map((item) => ({ ...item, quantity: localQuantity.get(item.lineId) ?? item.quantity }));
  }, [quote, cartLines]);

  const cartCount = useMemo(
    () => cartLines.reduce((acc, line) => acc + line.quantity, 0),
    [cartLines]
  );

  return {
    cartLines,
    items,
    cartCount,
    totals: quote?.totals ?? null,
    totalsNpr: quote?.totalsNpr ?? null,
    couponCode,
    coupon: quote?.coupon ?? null,
    couponError: quote?.couponError ?? null,
    issues: quote?.issues ?? [],
    isPricing: cartLines.length > 0 && quoteQuery.isFetching,
    pricingError: cartLines.length > 0 ? quoteQuery.error : null,
    isCartOpen,
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon: setCouponCode,
    removeCoupon: () => setCouponCode(''),
  };
}
