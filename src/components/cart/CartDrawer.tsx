import { useNavigate } from '@tanstack/react-router';
import { X, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import { useFreeShippingThreshold } from '@/hooks/useFreeShipping';
import CartItem from '@/components/cart/CartItem';
import { AmountSkeleton, CartLinesSkeleton } from '@/components/common/LoadingState';
import Button from '@/components/common/Button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();
  const freeShippingThreshold = useFreeShippingThreshold();
  const {
    isCartOpen,
    openCart,
    closeCart,
    cartLines,
    items,
    cartCount,
    totals,
    totalsNpr,
    issues,
    updateQuantity,
    removeItem,
  } = useCart();

  const handleGoToCart = () => {
    closeCart();
    void navigate({ to: '/cart' });
  };

  const handleGoToCheckout = () => {
    closeCart();
    void navigate({ to: '/checkout' });
  };

  const handleExplore = () => {
    closeCart();
    void navigate({ to: '/shop' });
  };

  return (
    <Sheet
      open={isCartOpen}
      onOpenChange={(open) => (open ? openCart() : closeCart())}
      swipeDirection="right"
    >
      <SheetContent side="right" className="p-0 overflow-hidden" aria-label="Shopping Bag">
        {/* Header */}
        <SheetHeader className="py-4 px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={19} className="text-primary" />
            <SheetTitle>
              Shopping Bag{' '}
              <span className="text-[0.9375rem] text-muted-subtle font-normal">
                ({cartCount})
              </span>
            </SheetTitle>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={20} />
          </button>
        </SheetHeader>

        {/* Item List or Empty State */}
        {cartLines.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-[60px] h-[60px] rounded-full bg-background-subtle flex items-center justify-center mb-3.5 text-muted-subtle">
              <ShoppingBag size={26} strokeWidth={1.2} />
            </div>
            <h3 className="font-display text-[1.35rem] mb-1.5 text-foreground">
              Your Bag is Empty
            </h3>
            <p className="text-[0.84375rem] text-muted-foreground mb-5">
              Explore our catalog of handcrafted Himalayan singing bowls, chakra sets, and gongs.
            </p>
            <Button variant="outline" onClick={handleExplore}>
              Explore Offerings
            </Button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto py-4 px-6 flex flex-col gap-4">
            {items.length === 0 && <CartLinesSkeleton count={cartLines.length} />}
            {items.map((item) => (
              <CartItem
                key={item.lineId}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
                onNavigate={closeCart}
                issue={issues.find((issue) => issue.lineId === item.lineId)}
              />
            ))}
          </div>
        )}

        {/* Footer */}
        {cartLines.length > 0 && (
          <SheetFooter>
            <div className="flex items-center justify-between mb-1.5 text-[0.875rem] text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-sans font-bold text-foreground tabular-nums text-[1.0625rem]">
                {totals ? (
                  formatPrice(totals.subtotal, { npr: totalsNpr?.subtotal })
                ) : (
                  <AmountSkeleton className="h-5 w-20" />
                )}
              </span>
            </div>

            <p className="text-[0.75rem] text-muted-subtle mb-3.5">
              Worldwide courier &amp; gift options calculated at checkout. Free shipping over{' '}
              {freeShippingThreshold}.
            </p>

            <div className="flex flex-col gap-2">
              <Button variant="primary" fullWidth onClick={handleGoToCheckout}>
                Proceed to Checkout <ArrowRight size={14} />
              </Button>

              <Button variant="secondary" fullWidth onClick={handleGoToCart}>
                View Complete Cart
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
