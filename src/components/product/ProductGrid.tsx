import ProductCard from '@/components/product/ProductCard';
import EmptyState from '@/components/common/EmptyState';
import type { Product } from '@/types/store';

export interface ProductGridProps {
  products?: Product[];
  columns?: 3 | 4;
  emptyTitle?: string;
  emptyDescription?: string;
  onResetFilters?: () => void;
}

/** Grid classes shared with the product skeleton grid so loading and loaded layouts match. */
export function productGridClass(columns: 3 | 4 = 3): string {
  return columns === 4
    ? 'grid grid-cols-4 max-widegrid:grid-cols-3 max-tablet:grid-cols-2 max-fold:grid-cols-1 gap-6'
    : 'grid grid-cols-3 max-nav:grid-cols-2 max-smgrid:grid-cols-1 gap-6 max-nav:gap-4';
}

export default function ProductGrid({
  products = [],
  columns = 3,
  emptyTitle = 'No Products Match Your Selection',
  emptyDescription = 'Try adjusting your filters, searching for a different keyword, or resetting your choices.',
  onResetFilters,
}: ProductGridProps) {
  if (!products || products.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onResetFilters ? 'Clear Filters' : 'Explore All Products'}
        actionTo="/shop"
        onAction={onResetFilters}
      />
    );
  }

  return (
    <div className={productGridClass(columns)}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
