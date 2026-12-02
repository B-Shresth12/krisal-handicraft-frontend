import { useCallback, useEffect, useMemo, useRef } from 'react';
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { SlidersHorizontal, X } from 'lucide-react';
import { useCollectionQuery } from '@/queries/useCategoryQueries';
import { useProductsQuery } from '@/queries/useProductQueries';
import { useCurrency } from '@/hooks/useCurrency';
import { useUiStore } from '@/stores/uiStore';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ProductGrid from '@/components/product/ProductGrid';
import ProductFilters from '@/components/product/ProductFilters';
import ProductSort from '@/components/product/ProductSort';
import LoadingState from '@/components/common/LoadingState';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import type { ProductFiltersState, ProductSortOption } from '@/types/store';

export interface CollectionSearchParams {
  sort?: ProductSortOption;
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  inStockOnly?: boolean;
}

interface ActiveFilterChip {
  key: string;
  label: string;
  clear?: () => void;
}

const collectionRouteApi = getRouteApi('/collections/$slug');

export default function Collection() {
  const { slug } = collectionRouteApi.useParams();
  const search = collectionRouteApi.useSearch();
  const navigate = useNavigate({ from: '/collections/$slug' });
  const { formatPrice } = useCurrency();

  const listTopRef = useRef<HTMLDivElement>(null);
  const mobileFilterOpen = useUiStore((s) => s.mobileFilterOpen);
  const setMobileFilterOpen = useUiStore((s) => s.setMobileFilterOpen);

  const activeSort = search.sort || 'featured';
  const activeMinPrice = search.minPrice || '';
  const activeMaxPrice = search.maxPrice || '';
  const activeMinRating = search.minRating || '';
  const activeInStock = Boolean(search.inStockOnly);

  const filterParams = useMemo<ProductFiltersState>(
    () => ({
      collection: slug,
      sort: activeSort,
      minPrice: activeMinPrice,
      maxPrice: activeMaxPrice,
      minRating: activeMinRating,
      inStockOnly: activeInStock,
    }),
    [slug, activeSort, activeMinPrice, activeMaxPrice, activeMinRating, activeInStock]
  );

  const { data: colData, isLoading: loading } = useCollectionQuery(slug);
  const { data: prodData, isLoading: productsLoading } = useProductsQuery(filterParams);

  const collection = colData?.collection ?? null;
  const products = prodData?.products ?? [];

  const scrollToListTop = useCallback(() => {
    requestAnimationFrame(() => {
      listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const updateQuery = (
    newParams: Record<string, string | number | boolean | undefined | null>
  ) => {
    void navigate({
      search: (prev) => {
        const next: CollectionSearchParams = { ...prev };
        Object.entries(newParams).forEach(([key, val]) => {
          const typedKey = key as keyof CollectionSearchParams;
          if (val === undefined || val === null || val === '' || val === false) {
            delete next[typedKey];
          } else if (typedKey === 'inStockOnly') {
            next.inStockOnly = Boolean(val);
          } else if (typedKey === 'sort') {
            next.sort = String(val) as ProductSortOption;
          } else {
            next[typedKey] = String(val);
          }
        });
        return next;
      },
    });
    scrollToListTop();
  };

  const handleFilterChange = (changes: ProductFiltersState) => {
    updateQuery(changes as Record<string, string | number | boolean | undefined | null>);
  };

  const handleSortChange = (newSort: string) => {
    updateQuery({ sort: newSort });
  };

  const handleResetFilters = () => {
    void navigate({ search: {} });
    scrollToListTop();
  };

  const removeChip = (key: string) => {
    updateQuery({ [key]: '' });
  };

  const activeChips: ActiveFilterChip[] = [];
  if (activeMinPrice || activeMaxPrice) {
    const minText = activeMinPrice
      ? formatPrice(Number(activeMinPrice), { forceDecimals: false })
      : formatPrice(0, { forceDecimals: false });
    const maxText = activeMaxPrice
      ? formatPrice(Number(activeMaxPrice), { forceDecimals: false })
      : 'Any';
    activeChips.push({
      key: 'price',
      label: `Price: ${minText} - ${maxText}`,
      clear: () => updateQuery({ minPrice: '', maxPrice: '' }),
    });
  }
  if (activeMinRating) {
    activeChips.push({
      key: 'minRating',
      label: `★ ${activeMinRating}+ Stars`,
    });
  }
  if (activeInStock) {
    activeChips.push({
      key: 'inStockOnly',
      label: 'In Stock Only',
    });
  }

  if (loading) {
    return (
      <div className="container py-20 px-6 text-center">
        <p className="text-muted-subtle">Loading department products...</p>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="container py-20 px-6">
        <EmptyState
          title="Department Not Found"
          description="The requested department does not exist in our catalog."
          actionLabel="Browse All Products"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div>
      {/* Department Header */}
      <section className="relative pt-[60px] pb-11 bg-background-subtle border-b border-border">
        <div className="container">
          <Breadcrumbs
            items={[{ label: 'Departments', href: '/shop' }, { label: collection.name }]}
          />

          <div className="max-w-[720px] mt-4">
            <span className="uppercase-tracking text-accent-text">
              Krisal Handicraft Collection
            </span>
            <h1 className="text-[clamp(2rem,4vw,2.75rem)] mt-2 mb-3.5 leading-[1.15] text-foreground">
              {collection.name}
            </h1>
            <p className="text-muted-foreground text-[1rem] leading-[1.65]">
              {collection.description}
            </p>
          </div>
        </div>
      </section>

      {/* Collection Catalog Grid */}
      <div
        ref={listTopRef}
        className="container pt-9 pb-[70px] scroll-mt-[calc(var(--header-height)+44px)]"
      >
        {/* Toolbar */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-4 pb-2 border-b border-border">
          <div className="flex items-center gap-3.5">
            <Button
              variant="secondary"
              size="sm"
              className="inline-flex filter:hidden"
              onClick={() => setMobileFilterOpen(true)}
            >
              <SlidersHorizontal size={14} /> Filter Selection
            </Button>
            <span className="text-[0.8125rem] text-muted-subtle tabular-nums">
              Displaying <strong>{products.length}</strong> items in this department
            </span>
          </div>

          <div className="flex items-center gap-4">
            <ProductSort currentSort={activeSort} onSortChange={handleSortChange} />
            <Link
              to="/shop"
              className="text-[0.8125rem] text-accent-text uppercase tracking-[0.06em] font-semibold hover:underline"
            >
              Browse All
            </Link>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="flex items-center flex-wrap gap-1.5 mb-4">
            <span className="text-[0.75rem] uppercase tracking-[0.08em] text-muted-subtle">
              Active Filters:
            </span>
            {activeChips.map((chip) => (
              <Badge key={chip.key} variant="chip">
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={chip.clear ? chip.clear : () => removeChip(chip.key)}
                  aria-label={`Remove filter ${chip.label}`}
                  className="text-muted-foreground hover:text-error flex items-center"
                >
                  <X size={12} />
                </button>
              </Badge>
            ))}
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[0.75rem] text-accent-text underline ml-1.5"
            >
              Clear All
            </button>
          </div>
        )}

        {/* 2-Column Collection Layout with Filter Sidebar */}
        <div className="grid grid-cols-[240px_1fr] max-filter:grid-cols-1 gap-8 max-filter:gap-4 items-start pt-4 pb-[60px]">
          <ProductFilters
            filters={filterParams}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            hideCategoryFilter
            className="hidden filter:block"
          />

          <main>
            {productsLoading ? (
              <LoadingState count={6} />
            ) : (
              <ProductGrid
                products={products}
                columns={3}
                emptyTitle="No Products Match Your Filter"
                emptyDescription="Try adjusting your price, rating, or stock filters, or clear filters to see all pieces in this department."
                onResetFilters={handleResetFilters}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <Sheet
        open={mobileFilterOpen}
        onOpenChange={setMobileFilterOpen}
        swipeDirection="left"
      >
        <SheetContent side="left" aria-label="Filter Options">
          <SheetHeader className="mb-6">
            <SheetTitle className="font-sans text-[1.125rem] font-semibold">
              Filter Selection
            </SheetTitle>
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              aria-label="Close filters"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={20} />
            </button>
          </SheetHeader>
          <ProductFilters
            filters={filterParams}
            onFilterChange={handleFilterChange}
            onResetFilters={() => {
              handleResetFilters();
              setMobileFilterOpen(false);
            }}
            hideCategoryFilter
            className="border-none p-0 static bg-transparent"
          />
          <div className="mt-6">
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                setMobileFilterOpen(false);
                scrollToListTop();
              }}
            >
              Apply Filters ({products.length} Pieces)
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
