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

/* Home page section skeletons: each mirrors the spacing and layout of its section in pages/Home. */

/** Section intro: kicker + h2, centered (Explore, Reviews) or left with a "View all" link (product rows). */
function SectionHeadingSkeleton({ centered = false }: { centered?: boolean }) {
  if (centered) {
    return (
      <div className="mb-7 flex flex-col items-center gap-2">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-72 max-w-full" />
      </div>
    );
  }
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3.5">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-8 w-80 max-w-full" />
      </div>
      <Skeleton className="h-4 w-32" />
    </div>
  );
}

/** Hero banner: kicker, two-line title, subtitle, two CTA buttons. */
export function HeroSkeleton() {
  return (
    <div className="min-h-[540px] flex items-center justify-center border-b border-border bg-secondary">
      <div className="flex w-full max-w-[680px] flex-col items-center gap-3 px-4 py-11">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="mt-1 h-12 w-full" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="mt-1 h-4 w-[30rem] max-w-full" />
        <Skeleton className="h-4 w-[22rem] max-w-full" />
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-12 w-44" />
        </div>
      </div>
    </div>
  );
}

/** Trust strip: four icon + title + line items. */
export function TrustStripSkeleton() {
  return (
    <div className="border-b border-border bg-background-subtle py-6">
      <div className="container grid grid-cols-4 max-tablet:grid-cols-2 max-xs:grid-cols-1 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 max-xs:flex-col">
            <Skeleton className="h-6 w-6 shrink-0" />
            <div className="flex w-full flex-col gap-1.5 max-xs:items-center">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-40 max-w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** "Explore By Tradition" collection tiles: 4:3 image with name + count beneath. */
export function CollectionTilesSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="mt-6 grid grid-cols-3 max-lglayout:grid-cols-2 max-cards:grid-cols-1 gap-4" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-sm border border-border bg-card">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="flex flex-col items-center gap-1.5 p-3.5">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Dark seasonal promo banner: kicker, heading, paragraph, one button. */
export function PromoBannerSkeleton() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg bg-gradient-to-br from-[#111111] to-[#241F1A] p-[clamp(28px,5vw,48px)]">
      <Skeleton className="h-3 w-56 bg-white/15!" />
      <Skeleton className="h-9 w-[28rem] max-w-full bg-white/15!" />
      <Skeleton className="h-4 w-[36rem] max-w-full bg-white/10!" />
      <Skeleton className="h-4 w-[24rem] max-w-full bg-white/10!" />
      <Skeleton className="mt-3 h-12 w-52 bg-white/15!" />
    </div>
  );
}

/** Review cards: stars + date, three comment lines, divider, author + product. */
export function ReviewCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-3 max-lglayout:grid-cols-2 max-cards:grid-cols-1 gap-5" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-md border border-border bg-card p-5">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-3/5" />
          <div className="flex flex-col gap-1.5 border-t border-border-subtle pt-2.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-40" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Newsletter: kicker, heading, two text lines, email field + button. */
function NewsletterSkeleton() {
  return (
    <div className="border-t border-border bg-background-subtle py-[50px]">
      <div className="container flex max-w-[580px] flex-col items-center gap-2">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-3/4" />
        <div className="mt-2 flex w-full max-w-[440px] gap-1">
          <Skeleton className="h-11 flex-1" />
          <Skeleton className="h-11 w-28" />
        </div>
      </div>
    </div>
  );
}

function ProductRowSkeleton() {
  return (
    <div className="container pt-9 pb-12">
      <SectionHeadingSkeleton />
      <div className={productGridClass(4)}>
        {Array.from({ length: 4 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/** Home: every section in page order, so content drops into place without layout shift. */
export function HomePageSkeleton() {
  return (
    <LoadingRegion label="Loading page">
      <HeroSkeleton />
      <TrustStripSkeleton />
      <div className="container pt-12 pb-9">
        <SectionHeadingSkeleton centered />
        <CollectionTilesSkeleton />
      </div>
      <ProductRowSkeleton />
      <div className="container pt-6 pb-12">
        <PromoBannerSkeleton />
      </div>
      <ProductRowSkeleton />
      <div className="border-t border-border-subtle bg-background-subtle pt-9 pb-14">
        <div className="container">
          <SectionHeadingSkeleton centered />
          <ReviewCardsSkeleton />
        </div>
      </div>
      <NewsletterSkeleton />
    </LoadingRegion>
  );
}

/** Generic content page (cart, checkout, info pages): breadcrumb, heading, text block. */
export function PageSkeleton() {
  return (
    <LoadingRegion label="Loading page" className="container pt-7 pb-16">
      <Skeleton className="mb-6 h-3 w-40" />
      <Skeleton className="h-9 w-72 max-w-full" />
      <div className="mt-8 flex max-w-3xl flex-col gap-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </LoadingRegion>
  );
}

/** Picks the skeleton matching the page at `pathname` (used before the route's own pending UI can render). */
export function RouteSkeleton({ pathname }: { pathname: string }) {
  if (pathname === '/') return <HomePageSkeleton />;
  if (pathname.startsWith('/products/')) return <ProductDetailsSkeleton />;
  if (pathname === '/shop' || pathname.startsWith('/collections/')) return <ListingPageSkeleton />;
  return <PageSkeleton />;
}
