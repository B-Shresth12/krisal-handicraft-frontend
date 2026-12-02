import * as React from 'react';
import { Field as BaseField } from '@base-ui/react/field';
import { cn } from '@/lib/utils';

export const Field = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseField.Root>
>(({ className, ...props }, ref) => (
  <BaseField.Root ref={ref} className={cn('mb-2 flex flex-col gap-1', className)} {...props} />
));
Field.displayName = 'Field';

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      'text-[0.75rem] tracking-[0.04em] uppercase text-muted-foreground font-semibold',
      className
    )}
    {...props}
  />
));
Label.displayName = 'Label';

export const FieldLabel = React.forwardRef<
  HTMLLabelElement,
  React.ComponentPropsWithoutRef<typeof BaseField.Label>
>(({ className, ...props }, ref) => (
  <BaseField.Label
    ref={ref}
    className={cn(
      'text-[0.75rem] tracking-[0.04em] uppercase text-muted-foreground font-semibold',
      className
    )}
    {...props}
  />
));
FieldLabel.displayName = 'FieldLabel';

export const FieldDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<typeof BaseField.Description>
>(({ className, ...props }, ref) => (
  <BaseField.Description
    ref={ref}
    className={cn('text-[0.75rem] text-muted-subtle', className)}
    {...props}
  />
));
FieldDescription.displayName = 'FieldDescription';

export interface FieldErrorProps extends React.HTMLAttributes<HTMLSpanElement> {
  message?: string;
}

export const FieldError = React.forwardRef<HTMLSpanElement, FieldErrorProps>(
  ({ className, message, children, ...props }, ref) => {
    const content = message ?? children;
    if (!content) return null;
    return (
      <span
        ref={ref}
        role="alert"
        className={cn('text-[0.75rem] text-error', className)}
        {...props}
      >
        {content}
      </span>
    );
  }
);
FieldError.displayName = 'FieldError';
