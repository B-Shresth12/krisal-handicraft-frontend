import * as React from 'react';
import { Input, type InputProps } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type {
  CheckoutFieldName,
  CheckoutFormErrors,
  CheckoutFormValues,
} from '@/lib/validation';

/** Form state and handlers the page passes to every checkout form section. */
export interface CheckoutFormBindings {
  values: CheckoutFormValues;
  errors: CheckoutFormErrors;
  onFieldChange: <K extends CheckoutFieldName>(field: K, value: CheckoutFormValues[K]) => void;
  onFieldBlur: (field: CheckoutFieldName) => void;
}

/** 44px control with an 8px radius and a 2px accent focus ring (inputs, selects, textareas). */
export const CHECKOUT_CONTROL_CLASS =
  'h-11 rounded-md border-border bg-white px-3 py-0 text-[15px] focus:border-ring focus:ring-2 focus:ring-ring';

/** Shared radio-row look for delivery and payment options. */
export function optionRowClass(selected: boolean): string {
  return cn(
    'flex items-center gap-4 rounded-md border-[1.5px] bg-white p-4 cursor-pointer transition-colors duration-150',
    selected ? 'border-accent-hover bg-accent-subtle' : 'border-border hover:border-border-strong'
  );
}

export function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-4 text-[15px] font-semibold text-foreground">
      {children}
    </h2>
  );
}

export function FieldLabel({
  htmlFor,
  required = false,
  children,
}: {
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="text-[13px] font-semibold text-foreground">
      {children}
      {required && (
        <span className="text-error" aria-hidden="true">
          {' '}
          *
        </span>
      )}
    </label>
  );
}

export function FieldErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-[13px] text-error">
      {message}
    </p>
  );
}

export interface TextFieldProps extends Omit<InputProps, 'id' | 'error'> {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
}

/** Label above a 44px input, with the error linked through aria-describedby. */
export function TextField({ id, label, required, error, className, ...inputProps }: TextFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <Input
        id={id}
        error={Boolean(error)}
        aria-required={required || undefined}
        aria-describedby={error ? errorId : undefined}
        className={CHECKOUT_CONTROL_CLASS}
        {...inputProps}
      />
      <FieldErrorText id={errorId} message={error} />
    </div>
  );
}

export interface SelectFieldProps {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

/** Required select with the same label, height and error wiring as TextField. */
export function SelectField({ id, label, options, value, onChange, error }: SelectFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id} required>
        {label}
      </FieldLabel>
      <Select
        value={value}
        onValueChange={(val) => {
          if (val) onChange(val);
        }}
      >
        <SelectTrigger
          id={id}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(CHECKOUT_CONTROL_CLASS, 'w-full', error && 'border-error')}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldErrorText id={errorId} message={error} />
    </div>
  );
}
