import * as React from 'react';
import { Link } from '@tanstack/react-router';
import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { useToast } from '@/hooks/useToast';
import Price from '@/components/common/Price';
import Rating from '@/components/common/Rating';
import Button from '@/components/common/Button';
import WishlistButton from '@/components/common/WishlistButton';
import type { Product } from '@/types/store';
import { defaultSize } from '@/utils/variants';

export interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // Actions only: useCart() would re-render every card in a grid on each cart change.
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUiStore((s) => s.openCartDrawer);
  const { showToast } = useToast();

  if (!product) return null;

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const size = defaultSize(product);
    if ((size ?? product).stockStatus === 'out_of_stock') {
      showToast('This item is currently out of stock.', 'error');
      return;
    }

    const defaultColor = product.colors?.[0]?.name || '';
    addItem(product.id, { color: defaultColor, size: size?.label ?? '' }, 1, (size ?? product).stockCount);
    showToast(`Added ${product.name} to your cart.`);
    openCart();
  };

  return (
    <article
      className="group bg-card border border-border rounded-sm overflow-hidden flex flex-col relative transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
      aria-label={product.name}
    >
      {/* Product Image Frame */}
      <div className="relative w-full aspect-square bg-background-subtle overflow-hidden">
        <Link
          to="/products/$id"
          params={{ id: product.id }}
          aria-label={`View ${product.name}`}
          className="block w-full h-full"
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-250 group-hover:scale-[1.03]"
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const sibling = e.currentTarget.nextElementSibling as HTMLElement | null;
                if (sibling) {
                  sibling.style.display = 'flex';
                }
              }}
            />
          ) : null}
          <div
            className="w-full h-full items-center justify-center bg-background-subtle text-muted-subtle"
            style={{ display: product.image ? 'none' : 'flex' }}
          >
            <span className="text-[0.8125rem] tracking-[0.08em] uppercase">
              Krisal Handicraft
            </span>
          </div>
        </Link>
        <WishlistButton product={product} className="absolute top-2.5 right-2.5" />
      </div>

      {/* Card Content */}
      <div className="p-4 flex flex-col flex-grow">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[0.6875rem] uppercase tracking-[0.08em] text-accent-text font-semibold">
            {product.category}
          </span>
          {product.reviewCount > 0 && (
            <Rating score={product.rating} reviewCount={product.reviewCount} size={12} />
          )}
        </div>

        <Link to="/products/$id" params={{ id: product.id }} title={product.name}>
          {/* Two lines max; min-h keeps prices aligned across cards. Full name shows on hover. */}
          <h3 className="font-sans text-[0.9375rem] font-semibold text-foreground mb-1.5 leading-[1.35] line-clamp-2 min-h-[2.7em] transition-colors duration-150 group-hover:text-foreground">
            {product.name}
          </h3>
        </Link>

        <p className="text-[0.8125rem] text-muted-foreground mb-3 line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="flex flex-col gap-2.5 mt-auto pt-2 border-t border-border-subtle">
          <div className="flex items-baseline gap-1.5">
            {/* Sizes at different prices: the card shows the lowest. */}
            {new Set(product.sizes?.map((size) => size.price)).size > 1 && (
              <span className="text-[0.75rem] text-muted-foreground">From</span>
            )}
            <Price
              price={product.price}
              className="flex-wrap"
            />
          </div>

          <Button
            type="button"
            variant="gold-outline"
            size="sm"
            fullWidth
            className="py-1.5 text-[0.75rem]"
            onClick={handleQuickAdd}
            disabled={product.stockStatus === 'out_of_stock'}
            aria-label={`Quick add ${product.name} to cart`}
          >
            <ShoppingBag size={14} />
            {product.stockStatus === 'out_of_stock' ? 'Sold Out' : 'Add to Cart'}
          </Button>
        </div>
      </div>
    </article>
  );
}
