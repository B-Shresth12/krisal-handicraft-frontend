import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  badge?: number | null;
  bordered?: boolean;
  ariaLabel?: string;
}

export default function IconButton({
  children,
  badge = null,
  bordered = false,
  className = '',
  onClick,
  ariaLabel,
  title,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'relative inline-flex items-center justify-center w-10 h-10 rounded-sm text-foreground bg-transparent border border-transparent transition-all duration-150 cursor-pointer hover:text-foreground hover:bg-background-subtle focus-visible:outline-2 focus-visible:outline-border-focus focus-visible:outline-offset-2',
        bordered && 'border-border hover:border-foreground',
        className
      )}
      onClick={onClick}
      aria-label={ariaLabel || title}
      title={title}
      {...props}
    >
      {children}
      {badge !== null && badge !== undefined && badge > 0 && (
        <Badge variant="count" className="absolute top-1 right-1">
          {badge > 99 ? '99+' : badge}
        </Badge>
      )}
    </button>
  );
}
