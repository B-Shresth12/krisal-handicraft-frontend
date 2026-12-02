import * as React from 'react';
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ShieldCheck, Tag, X } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import { useFreeShippingThreshold } from '@/hooks/useFreeShipping';
import Button from '@/components/common/Button';
import { AmountSkeleton } from '@/components/common/LoadingState';
import { Input } from '@/components/ui/input';
import { FieldError } from '@/components/ui/field';
import { cn } from '@/lib/utils';

export interface CartSummaryProps {
  showCheckoutButton?: boolean;
  onProceedToCheckout?: () => void;
  className?: string;
}

export default function CartSummary({
  showCheckoutButton = true,
  onProceedToCheckout,
  className = '',
}: CartSummaryProps) {
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();
  const freeShippingThreshold = useFreeShippingThreshold();
  const { totals, totalsNpr, couponCode, coupon, couponError, issues, applyCoupon, removeCoupon } =
    useCart();
  const [promoCode, setPromoCode] = useState('');

  const handleApplyPromo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    applyCoupon(promoCode);
    setPromoCode('');
  };

  const handleCheckout = () => {
    if (onProceedToCheckout) {
      onProceedToCheckout();
    } else {
      void navigate({ to: '/checkout' });
    }
  };

  return (
    <div
      className={cn(
        'bg-card border border-border rounded-md p-5 shadow-sm',
        className
      )}
    >
      <h3 className="font-sans text-[0.9375rem] tracking-[0.04em] uppercase font-bold text-foreground mb-4 pb-2.5 border-b border-border-subtle">
        Order Summary
      </h3>

      <div className="flex items-center justify-between mb-2 text-[0.875rem] text-muted-foreground">
        <span>Items Subtotal</span>
        <span className="tabular-nums text-foreground font-semibold">
          {totals ? formatPrice(totals.subtotal, { npr: totalsNpr?.subtotal }) : <AmountSkeleton />}
        </span>
      </div>

      <div className="flex items-center justify-between mb-2 text-[0.875rem] text-muted-foreground">
        <span>Worldwide Courier</span>
        <span
          className={cn(
            'tabular-nums',
            totals?.shipping === 0 ? 'text-success font-semibold' : 'text-foreground font-normal'
          )}
        >
          {!totals
            ? <AmountSkeleton />
            : totals.shipping === 0
              ? `Free${freeShippingThreshold ? ` (Over ${freeShippingThreshold})` : ''}`
              : formatPrice(totals.shipping, { npr: totalsNpr?.shipping })}
        </span>
      </div>

      <div className="flex items-center justify-between mb-2 text-[0.875rem] text-muted-foreground">
        <span>Export Handling</span>
        <span className="tabular-nums text-foreground">
          {!totals?.estimatedTax
            ? 'Included'
            : formatPrice(totals.estimatedTax, { npr: totalsNpr?.estimatedTax })}
        </span>
      </div>

      {totals && totals.discount > 0 && (
        <div className="flex items-center justify-between mb-2 text-[0.875rem] text-success font-semibold">
          <span>Community Discount{coupon ? ` (${coupon.label})` : ''}</span>
          <span className="tabular-nums">
            -{formatPrice(totals.discount, { npr: totalsNpr?.discount })}
          </span>
        </div>
      )}

      {/* Final Total */}
      <div className="flex items-center justify-between text-[1.0625rem] font-bold text-foreground pt-2.5 mt-2.5 border-t border-border mb-4">
        <span>Estimated Total</span>
        <span className="font-sans font-bold text-foreground tabular-nums text-[1.1875rem]">
          {totals ? (
            formatPrice(totals.total, { npr: totalsNpr?.total })
          ) : (
            <AmountSkeleton className="h-6 w-24" />
          )}
        </span>
      </div>

      {/* Promo Code Input */}
      {couponCode && (coupon || couponError) && (
        <div className="flex items-center justify-between gap-2 mb-2 text-[0.8125rem]">
          {coupon ? (
            <span className="text-success font-semibold">Coupon {coupon.label} applied</span>
          ) : (
            <FieldError message={couponError ?? undefined} />
          )}
          <button
            type="button"
            onClick={removeCoupon}
            className="text-muted-subtle hover:text-foreground"
            aria-label={`Remove coupon ${couponCode}`}
          >
            <X size={14} />
          </button>
        </div>
      )}
      <form onSubmit={handleApplyPromo} className="mb-4">
        <div className="flex gap-1.5">
          <Input
            type="text"
            placeholder="Coupon code"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            inputSize="sm"
            className="flex-1"
            aria-label="Promotional coupon code"
          />
          <Button type="submit" variant="secondary" size="sm" className="px-3 py-[7px]">
            <Tag size={13} /> Apply
          </Button>
        </div>
      </form>

      {/* Checkout Action */}
      {showCheckoutButton && (
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={handleCheckout}
          disabled={!totals || issues.length > 0}
        >
          Proceed to Checkout
        </Button>
      )}

      {showCheckoutButton && issues.length > 0 && (
        <p className="text-[0.75rem] text-error mt-2 text-center" role="alert">
          Please resolve the highlighted items before checking out.
        </p>
      )}

      <div className="flex items-center justify-center gap-1.5 mt-3.5 text-[0.75rem] text-muted-subtle">
        <ShieldCheck size={14} className="text-accent-text shrink-0" />
        <span>Protective artisan cushioning &amp; insured transit</span>
      </div>
    </div>
  );
}
