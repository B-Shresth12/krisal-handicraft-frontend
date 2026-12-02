import * as React from 'react';
import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const Sheet = BaseDrawer.Root;
export const SheetTrigger = BaseDrawer.Trigger;
export const SheetClose = BaseDrawer.Close;

const sheetContentVariants = cva(
  'fixed top-0 bottom-0 z-[310] flex flex-col bg-background outline-none transition-transform duration-250 ease-out overflow-y-auto',
  {
    variants: {
      side: {
        left: 'left-0 w-[85%] max-w-[340px] border-r border-border p-8 px-6 shadow-xl data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full',
        right:
          'right-0 w-full max-w-[420px] border-l border-border shadow-drawer data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full',
      },
    },
    defaultVariants: {
      side: 'right',
    },
  }
);

export interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseDrawer.Popup>,
    VariantProps<typeof sheetContentVariants> {}

export const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  ({ className, side = 'right', children, ...props }, ref) => (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className="fixed inset-0 z-[300] bg-slate-900/45 backdrop-blur-[4px] transition-opacity duration-250 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
      <BaseDrawer.Viewport className="fixed inset-0 z-[310]">
        <BaseDrawer.Popup
          ref={ref}
          className={cn(sheetContentVariants({ side }), className)}
          {...props}
        >
          {children}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  )
);
SheetContent.displayName = 'SheetContent';

export function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center justify-between pb-4 border-b border-border',
        className
      )}
      {...props}
    />
  );
}

export function SheetFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('px-6 py-4 border-t border-border bg-card', className)}
      {...props}
    />
  );
}

export const SheetTitle = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Title>
>(({ className, ...props }, ref) => (
  <BaseDrawer.Title
    ref={ref}
    className={cn('font-display text-[1.35rem] font-semibold text-foreground', className)}
    {...props}
  />
));
SheetTitle.displayName = 'SheetTitle';

export const SheetDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Description>
>(({ className, ...props }, ref) => (
  <BaseDrawer.Description
    ref={ref}
    className={cn('text-[0.84375rem] text-muted-foreground', className)}
    {...props}
  />
));
SheetDescription.displayName = 'SheetDescription';
