import * as React from 'react';
import { Select as BaseSelect } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Select<Value = string>(
  props: React.ComponentPropsWithoutRef<typeof BaseSelect.Root<Value, false>>
) {
  return <BaseSelect.Root {...props} />;
}

export const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseSelect.Trigger>
>(({ className, children, ...props }, ref) => (
  <BaseSelect.Trigger
    ref={ref}
    className={cn(
      'inline-flex items-center justify-between gap-2 bg-input-bg border border-border text-foreground px-3 py-[7px] text-[0.8125rem] rounded-sm cursor-pointer transition-colors duration-150 focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-accent-subtle disabled:opacity-50 disabled:cursor-not-allowed',
      className
    )}
    {...props}
  >
    {children}
    <BaseSelect.Icon className="text-foreground/80 shrink-0">
      <ChevronDown size={14} />
    </BaseSelect.Icon>
  </BaseSelect.Trigger>
));
SelectTrigger.displayName = 'SelectTrigger';

export const SelectValue = BaseSelect.Value;

export const SelectContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseSelect.Popup>
>(({ className, children, ...props }, ref) => (
  <BaseSelect.Portal>
    <BaseSelect.Positioner sideOffset={4} className="z-[600]">
      <BaseSelect.Popup
        ref={ref}
        className={cn(
          'min-w-[var(--anchor-width)] bg-popover text-popover-foreground border border-border rounded-sm shadow-lg py-1 outline-none',
          className
        )}
        {...props}
      >
        <BaseSelect.List className="max-h-72 overflow-y-auto">{children}</BaseSelect.List>
      </BaseSelect.Popup>
    </BaseSelect.Positioner>
  </BaseSelect.Portal>
));
SelectContent.displayName = 'SelectContent';

export const SelectItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseSelect.Item>
>(({ className, children, ...props }, ref) => (
  <BaseSelect.Item
    ref={ref}
    className={cn(
      'relative flex items-center justify-between gap-2 px-3 py-2 text-[0.8125rem] text-foreground cursor-pointer select-none outline-none data-[highlighted]:bg-secondary data-[selected]:font-semibold',
      className
    )}
    {...props}
  >
    <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
    <BaseSelect.ItemIndicator className="text-accent-text">
      <Check size={13} strokeWidth={2.5} />
    </BaseSelect.ItemIndicator>
  </BaseSelect.Item>
));
SelectItem.displayName = 'SelectItem';
