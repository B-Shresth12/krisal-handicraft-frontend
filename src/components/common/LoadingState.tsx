import { Skeleton } from '@/components/ui/skeleton';

export interface LoadingStateProps {
  count?: number;
  height?: number;
}

export default function LoadingState({ count = 6, height = 340 }: LoadingStateProps) {
  return (
    <div
      className="grid grid-cols-3 max-nav:grid-cols-2 max-smgrid:grid-cols-1 gap-6 max-nav:gap-4"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <Skeleton key={idx} style={{ height: `${height}px` }} />
      ))}
    </div>
  );
}
