import * as React from 'react';
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckboxProps extends React.ComponentPropsWithoutRef<typeof BaseCheckbox.Root> {
  variant?: 'default' | 'accent';
}

export const Checkbox = React.forwardRef<HTMLElement, CheckboxProps>(
  ({ className, variant = 'default', ...props }, ref) => (
    <BaseCheckbox.Root
      ref={ref}
      className={cn(
        'peer inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border border-border-strong bg-input-bg transition-all duration-150 focus-visible:outline-2 focus-visible:outline-border-focus focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'accent'
          ? 'data-[checked]:bg-accent data-[checked]:border-accent data-[checked]:text-[#121212]'
          : 'data-[checked]:bg-primary data-[checked]:border-primary data-[checked]:text-primary-foreground',
        className
      )}
      {...props}
    >
      <BaseCheckbox.Indicator className="flex items-center justify-center text-current">
        <Check size={11} strokeWidth={3} />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )
);
Checkbox.displayName = 'Checkbox';
