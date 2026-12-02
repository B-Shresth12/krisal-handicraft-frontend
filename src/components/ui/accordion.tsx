import * as React from 'react';
import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Accordion = BaseAccordion.Root;

export const AccordionItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Item>
>(({ className, ...props }, ref) => (
  <BaseAccordion.Item
    ref={ref}
    className={cn('border-t border-border-subtle last:border-b last:border-border-subtle', className)}
    {...props}
  />
));
AccordionItem.displayName = 'AccordionItem';

export const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Trigger>
>(({ className, children, ...props }, ref) => (
  <BaseAccordion.Header className="m-0">
    <BaseAccordion.Trigger
      ref={ref}
      className={cn(
        'group w-full py-3.5 flex items-center justify-between text-left text-[0.875rem] font-semibold text-foreground hover:text-accent-text transition-colors duration-150',
        className
      )}
      {...props}
    >
      <span>{children}</span>
      <ChevronDown
        size={16}
        className="shrink-0 transition-transform duration-150 group-data-[panel-open]:rotate-180"
      />
    </BaseAccordion.Trigger>
  </BaseAccordion.Header>
));
AccordionTrigger.displayName = 'AccordionTrigger';

export const AccordionContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Panel>
>(({ className, children, ...props }, ref) => (
  <BaseAccordion.Panel
    ref={ref}
    className={cn('pb-3.5 text-[0.84375rem] text-muted-foreground leading-[1.6]', className)}
    {...props}
  >
    {children}
  </BaseAccordion.Panel>
));
AccordionContent.displayName = 'AccordionContent';
