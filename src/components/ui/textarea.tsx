import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const textareaVariants = cva(
  'w-full bg-input-bg border border-border rounded-sm px-3 py-2.5 text-[0.875rem] text-foreground transition-all duration-150 placeholder:text-muted-subtle focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-accent-subtle disabled:cursor-not-allowed disabled:opacity-60',
  {
    variants: {
      error: {
        true: 'border-error focus:border-error focus:ring-error/15',
        false: '',
      },
    },
    defaultVariants: {
      error: false,
    },
  }
);

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    VariantProps<typeof textareaVariants> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={error || undefined}
        className={cn(textareaVariants({ error }), className)}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';
