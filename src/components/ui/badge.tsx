import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 font-semibold transition-colors',
  {
    variants: {
      variant: {
        count:
          'bg-accent text-accent-foreground text-[0.6875rem] font-bold min-w-[18px] h-[18px] leading-[18px] text-center justify-center px-1 rounded-full tabular-nums',
        chip: 'px-2.5 py-1 bg-card border border-border rounded-sm text-[0.75rem] font-normal text-foreground',
        stockIn:
          'text-[0.75rem] uppercase tracking-[0.08em] text-success font-semibold',
        stockLow:
          'text-[0.75rem] uppercase tracking-[0.08em] text-warning font-semibold',
        stockOut:
          'text-[0.75rem] uppercase tracking-[0.08em] text-error font-semibold',
        accent:
          'text-[0.75rem] uppercase tracking-[0.1em] font-bold text-accent-text',
      },
    },
    defaultVariants: {
      variant: 'chip',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
