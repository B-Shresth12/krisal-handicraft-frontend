import * as React from 'react';
import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ShieldCheck, Tag } from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';
import { useToast } from '@/hooks/useToast';
import { orderService, SHIPPING_METHODS } from '@/services/orderService';
import Button from '@/components/common/Button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { ShippingMethodId } from '@/types/store';

export interface CartSummaryProps {
  subtotal?: number;
  shippingMethodId?: ShippingMethodId;
  showCheckoutButton?: boolean;
  onProceedToCheckout?: () => void;
  className?: string;
}

export default function CartSummary({
  subtotal = 0,
  shippingMethodId = 'standard',
  showCheckoutButton = true,
  onProceedToCheckout,
  className = '',
}: CartSummaryProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { formatPrice } = useCurrency();
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [discountLabel, setDiscountLabel] = useState('');

  const totals = orderService.calculateTotals(subtotal, shippingMethodId, appliedDiscount);

  const handleApplyPromo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (!code) return;

    if (code === 'KRISAL10' || code === 'MINDFUL10' || code === 'FULLMOON10') {
      const discountVal = Number((subtotal * 0.1).toFixed(2));
      setAppliedDiscount(discountVal);
      setDiscountLabel(`${code} (10% Off)`);
      showToast('Special coupon of 10% applied.');
      setPromoCode('');
    } else if (code === 'SAVE50') {
      const discountVal = 50;
      setAppliedDiscount(discountVal);
      setDiscountLabel(`SAVE50 (${formatPrice(50, { forceDecimals: false })} Gift)`);
      showToast(`Gift voucher of ${formatPrice(50, { forceDecimals: false })} applied.`);
      setPromoCode('');
    } else {
      showToast('Invalid coupon. Try KRISAL10 for 10% off.', 'error');
    }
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
          {formatPrice(totals.subtotal)}
        </span>
      </div>

      <div className="flex items-center justify-between mb-2 text-[0.875rem] text-muted-foreground">
        <span>Worldwide Courier</span>
        <span
          className={cn(
            'tabular-nums',
            totals.shipping === 0 ? 'text-success font-semibold' : 'text-foreground font-normal'
          )}
        >
          {totals.shipping === 0
            ? `Free (Over ${formatPrice(SHIPPING_METHODS.standard.freeThreshold, { forceDecimals: false })})`
            : formatPrice(totals.shipping)}
        </span>
      </div>

      <div className="flex items-center justify-between mb-2 text-[0.875rem] text-muted-foreground">
        <span>Export Handling</span>
        <span className="tabular-nums text-foreground">
          {totals.estimatedTax === 0 ? 'Included' : formatPrice(totals.estimatedTax)}
        </span>
      </div>

      {totals.discount > 0 && (
        <div className="flex items-center justify-between mb-2 text-[0.875rem] text-success font-semibold">
          <span>Community Discount ({discountLabel})</span>
          <span className="tabular-nums">-{formatPrice(totals.discount)}</span>
        </div>
      )}

      {/* Final Total */}
      <div className="flex items-center justify-between text-[1.0625rem] font-bold text-foreground pt-2.5 mt-2.5 border-t border-border mb-4">
        <span>Estimated Total</span>
        <span className="font-sans font-bold text-foreground tabular-nums text-[1.1875rem]">
          {formatPrice(totals.total)}
        </span>
      </div>

      {/* Promo Code Input */}
      <form onSubmit={handleApplyPromo} className="mb-4">
        <div className="flex gap-1.5">
          <Input
            type="text"
            placeholder="Coupon code (try KRISAL10)"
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
          disabled={subtotal <= 0}
        >
          Proceed to Checkout
        </Button>
      )}

      <div className="flex items-center justify-center gap-1.5 mt-3.5 text-[0.75rem] text-muted-subtle">
        <ShieldCheck size={14} className="text-accent-text shrink-0" />
        <span>Protective artisan cushioning &amp; insured transit</span>
      </div>
    </div>
  );
}
