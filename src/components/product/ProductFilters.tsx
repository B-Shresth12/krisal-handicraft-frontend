import { RotateCcw, Check } from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { CategoryItem, ProductFiltersState } from '@/types/store';

export const CATEGORIES: CategoryItem[] = [
  { id: 'all', name: 'All Offerings', slug: 'all' },
  { id: 'chakra-set', name: 'Chakra Sets', slug: 'chakra-set' },
  { id: 'full-moon-bowl', name: 'Full Moon Bowls', slug: 'full-moon-bowl' },
  { id: 'gong', name: 'Himalayan Gongs', slug: 'gong' },
  { id: 'special-hand-carving', name: 'Hand-Carved Bowls', slug: 'special-hand-carving' },
  { id: 'special-laser-carving', name: 'Laser-Carved & Thangka', slug: 'special-laser-carving' },
  { id: 'antique-item', name: 'Antique & Vintage', slug: 'antique-item' },
  { id: 'black-bowl', name: 'Black & Therapy Bowls', slug: 'black-bowl' },
  { id: 'tingsha', name: 'Tingsha & Prayer Wheels', slug: 'tingsha' },
];

export interface ProductFiltersProps {
  filters?: ProductFiltersState;
  onFilterChange: (changes: ProductFiltersState) => void;
  onResetFilters: () => void;
  hideCategoryFilter?: boolean;
  className?: string;
}

export default function ProductFilters({
  filters = {},
  onFilterChange,
  onResetFilters,
  hideCategoryFilter = false,
  className = '',
}: ProductFiltersProps) {
  const { currency, formatPrice, toDisplayAmount, toUsdAmount } = useCurrency();

  const currentCategory = filters.category || 'all';
  const currentMinPrice = filters.minPrice ?? '';
  const currentMaxPrice = filters.maxPrice ?? '';
  const currentRating = filters.minRating ?? '';
  const currentInStockOnly = !!filters.inStockOnly;

  const displayMinPrice =
    currentMinPrice !== '' ? String(toDisplayAmount(Number(currentMinPrice))) : '';
  const displayMaxPrice =
    currentMaxPrice !== '' ? String(toDisplayAmount(Number(currentMaxPrice))) : '';

  const handleCategoryClick = (catSlug: string) => {
    onFilterChange({ category: catSlug === 'all' ? '' : catSlug });
  };

  const handlePriceChange = (minUsd: string | number, maxUsd: string | number) => {
    onFilterChange({ minPrice: minUsd, maxPrice: maxUsd });
  };

  const handleDisplayMinInput = (rawValue: string) => {
    if (rawValue === '') {
      handlePriceChange('', currentMaxPrice);
      return;
    }
    const usdVal = toUsdAmount(Number(rawValue));
    handlePriceChange(usdVal > 0 ? String(usdVal) : '', currentMaxPrice);
  };

  const handleDisplayMaxInput = (rawValue: string) => {
    if (rawValue === '') {
      handlePriceChange(currentMinPrice, '');
      return;
    }
    const usdVal = toUsdAmount(Number(rawValue));
    handlePriceChange(currentMinPrice, usdVal > 0 ? String(usdVal) : '');
  };

  const handleRatingChange = (rating: number) => {
    onFilterChange({ minRating: rating === Number(currentRating) ? '' : rating });
  };

  const handleStockToggle = (checked: boolean) => {
    onFilterChange({ inStockOnly: checked });
  };

  const hasActiveFilters = Boolean(
    (!hideCategoryFilter && filters.category) ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.minRating ||
      filters.inStockOnly ||
      filters.search
  );

  return (
    <aside
      className={cn(
        'bg-card border border-border rounded-sm p-4 sticky top-[calc(var(--header-height)+16px)]',
        className
      )}
      aria-label="Catalog Filters"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-[0.8125rem] tracking-[0.06em] uppercase font-bold text-foreground">
          Filter Offerings
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="flex items-center gap-1 text-[0.75rem] text-accent-text font-semibold hover:underline"
          >
            <RotateCcw size={12} /> Reset
          </button>
        )}
      </div>

      {/* Category Section */}
      {!hideCategoryFilter && (
        <div className="pb-4 mb-4 border-b border-border-subtle">
          <h4 className="font-sans text-[0.75rem] tracking-[0.08em] uppercase text-foreground mb-2 font-bold">
            Shop Section
          </h4>
          <ul className="flex flex-col gap-2 list-none p-0 m-0">
            {CATEGORIES.map((cat) => {
              const isSelected =
                (cat.slug === 'all' && (!currentCategory || currentCategory === 'all')) ||
                currentCategory === cat.slug;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.slug)}
                    className={cn(
                      'w-full flex items-center justify-between text-left text-[0.84375rem] py-[3px] transition-colors duration-150',
                      isSelected
                        ? 'text-foreground font-bold'
                        : 'text-muted-foreground font-normal hover:text-foreground'
                    )}
                  >
                    <span>{cat.name}</span>
                    {isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-hover shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Price Range Section (Dynamic USD / NPR) */}
      <div className="pb-4 mb-4 border-b border-border-subtle">
        <h4 className="font-sans text-[0.75rem] tracking-[0.08em] uppercase text-foreground mb-2 font-bold">
          Price Range ({currency})
        </h4>
        <div className="grid grid-cols-2 gap-2 mb-2.5">
          <div>
            <Input
              type="number"
              placeholder={`Min ${currency}`}
              value={displayMinPrice}
              onChange={(e) => handleDisplayMinInput(e.target.value)}
              inputSize="sm"
              className="py-1.5 px-2"
              aria-label={`Minimum price in ${currency}`}
            />
          </div>
          <div>
            <Input
              type="number"
              placeholder={`Max ${currency}`}
              value={displayMaxPrice}
              onChange={(e) => handleDisplayMaxInput(e.target.value)}
              inputSize="sm"
              className="py-1.5 px-2"
              aria-label={`Maximum price in ${currency}`}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: `Under ${formatPrice(200, { forceDecimals: false })}`, min: '', max: 200 },
            {
              label: `${formatPrice(200, { forceDecimals: false })} – ${formatPrice(500, { forceDecimals: false })}`,
              min: 200,
              max: 500,
            },
            { label: `${formatPrice(500, { forceDecimals: false })}+`, min: 500, max: '' },
          ].map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePriceChange(preset.min, preset.max)}
              className="text-[0.6875rem] py-1 px-2 bg-background border border-border rounded-xs text-muted-foreground hover:border-border-strong hover:text-foreground transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rating Section */}
      <div className="pb-4 mb-4 border-b border-border-subtle">
        <h4 className="font-sans text-[0.75rem] tracking-[0.08em] uppercase text-foreground mb-2 font-bold">
          Collector Rating
        </h4>
        <div className="flex flex-col gap-1.5">
          {[4.9, 4.8, 4.5].map((rating) => {
            const isSelected = Number(currentRating) === rating;
            return (
              <button
                key={rating}
                type="button"
                onClick={() => handleRatingChange(rating)}
                className={cn(
                  'flex items-center justify-between text-[0.8125rem] py-[3px] transition-colors',
                  isSelected
                    ? 'text-foreground font-semibold'
                    : 'text-muted-foreground font-normal hover:text-foreground'
                )}
              >
                <span>★ {rating}+ Stars</span>
                {isSelected && <Check size={13} className="text-accent-text" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability Section */}
      <div>
        <label className="flex items-center gap-2 text-[0.84375rem] text-muted-foreground hover:text-foreground cursor-pointer select-none">
          <Checkbox
            variant="accent"
            checked={currentInStockOnly}
            onCheckedChange={handleStockToggle}
          />
          <span>In Stock &amp; Ready to Ship</span>
        </label>
      </div>
    </aside>
  );
}
