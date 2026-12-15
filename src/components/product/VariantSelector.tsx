import { cn } from '@/lib/utils';
import type { ProductColor, ProductSize } from '@/types/store';

export interface VariantSelectorProps {
  colors?: ProductColor[];
  sizes?: ProductSize[];
  selectedColor: ProductColor | null;
  selectedSize: string | null;
  onColorChange: (color: ProductColor) => void;
  onSizeChange: (size: string) => void;
}

export default function VariantSelector({
  colors = [],
  sizes = [],
  selectedColor,
  selectedSize,
  onColorChange,
  onSizeChange,
}: VariantSelectorProps) {
  return (
    <div>
      {/* Colors Section */}
      {colors && colors.length > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-[0.75rem] tracking-[0.06em] uppercase mb-2 text-muted-foreground">
            <span>Color / Material</span>
            <strong className="text-foreground">
              {selectedColor?.name || colors[0]?.name}
            </strong>
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select color">
            {colors.map((c) => {
              const isSelected = selectedColor?.name === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  className={cn(
                    'w-8 h-8 rounded-xs border-2 p-0.5 flex items-center justify-center transition-all duration-150',
                    isSelected ? 'border-foreground' : 'border-transparent'
                  )}
                  onClick={() => onColorChange(c)}
                  aria-label={`Color ${c.name}`}
                  role="radio"
                  aria-checked={isSelected}
                  title={c.name}
                >
                  <span
                    className="w-full h-full rounded-xs shadow-[inset_0_0_0_1px_rgba(68,56,47,0.2)]"
                    style={{ backgroundColor: c.hex }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sizes Section */}
      {sizes && sizes.length > 0 && sizes[0].label !== 'One Size' && (
        <div className="mb-4">
          <div className="flex justify-between text-[0.75rem] tracking-[0.06em] uppercase mb-2 text-muted-foreground">
            <span>Size / Dimension</span>
            <strong className="text-foreground">{selectedSize || sizes[0].label}</strong>
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select size">
            {sizes.map((s) => {
              const isSelected = selectedSize === s.label;
              const soldOut = s.stockStatus === 'out_of_stock';
              return (
                <button
                  key={s.label}
                  type="button"
                  className={cn(
                    'min-w-[44px] h-9 px-3 bg-white border rounded-sm text-[0.8125rem] flex items-center justify-center transition-all duration-150 hover:border-foreground',
                    isSelected
                      ? 'border-foreground bg-background-subtle text-foreground font-semibold'
                      : 'border-border text-foreground font-medium',
                    soldOut && 'text-muted-subtle line-through'
                  )}
                  onClick={() => onSizeChange(s.label)}
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={soldOut ? `${s.label} (sold out)` : undefined}
                  title={soldOut ? 'Sold out' : undefined}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
