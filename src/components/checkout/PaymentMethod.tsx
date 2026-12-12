import { Banknote, Building, CircleCheck, CreditCard, Landmark, type LucideIcon } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { FieldErrorText, SectionHeading, optionRowClass } from '@/components/checkout/CheckoutField';
import { cn } from '@/lib/utils';
import type { PaymentMethodId, PaymentMethod as PaymentOption } from '@/types/store';

const PAYMENT_ICONS: Record<PaymentMethodId, LucideIcon> = {
  cod: Banknote,
  fonepay: Building,
  card: CreditCard,
  bank_transfer: Landmark,
};

export interface PaymentMethodProps {
  /** Payment methods from `/bootstrap` that serve the delivery country. */
  methods: PaymentOption[];
  value: PaymentMethodId;
  fieldError?: string;
  onChange: (methodId: PaymentMethodId) => void;
}

function RowContent({ method }: { method: PaymentOption }) {
  const Icon = PAYMENT_ICONS[method.id] ?? CreditCard;
  return (
    <>
      <Icon size={20} className="shrink-0 text-foreground" aria-hidden="true" />
      <span className="flex-1 min-w-0">
        <span className="block text-[15px] font-semibold text-foreground">{method.name}</span>
        <span className="block text-[13px] text-muted-foreground">{method.description}</span>
      </span>
    </>
  );
}

export default function PaymentMethod({ methods, value, fieldError, onChange }: PaymentMethodProps) {
  return (
    <div>
      <SectionHeading id="payment-heading">Payment</SectionHeading>

      {methods.length === 1 ? (
        // Only one way to pay (one per region for now): show it as chosen, not as a lone radio.
        <div
          className={cn(optionRowClass(true), 'cursor-default')}
          aria-labelledby="payment-heading"
          aria-describedby={fieldError ? 'payment-error' : undefined}
        >
          <CircleCheck size={18} className="shrink-0 text-accent-text" aria-hidden="true" />
          <RowContent method={methods[0]} />
        </div>
      ) : (
        // Base UI's radio group provides role="radiogroup" and arrow-key navigation.
        <RadioGroup
          value={value}
          onValueChange={(val) => {
            const match = methods.find((m) => m.id === val);
            if (match) onChange(match.id);
          }}
          aria-labelledby="payment-heading"
          aria-describedby={fieldError ? 'payment-error' : undefined}
          className="gap-2"
        >
          {methods.map((method) => (
            <label key={method.id} className={optionRowClass(value === method.id)}>
              <RadioGroupItem value={method.id} />
              <RowContent method={method} />
            </label>
          ))}
        </RadioGroup>
      )}
      <FieldErrorText id="payment-error" message={fieldError} />
    </div>
  );
}
