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

export interface PriceProps {
  /** Already in the visitor's currency (the API sends only that one). */
  price: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function Price({ price, size = 'md', className = '' }: PriceProps) {
  const { formatPrice } = useCurrency();

  return (
    <div className={cn('flex items-baseline gap-1.5', className)}>
      <span className={currentPriceVariants({ size })}>{formatPrice(price)}</span>
    </div>
  );
}
