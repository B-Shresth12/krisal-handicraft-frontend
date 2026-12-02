import * as React from 'react';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { Radio as BaseRadio } from '@base-ui/react/radio';
import { cn } from '@/lib/utils';

export const RadioGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseRadioGroup>
>(({ className, ...props }, ref) => (
  <BaseRadioGroup ref={ref} className={cn('grid gap-2', className)} {...props} />
));
RadioGroup.displayName = 'RadioGroup';

export const RadioGroupItem = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<typeof BaseRadio.Root>
>(({ className, ...props }, ref) => (
  <BaseRadio.Root
    ref={ref}
    className={cn(
      'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border-strong bg-input-bg transition-all duration-150 focus-visible:outline-2 focus-visible:outline-border-focus focus-visible:outline-offset-2 data-[checked]:border-accent-hover',
      className
    )}
    {...props}
  >
    <BaseRadio.Indicator className="h-2 w-2 rounded-full bg-accent-hover" />
  </BaseRadio.Root>
));
RadioGroupItem.displayName = 'RadioGroupItem';
