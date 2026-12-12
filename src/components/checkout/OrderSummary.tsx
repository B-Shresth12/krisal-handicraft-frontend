import * as React from 'react';
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronDown, Pencil, ShieldCheck, X } from 'lucide-react';
import Button from '@/components/common/Button';
import { AmountSkeleton, CartLinesSkeleton } from '@/components/common/LoadingState';
import { Input } from '@/components/ui/input';
import { FieldError } from '@/components/ui/field';
import { CHECKOUT_CONTROL_CLASS } from '@/components/checkout/CheckoutField';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/lib/utils';
import type {
  AppliedCoupon,
  CartIssue,
  EnrichedCartItem,
  OrderTotals,
} from '@/types/store';

export interface OrderSummaryProps {
  items: EnrichedCartItem[];
  /** Number of local cart lines; sizes the skeleton while the first quote loads. */
  lineCount: number;
  issues: CartIssue[];
  totals: OrderTotals | null;
  coupon: AppliedCoupon | null;
}

function SummaryRow({
  label,
  value,
  className,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center justify-between gap-4 text-[15px]', className)}>
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums whitespace-nowrap">{value}</span>
    </div>
  );
}

/** Not a <form>: the desktop summary sits inside the checkout form, and forms can't nest. */
function CouponField() {
  const { couponCode, coupon, couponError, applyCoupon, removeCoupon } = useCart();
  // Keep the typed code (even when invalid) so the shopper can correct it.
  const [code, setCode] = useState(couponCode);

  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Coupon code"
          aria-label="Coupon code"
          autoComplete="off"
          maxLength={100}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault(); // Enter applies the coupon instead of placing the order.
            if (code.trim()) applyCoupon(code);
          }}
          className={cn(CHECKOUT_CONTROL_CLASS, 'min-w-0 flex-1')}
        />
        <Button
          variant="secondary"
          onClick={() => applyCoupon(code)}
          disabled={!code.trim()}
          className="h-11 rounded-md"
        >
          Apply
        </Button>
      </div>
      {couponCode && (coupon || couponError) && (
        <div className="flex items-center justify-between gap-2 text-[13px]">
          {coupon ? (
            <span role="status" className="font-semibold text-success-hover">
              Coupon {coupon.label} applied
            </span>
          ) : (
            <FieldError message={couponError ?? undefined} className="text-[13px]" />
          )}
          <button
            type="button"
            onClick={() => {
              removeCoupon();
              setCode('');
            }}
            className="text-muted-foreground hover:text-foreground"
            aria-label={`Remove coupon ${couponCode}`}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

/** Items, coupon field, then Subtotal / Export handling / Discount, then Total. */
export function OrderSummaryContent({
  items,
  lineCount,
  issues,
  totals,
  coupon,
}: OrderSummaryProps) {
  const { formatPrice } = useCurrency();
  const pending = <AmountSkeleton />;

  return (
    <>
      {items.length === 0 ? (
        <CartLinesSkeleton count={lineCount} thumbClassName="h-16 w-16" />
      ) : (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {items.map((item) => {
            const issue = issues.find((i) => i.lineId === item.lineId);
            const variant = [item.color, item.size].filter(Boolean).join(' · ');
            return (
              <li key={item.lineId} className="flex gap-4">
                <span className="relative shrink-0">
                  <img
                    src={item.product.image}
                    alt=""
                    loading="lazy"
                    className="h-16 w-16 rounded-md border border-border object-cover bg-background-subtle"
                  />
                  <span
                    className="absolute -right-2 -top-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-[13px] font-semibold text-primary-foreground"
                    aria-label={`Quantity ${item.quantity}`}
                  >
                    {item.quantity}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="line-clamp-2 text-[13px] font-semibold leading-snug text-foreground"
                    title={item.product.name}
                  >
                    {item.product.name}
                  </p>
                  {variant && <p className="text-[13px] text-muted-foreground">{variant}</p>}
                  {issue && (
                    <p className="text-[13px] text-error" role="alert">
                      {issue.message}
                    </p>
                  )}
                </div>
                <span className="whitespace-nowrap text-[13px] font-semibold tabular-nums text-foreground">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        to="/cart"
        className="mt-4 inline-flex items-center gap-2 rounded-md text-[13px] font-semibold text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Pencil size={14} aria-hidden="true" /> Edit bag
      </Link>

      <CouponField />

      <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
        <SummaryRow
          label="Subtotal"
          value={totals ? formatPrice(totals.subtotal) : pending}
        />
        {totals && totals.estimatedTax > 0 && (
          <SummaryRow
            label="Export handling"
            value={formatPrice(totals.estimatedTax)}
          />
        )}
        {totals && totals.discount > 0 && (
          <SummaryRow
            label={coupon ? `Discount (${coupon.label})` : 'Discount'}
            value={`−${formatPrice(totals.discount)}`}
            className="text-success-hover"
          />
        )}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-border pt-4">
        <span className="text-[15px] font-semibold text-foreground">Total</span>
        <span className="whitespace-nowrap text-[22px] font-semibold tabular-nums text-foreground">
          {totals ? (
            formatPrice(totals.total)
          ) : (
            <AmountSkeleton className="h-7 w-28" />
          )}
        </span>
      </div>
    </>
  );
}

export interface PlaceOrderButtonProps {
  totalLabel: string | null;
  isSubmitting: boolean;
  disabled: boolean;
  hasIssues: boolean;
}

/** Submit button for the checkout form, with the single "no online payment" note below it. */
export function PlaceOrderButton({ totalLabel, isSubmitting, disabled, hasIssues }: PlaceOrderButtonProps) {
  return (
    <div className="flex flex-col gap-2">
      <Button
        type="submit"
        variant="primary"
        fullWidth
        loading={isSubmitting}
        disabled={disabled}
        className="h-[52px] rounded-md text-[15px] tracking-normal"
      >
        Place order{totalLabel ? ` · ${totalLabel}` : ''}
      </Button>
      {hasIssues ? (
        <p className="text-center text-[13px] text-error" role="alert">
          Some items need attention.{' '}
          <Link to="/cart" className="underline underline-offset-2">
            Review your bag
          </Link>
        </p>
      ) : (
        <p className="flex items-center justify-center gap-2 text-center text-[13px] text-muted-foreground">
          <ShieldCheck size={14} className="shrink-0" aria-hidden="true" />
          No online payment. We confirm every order personally.
        </p>
      )}
    </div>
  );
}

/** Desktop: sticky card with the summary and the Place order button. */
export default function OrderSummary(props: OrderSummaryProps & { placeOrder: PlaceOrderButtonProps }) {
  const { placeOrder, ...summary } = props;
  return (
    <section
      aria-labelledby="summary-heading"
      className="rounded-lg border border-border bg-white p-6"
    >
      <h2 id="summary-heading" className="mb-4 text-[15px] font-semibold text-foreground">
        Order summary
      </h2>
      <OrderSummaryContent {...summary} />
      <div className="mt-6">
        <PlaceOrderButton {...placeOrder} />
      </div>
    </section>
  );
}

/** Mobile: collapsible "Show order summary · total" bar at the top of the page. */
export function MobileOrderSummary(props: OrderSummaryProps & { totalLabel: string | null }) {
  const { totalLabel, ...summary } = props;
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-border bg-white">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-order-summary"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 rounded-lg px-4 py-4 text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="inline-flex items-center gap-2 font-semibold text-accent-text">
          {open ? 'Hide' : 'Show'} order summary
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={cn('transition-transform duration-150', open && 'rotate-180')}
          />
        </span>
        <span className="font-semibold tabular-nums text-foreground">
          {totalLabel ?? <AmountSkeleton className="w-20" />}
        </span>
      </button>
      {open && (
        <div id="mobile-order-summary" className="border-t border-border px-4 py-4">
          <OrderSummaryContent {...summary} />
        </div>
      )}
    </div>
  );
}
