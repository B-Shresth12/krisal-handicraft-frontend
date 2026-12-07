import { Star } from 'lucide-react';

export interface RatingProps {
  score?: number;
  reviewCount?: number | null;
  size?: number;
}

export default function Rating({ score = 5, reviewCount = null, size = 14 }: RatingProps) {
  // Nearest half star: 4.8 → 5, 4.3 → 4.5.
  const rounded = Math.round(score * 2) / 2;
  const fullStars = Math.floor(rounded);
  const hasHalfStar = rounded % 1 !== 0;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rating ${score} out of 5`}>
        {[1, 2, 3, 4, 5].map((index) => {
          const isFilled = index <= fullStars;
          const isHalf = index === fullStars + 1 && hasHalfStar;

          if (isHalf) {
            // Filled star clipped to its left half over an empty one.
            return (
              <span key={index} className="relative inline-flex">
                <Star size={size} strokeWidth={1.5} fill="none" className="text-accent" />
                <span className="absolute inset-0 w-1/2 overflow-hidden">
                  <Star size={size} strokeWidth={1.5} fill="var(--accent)" className="text-accent" />
                </span>
              </span>
            );
          }

          return (
            <Star
              key={index}
              size={size}
              strokeWidth={1.5}
              fill={isFilled ? 'var(--accent)' : 'none'}
              className="text-accent"
            />
          );
        })}
      </div>
      {reviewCount !== null && (
        <span className="text-[0.75rem] text-muted-subtle tabular-nums">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
