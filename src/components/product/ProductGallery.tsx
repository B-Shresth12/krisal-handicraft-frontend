import { useState } from 'react';
import fallbackImage from '@/assets/images/hero_singing_bowl_1794811478741.jpg';
import { cn } from '@/lib/utils';

export interface ProductGalleryProps {
  images?: string[];
  productName?: string;
}

export default function ProductGallery({
  images = [],
  productName = 'Product',
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const displayImages = images.length > 0 ? images : [fallbackImage];
  const currentImage = displayImages[selectedIndex] || displayImages[0];

  return (
    <div className="flex flex-col gap-2">
      {/* Primary Showcase Box */}
      <div className="w-full aspect-square bg-background-subtle border border-border rounded-sm overflow-hidden relative">
        <img
          src={currentImage}
          alt={`${productName} view ${selectedIndex + 1}`}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const sibling = e.currentTarget.nextElementSibling as HTMLElement | null;
            if (sibling) {
              sibling.style.display = 'flex';
            }
          }}
        />
        <div
          className="w-full h-full items-center justify-center bg-background-subtle text-muted-subtle"
          style={{ display: 'none' }}
        >
          <span className="text-[0.875rem] tracking-[0.1em] uppercase">
            Krisal Handicraft
          </span>
        </div>
      </div>

      {/* Thumbnails */}
      {displayImages.length > 1 && (
        <div className="grid grid-cols-4 gap-1">
          {displayImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              className={cn(
                'aspect-square border rounded-xs overflow-hidden bg-background-subtle transition-all duration-150',
                idx === selectedIndex
                  ? 'opacity-100 border-foreground'
                  : 'opacity-70 border-border hover:opacity-100 hover:border-foreground'
              )}
              onClick={() => setSelectedIndex(idx)}
              aria-label={`Switch to gallery view ${idx + 1}`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
