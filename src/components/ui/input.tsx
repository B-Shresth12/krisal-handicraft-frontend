import * as React from 'react';
import { Input as BaseInput } from '@base-ui/react/input';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const inputVariants = cva(
  'w-full bg-input-bg border border-border rounded-sm text-foreground transition-all duration-150 placeholder:text-muted-subtle focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-accent-subtle disabled:cursor-not-allowed disabled:opacity-60 read-only:bg-secondary read-only:cursor-not-allowed',
  {
    variants: {
      inputSize: {
        sm: 'px-2.5 py-[7px] text-[0.8125rem]',
        md: 'px-3 py-[10px] text-[0.875rem]',
        lg: 'px-3.5 py-3 text-[0.9375rem]',
      },
      error: {
        true: 'border-error focus:border-error focus:ring-error/15',
        false: '',
      },
    },
    defaultVariants: {
      inputSize: 'md',
      error: false,
    },
  }
);

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, inputSize, error, ...props }, ref) => {
    return (
      <BaseInput
        ref={ref}
        aria-invalid={error || undefined}
        className={cn(inputVariants({ inputSize, error }), className)}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
