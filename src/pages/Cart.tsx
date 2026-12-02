import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingBag, ArrowLeft, Trash2 } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useFreeShippingThreshold } from '@/hooks/useFreeShipping';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import CartItem from '@/components/cart/CartItem';
import CartSummary from '@/components/cart/CartSummary';
import EmptyState from '@/components/common/EmptyState';
import { CartLinesSkeleton } from '@/components/common/LoadingState';

export default function Cart() {
  const navigate = useNavigate();
  const freeShippingThreshold = useFreeShippingThreshold();
  const { cartLines, items, issues, cartCount, pricingError, updateQuantity, removeItem, clearCart } =
    useCart();

  if (cartLines.length === 0) {
    return (
      <div className="container py-16 px-6 max-md:px-4">
        <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Bag is Empty"
          description="You haven't added any items to your bag yet. Explore our curated collections."
          actionLabel="Explore Catalog"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container pt-7 pb-[70px]">
      <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <span className="uppercase-tracking text-accent-text">Your Selection</span>
          <h1 className="font-display text-[clamp(1.85rem,3.5vw,2.5rem)] mt-1">
            Shopping Bag ({cartCount})
          </h1>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 text-[0.8125rem] text-muted-subtle hover:text-foreground transition-colors duration-150"
        >
          <Trash2 size={14} /> Clear entire bag
        </button>
      </div>

      <div className="grid grid-cols-[1.5fr_1fr] gap-9 items-start max-filter:grid-cols-1 max-filter:gap-8">
        {/* Cart Items Column */}
        <div className="bg-white border border-border rounded-sm p-6 max-xs:p-4">
          {pricingError ? (
            <p className="text-[0.875rem] text-error" role="alert">
              {pricingError.message}
            </p>
          ) : items.length === 0 ? (
            <CartLinesSkeleton count={cartLines.length} />
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <CartItem
                  key={item.lineId}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                  issue={issues.find((issue) => issue.lineId === item.lineId)}
                />
              ))}
            </div>
          )}

          <div className="flex items-center justify-between flex-wrap mt-6 pt-4 border-t border-border-subtle gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground hover:text-foreground transition-colors duration-150"
            >
              <ArrowLeft size={14} /> Continue Shopping
            </Link>

            <span className="text-[0.75rem] text-muted-subtle">
              Handcrafted in Kathmandu · Free worldwide delivery over{' '}
              {freeShippingThreshold}
            </span>
          </div>
        </div>

        {/* Order Summary Column */}
        <div>
          <CartSummary
            onProceedToCheckout={() => void navigate({ to: '/checkout' })}
          />
        </div>
      </div>
    </div>
  );
}
