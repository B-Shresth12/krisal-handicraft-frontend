import { Link } from '@tanstack/react-router';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';
import { findSize } from '@/utils/variants';
import type { CartIssue, EnrichedCartItem } from '@/types/store';

export interface CartItemProps {
  item: EnrichedCartItem;
  onUpdateQuantity: (lineId: string, quantity: number) => void;
  onRemove: (lineId: string) => void;
  onNavigate?: () => void;
  /** Stock/option problem reported by the cart quote for this line. */
  issue?: CartIssue;
}

export default function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  onNavigate,
  issue,
}: CartItemProps) {
  const { formatPrice } = useCurrency();

  if (!item || !item.product) return null;

  const { product, color, size, quantity, lineId, price } = item;
  const stockCount = (findSize(product, size) ?? product).stockCount;
  const atStockLimit = stockCount !== undefined && quantity >= stockCount;

  return (
    <div className="grid grid-cols-[74px_1fr_auto] gap-4 pb-4 border-b border-border-subtle items-center">
      {/* Product Image Thumbnail */}
      <div className="w-[74px] h-[74px] rounded-xs overflow-hidden bg-background-subtle border border-border-subtle">
        <Link to="/products/$id" params={{ id: product.id }} onClick={onNavigate}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover block"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </Link>
      </div>

      {/* Details */}
      <div className="flex flex-col gap-0.5">
        <Link to="/products/$id" params={{ id: product.id }} onClick={onNavigate}>
          <h4 className="font-sans text-[0.875rem] font-semibold text-foreground leading-[1.3] hover:text-accent-text transition-colors">
            {product.name}
          </h4>
        </Link>

        {(color || size) && (
          <div className="text-[0.75rem] text-muted-subtle">
            {color && <span>{color}</span>}
            {color && size && <span> · </span>}
            {size && <span>{size}</span>}
          </div>
        )}

        <div className="text-[0.875rem] font-bold text-foreground tabular-nums mt-0.5">
          {formatPrice(price * quantity)}
          {quantity > 1 && (
            <span className="text-[0.6875rem] text-muted-subtle ml-1.5 font-normal">
              ({formatPrice(price)} each)
            </span>
          )}
        </div>

        {atStockLimit && !issue && (
          <p className="text-[0.75rem] text-muted-subtle mt-0.5">Only {stockCount} in stock.</p>
        )}

        {issue && (
          <p className="text-[0.75rem] text-error font-medium mt-0.5" role="alert">
            {issue.message}
          </p>
        )}

        {/* Stepper & Remove */}
        <div className="flex items-center gap-2.5 mt-1.5">
          <div className="inline-flex items-center bg-white border border-border rounded-sm h-8">
            <button
              type="button"
              className="w-7 h-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => onUpdateQuantity(lineId, quantity - 1)}
              aria-label="Decrease quantity"
            >
              <Minus size={13} />
            </button>
            <span className="w-7 text-center font-semibold text-[0.75rem] tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              className="w-7 h-full flex items-center justify-center text-muted-foreground hover:not-disabled:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              onClick={() => onUpdateQuantity(lineId, quantity + 1)}
              disabled={atStockLimit}
              aria-label="Increase quantity"
            >
              <Plus size={13} />
            </button>
          </div>

          <button
            type="button"
            className="flex items-center gap-1 text-muted-subtle text-[0.75rem] p-1 transition-colors duration-150 hover:text-error"
            onClick={() => onRemove(lineId)}
            aria-label={`Remove ${product.name} from bag`}
          >
            <Trash2 size={13} />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  );
}
