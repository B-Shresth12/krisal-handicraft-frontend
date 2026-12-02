import { cva } from 'class-variance-authority';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/lib/utils';

const currentPriceVariants = cva('font-sans font-bold text-foreground tabular-nums whitespace-nowrap', {
  variants: {
    size: {
      sm: 'text-[0.875rem]',
      md: 'text-[0.96875rem]',
      lg: 'text-[1.625rem]',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

const originalPriceVariants = cva('line-through text-muted-subtle tabular-nums whitespace-nowrap', {
  variants: {
    size: {
      sm: 'text-[0.75rem]',
      md: 'text-[0.8125rem]',
      lg: 'text-[1rem]',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export interface PriceProps {
  price: number;
  originalPrice?: number | null;
  /** Server NPR amounts (include admin overrides); used when the display currency is NPR. */
  priceNpr?: number;
  originalPriceNpr?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function Price({
  price,
  originalPrice = null,
  priceNpr,
  originalPriceNpr,
  size = 'md',
  className = '',
}: PriceProps) {
  const { formatPrice } = useCurrency();

  const currentPriceFormatted = formatPrice(price, { npr: priceNpr });
  const originalPriceFormatted = originalPrice
    ? formatPrice(originalPrice, { npr: originalPriceNpr })
    : null;
  const hasDiscount = Boolean(originalPrice && originalPrice > price);

  return (
    <div className={cn('flex items-baseline gap-1.5', className)}>
      <span className={currentPriceVariants({ size })}>{currentPriceFormatted}</span>
      {hasDiscount && (
        <span className={originalPriceVariants({ size })}>{originalPriceFormatted}</span>
      )}
    </div>
  );
}
