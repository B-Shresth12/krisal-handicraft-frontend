import { CircleCheck } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { FieldErrorText, SectionHeading, optionRowClass } from '@/components/checkout/CheckoutField';
import { useCurrency } from '@/hooks/useCurrency';
import { OptionRowsSkeleton } from '@/components/common/LoadingState';
import { apiErrorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { ShippingMethod, ShippingMethodId } from '@/types/store';

export interface DeliveryMethodProps {
  /** Methods the API offers for `country` (`GET /shipping/methods?country=`). */
  methods: ShippingMethod[];
  isLoading: boolean;
  error: Error | null;
  country: string;
  value: ShippingMethodId;
  /** USD items subtotal from the cart quote; decides which methods are free. */
  subtotal: number | null;
  fieldError?: string;
  onChange: (methodId: ShippingMethodId) => void;
}

/** Admins may type just "5-9"; give bare day counts a unit. */
function formatDeliveryTime(time: string): string {
  const trimmed = time.trim();
  return /^\d+(\s*[-–]\s*\d+)?$/.test(trimmed)
    ? `${trimmed.replace(/\s*[-–]\s*/, '–')} business days`
    : trimmed;
}

export default function DeliveryMethod({
  methods,
  isLoading,
  error,
  country,
  value,
  subtotal,
  fieldError,
  onChange,
}: DeliveryMethodProps) {
  const { formatPrice } = useCurrency();

  const rowContent = (method: ShippingMethod) => {
    // Same rule as the server quote: free once the USD subtotal reaches the threshold.
    const isFree = Boolean(
      method.freeThreshold && subtotal !== null && subtotal >= method.freeThreshold
    );
    const details = [formatDeliveryTime(method.deliveryTime)];
    if (method.freeThreshold && !isFree) {
      details.push(
        `Free over ${formatPrice(method.freeThreshold, { npr: method.freeThresholdNpr })}`
      );
    }
    return (
      <>
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-semibold text-foreground">{method.name}</span>
          <span className="block text-[13px] text-muted-foreground">{details.join(' · ')}</span>
        </span>
        <span className="flex flex-col items-end whitespace-nowrap tabular-nums">
          {isFree && (
            <span className="text-[13px] text-muted-foreground line-through">
              {formatPrice(method.price, { npr: method.priceNpr })}
            </span>
          )}
          <span
            className={cn(
              'text-[15px] font-semibold',
              isFree ? 'text-success-hover' : 'text-foreground'
            )}
          >
            {isFree ? 'Free' : formatPrice(method.price, { npr: method.priceNpr })}
          </span>
        </span>
      </>
    );
  };

  return (
    <div>
      <SectionHeading id="delivery-heading">Delivery method</SectionHeading>

      {isLoading ? (
        <OptionRowsSkeleton label="Loading delivery options" />
      ) : methods.length === 0 ? (
        <p
          role="alert"
          className="rounded-md border border-error/20 bg-error/5 px-4 py-2 text-[13px] text-error-hover"
        >
          {error
            ? apiErrorMessage(error, 'country')
            : `Sorry, we don't currently deliver to ${country}.`}
        </p>
      ) : methods.length === 1 ? (
        // Nothing to choose: show the one method as already selected instead of a lone radio.
        <div
          className={cn(optionRowClass(true), 'cursor-default')}
          aria-labelledby="delivery-heading"
          aria-describedby={fieldError ? 'delivery-error' : undefined}
        >
          <CircleCheck size={18} className="shrink-0 text-accent-text" aria-hidden="true" />
          {rowContent(methods[0])}
        </div>
      ) : (
        <RadioGroup
          value={value}
          onValueChange={(val) => {
            if (typeof val === 'string') onChange(val);
          }}
          aria-labelledby="delivery-heading"
          aria-describedby={fieldError ? 'delivery-error' : undefined}
          className="gap-2"
        >
          {methods.map((method) => (
            <label key={method.id} className={optionRowClass(value === method.id)}>
              <RadioGroupItem value={method.id} />
              {rowContent(method)}
            </label>
          ))}
        </RadioGroup>
      )}
      <FieldErrorText id="delivery-error" message={fieldError} />
    </div>
  );
}
