import { useCallback, useMemo, useRef } from 'react';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { X, SlidersHorizontal } from 'lucide-react';
import { useProductsQuery } from '@/queries/useProductQueries';
import { useCategoriesQuery } from '@/queries/useCategoryQueries';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ProductGrid from '@/components/product/ProductGrid';
import ProductFilters from '@/components/product/ProductFilters';
import ProductSort from '@/components/product/ProductSort';
import LoadingState from '@/components/common/LoadingState';
import Button from '@/components/common/Button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useCurrency } from '@/hooks/useCurrency';
import { useUiStore } from '@/stores/uiStore';
import type { ProductFiltersState, ProductSortOption } from '@/types/store';

export interface ShopSearchParams {
  category?: string;
  sort?: ProductSortOption;
  search?: string;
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

const shopRouteApi = getRouteApi('/shop');

export default function Shop() {
  const search = shopRouteApi.useSearch();
  const navigate = useNavigate({ from: '/shop' });
  const { formatPrice } = useCurrency();
  // Price filter amounts are in the display currency as typed.
  const formatAmount = (amount: number) => formatPrice(amount, { forceDecimals: false });
  const listTopRef = useRef<HTMLDivElement>(null);

  const mobileFilterOpen = useUiStore((s) => s.mobileFilterOpen);
  const setMobileFilterOpen = useUiStore((s) => s.setMobileFilterOpen);

  const activeCategory = search.category || '';
  const activeSort = search.sort || 'featured';
  const activeSearch = search.search || '';
  const activeMinPrice = search.minPrice || '';
  const activeMaxPrice = search.maxPrice || '';
  const activeMinRating = search.minRating || '';
  const activeInStock = Boolean(search.inStockOnly);

  const filterParams = useMemo<ProductFiltersState>(
    () => ({
      category: activeCategory,
      sort: activeSort,
      search: activeSearch,
      minPrice: activeMinPrice,
      maxPrice: activeMaxPrice,
      minRating: activeMinRating,
      inStockOnly: activeInStock,
    }),
    [
      activeCategory,
      activeSort,
      activeSearch,
      activeMinPrice,
      activeMaxPrice,
      activeMinRating,
      activeInStock,
    ]
  );

  const { data, isLoading: loading } = useProductsQuery(filterParams);
  const products = data?.products ?? [];
  const total = data?.total ?? 0;
  const categories = useCategoriesQuery().data?.categories ?? [];

  const scrollToListTop = useCallback(() => {
    requestAnimationFrame(() => {
      listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const updateQuery = (
    newParams: Record<string, string | number | boolean | undefined | null>
  ) => {
    void navigate({
      search: (prev) => {
        const next: ShopSearchParams = { ...prev };
        Object.entries(newParams).forEach(([key, val]) => {
          const typedKey = key as keyof ShopSearchParams;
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

  const categoryMeta = categories.find((c) => c.slug === activeCategory);
  const pageTitle = activeSearch
    ? `Results for "${activeSearch}"`
    : categoryMeta && categoryMeta.slug !== 'all'
      ? categoryMeta.name
      : activeSort === 'bestseller'
        ? 'Featured & Bestselling Bowls'
        : activeSort === 'newest'
          ? 'New Workshop Creations'
          : 'All Offerings';

  const pageDescription =
    categoryMeta && categoryMeta.slug !== 'all'
      ? `Explore handcrafted instruments in ${categoryMeta.name} crafted in Kathmandu, Nepal.`
      : 'Browse all our handcrafted singing bowls, Full Moon chakra sets, Himalayan gongs, tingsha cymbals, and Tibetan prayer wheels.';

  const activeChips: ActiveFilterChip[] = [];
  if (activeCategory && activeCategory !== 'all') {
    activeChips.push({
      key: 'category',
      label: `Category: ${categoryMeta ? categoryMeta.name : activeCategory}`,
    });
  }
  if (activeSearch) {
    activeChips.push({
      key: 'search',
      label: `Search: "${activeSearch}"`,
    });
  }
  if (activeMinPrice || activeMaxPrice) {
    const minText = activeMinPrice
      ? formatAmount(Number(activeMinPrice))
      : formatAmount(0);
    const maxText = activeMaxPrice
      ? formatAmount(Number(activeMaxPrice))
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

  return (
    <div className="container pt-8">
      <Breadcrumbs
        items={[
          { label: 'Shop', href: '/shop' },
          ...(activeCategory && activeCategory !== 'all'
            ? [{ label: categoryMeta ? categoryMeta.name : activeCategory }]
            : []),
        ]}
      />

      {/* Header Banner */}
      <div className="mb-8">
        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] mb-2">{pageTitle}</h1>
        <p className="text-muted-foreground max-w-[640px] text-[0.9375rem]">
          {pageDescription}
        </p>
      </div>

      {/* Toolbar: Count, Mobile Trigger, Sort */}
      <div
        ref={listTopRef}
        className="flex items-center justify-between flex-wrap gap-4 mb-4 pb-2 border-b border-border scroll-mt-[calc(var(--header-height)+44px)]"
      >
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
            Showing <strong>{total}</strong> curated {total === 1 ? 'piece' : 'pieces'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <ProductSort currentSort={activeSort} onSortChange={handleSortChange} />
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

      {/* Main 2-column Shop Layout */}
      <div className="grid grid-cols-[240px_1fr] max-filter:grid-cols-1 gap-8 max-filter:gap-4 items-start pt-4 pb-[60px]">
        {/* Desktop Sidebar */}
        <ProductFilters
          filters={filterParams}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          className="hidden filter:block"
        />

        {/* Product Catalog Content */}
        <main>
          {loading ? (
            <LoadingState count={6} />
          ) : (
            <ProductGrid
              products={products}
              columns={3}
              emptyTitle={activeSearch ? `No results for “${activeSearch}”` : 'No Pieces Found'}
              emptyDescription={
                activeSearch
                  ? 'Check the spelling or try a broader term, like “bowl” or “gong”.'
                  : 'No pieces match these filters. Try clearing some of them.'
              }
              onResetFilters={handleResetFilters}
            />
          )}
        </main>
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
            onFilterChange={(changes) => {
              handleFilterChange(changes);
            }}
            onResetFilters={() => {
              handleResetFilters();
              setMobileFilterOpen(false);
            }}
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
              Apply Filters ({total} Pieces)
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
