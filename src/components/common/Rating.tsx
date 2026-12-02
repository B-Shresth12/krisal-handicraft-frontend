import { Star } from 'lucide-react';

export interface RatingProps {
  score?: number;
  reviewCount?: number | null;
  size?: number;
}

export default function Rating({ score = 5, reviewCount = null, size = 14 }: RatingProps) {
  const fullStars = Math.floor(score);
  const hasHalfStar = score % 1 >= 0.5;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rating ${score} out of 5`}>
        {[1, 2, 3, 4, 5].map((index) => {
          const isFilled = index <= fullStars;
          const isHalf = index === fullStars + 1 && hasHalfStar;

          return (
            <Star
              key={index}
              size={size}
              strokeWidth={1.5}
              fill={isFilled ? 'var(--accent)' : isHalf ? 'url(#half-gold)' : 'none'}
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
