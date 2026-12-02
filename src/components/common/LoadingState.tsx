import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { productGridClass } from '@/components/product/ProductGrid';
import { cn } from '@/lib/utils';

/** Announces loading once to screen readers; the skeleton shapes themselves are aria-hidden. */
export function LoadingRegion({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Same frame as ProductCard: square image, category + rating, two title lines, price, button. */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-sm border border-border bg-card">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-14" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-2 h-3 w-5/6" />
        <div className="mt-2 border-t border-border-subtle pt-3">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="mt-3 h-8 w-full" />
        </div>
      </div>
    </div>
  );
}

export interface LoadingStateProps {
  count?: number;
  /** Match the ProductGrid it stands in for. */
  columns?: 3 | 4;
}

/** Product grid placeholder. */
export default function LoadingState({ count = 6, columns = 3 }: LoadingStateProps) {
  return (
    <LoadingRegion label="Loading products" className={productGridClass(columns)}>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </LoadingRegion>
  );
}

/** Cart / checkout line: thumbnail, name, variant, price. */
export function CartLineSkeleton({ thumbClassName = 'h-[74px] w-[74px]' }: { thumbClassName?: string }) {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className={cn('shrink-0', thumbClassName)} />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}

export function CartLinesSkeleton({
  count,
  thumbClassName,
  className,
}: {
  count: number;
  thumbClassName?: string;
  className?: string;
}) {
  return (
    <LoadingRegion label="Loading your bag" className={cn('flex flex-col gap-4', className)}>
      {Array.from({ length: Math.max(count, 1) }, (_, i) => (
        <CartLineSkeleton key={i} thumbClassName={thumbClassName} />
      ))}
    </LoadingRegion>
  );
}

/** Inline placeholder for a price or total that is still being calculated. */
export function AmountSkeleton({ className }: { className?: string }) {
  return (
    <>
      <span className="sr-only">Calculating…</span>
      <Skeleton className={cn('inline-block h-4 w-16 align-middle', className)} />
    </>
  );
}

/** Stack of selectable option rows (delivery methods). */
export function OptionRowsSkeleton({ count = 2, label }: { count?: number; label: string }) {
  return (
    <LoadingRegion label={label} className="flex flex-col gap-2">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-md border-[1.5px] border-border bg-white p-4"
        >
          <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-4 w-14" />
        </div>
      ))}
    </LoadingRegion>
  );
}

/** Product page: breadcrumb, gallery with thumbnails, then title, rating, price, options, buttons. */
export function ProductDetailsSkeleton() {
  return (
    <LoadingRegion label="Loading product" className="container pt-7 pb-16">
      <Skeleton className="mb-6 h-3 w-56" />
      <div className="grid grid-cols-2 gap-12 max-lglayout:grid-cols-1 max-lglayout:gap-8">
        <div className="flex flex-col gap-3">
          <Skeleton className="aspect-square w-full" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="aspect-square w-full" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-40" />
          <div className="flex flex-col gap-2 pt-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
          <div className="flex gap-2 pt-2">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-9 w-24" />
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-12 flex-1" />
            <Skeleton className="h-12 flex-1" />
          </div>
        </div>
      </div>
    </LoadingRegion>
  );
}

/** Listing page (shop / collection): breadcrumb, heading, intro, filter column, product grid. */
export function ListingPageSkeleton({ withFilters = true }: { withFilters?: boolean }) {
  return (
    <LoadingRegion label="Loading page" className="container pt-7 pb-16">
      <Skeleton className="mb-6 h-3 w-40" />
      <Skeleton className="h-9 w-72 max-w-full" />
      <Skeleton className="mt-3 h-4 w-[28rem] max-w-full" />
      <div
        className={cn(
          'mt-8 grid gap-8',
          withFilters && 'grid-cols-[240px_minmax(0,1fr)] max-filter:grid-cols-1'
        )}
      >
        {withFilters && (
          <div className="flex flex-col gap-3 max-filter:hidden">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-4 w-4/5" />
            ))}
          </div>
        )}
        <div className={productGridClass(3)}>
          {Array.from({ length: 6 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}
