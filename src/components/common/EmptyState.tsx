import { useNavigate } from '@tanstack/react-router';
import { PackageOpen, type LucideIcon } from 'lucide-react';
import Button from '@/components/common/Button';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title?: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No Pieces Found',
  description = 'We could not find any items matching your selected criteria.',
  actionLabel = 'Explore All Pieces',
  actionTo = '/shop',
  onAction,
}: EmptyStateProps) {
  const navigate = useNavigate();

  const handleAction = () => {
    if (onAction) {
      onAction();
    } else if (actionTo) {
      void navigate({ to: actionTo });
    }
  };

  return (
    <div className="text-center py-[60px] px-4 max-w-[440px] mx-auto">
      <div className="text-muted-subtle mb-2 flex justify-center">
        <Icon size={44} strokeWidth={1.2} />
      </div>
      <h3 className="font-display text-[1.625rem] mb-1.5 text-foreground">{title}</h3>
      <p className="text-muted-foreground text-[0.90625rem] mb-6">{description}</p>
      {actionLabel && (
        <Button variant="gold-outline" onClick={handleAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
