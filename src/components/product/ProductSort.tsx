import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ProductSortOption } from '@/types/store';

export const SORT_OPTIONS: Array<{ value: ProductSortOption; label: string }> = [
  { value: 'featured', label: 'Curated Featured' },
  { value: 'newest', label: 'New Arrivals First' },
  { value: 'bestseller', label: 'Permanent Bestsellers' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Client Rating' },
];

export interface ProductSortProps {
  currentSort?: string;
  onSortChange: (sortValue: string) => void;
}

export default function ProductSort({
  currentSort = 'featured',
  onSortChange,
}: ProductSortProps) {
  return (
    <div className="flex items-center gap-2.5">
      <label
        htmlFor="product-sort-select"
        className="text-[0.75rem] uppercase tracking-[0.08em] text-muted-subtle"
      >
        Sort By
      </label>
      <Select
        items={SORT_OPTIONS}
        value={currentSort}
        onValueChange={(val) => {
          if (val) onSortChange(val);
        }}
      >
        <SelectTrigger
          id="product-sort-select"
          aria-label="Sort product catalog"
          className="min-w-[180px]"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
