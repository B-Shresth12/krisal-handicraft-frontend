import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-sans font-semibold tracking-[0.03em] rounded-sm border border-transparent transition-all duration-150 whitespace-nowrap select-none text-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-border-focus focus-visible:outline-offset-2',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground border-primary hover:not-disabled:bg-primary-hover hover:not-disabled:border-primary-hover hover:not-disabled:shadow-md hover:not-disabled:-translate-y-px',
        secondary:
          'bg-secondary text-secondary-foreground border-border hover:not-disabled:bg-secondary-hover hover:not-disabled:border-border-strong hover:not-disabled:text-foreground',
        'gold-outline':
          'bg-transparent text-foreground border-border-strong hover:not-disabled:bg-secondary hover:not-disabled:border-primary hover:not-disabled:text-primary',
        outline:
          'bg-secondary text-secondary-foreground border-border hover:not-disabled:bg-secondary-hover hover:not-disabled:border-border-strong hover:not-disabled:text-foreground',
        dark:
          'bg-background-subtle text-foreground border-border hover:not-disabled:bg-background-elevated',
        accent:
          'bg-accent text-accent-foreground border-accent hover:not-disabled:bg-accent-hover hover:not-disabled:border-accent-hover hover:not-disabled:shadow-sm',
        ghost:
          'bg-transparent text-foreground border-transparent hover:not-disabled:bg-secondary',
        link: 'bg-transparent text-accent-text border-transparent underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        sm: 'px-[14px] py-[7px] text-[0.78125rem]',
        md: 'px-6 py-[11px] text-[0.84375rem]',
        lg: 'px-[30px] py-[14px] text-[0.90625rem]',
        icon: 'w-10 h-10 p-0',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, fullWidth }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
