import * as React from 'react';
import { useState } from 'react';
import { getRouteApi } from '@tanstack/react-router';
import { PackageSearch } from 'lucide-react';
import { useOrderLookup } from '@/queries/useOrderQueries';
import { useCurrency } from '@/hooks/useCurrency';
import { useBootstrap } from '@/queries/useStoreQueries';
import { ApiError, apiErrorMessage } from '@/lib/api';
import { validateNewsletterEmail } from '@/lib/validation';
import Button from '@/components/common/Button';
import { Input } from '@/components/ui/input';
import { FieldError, Label } from '@/components/ui/field';

export interface OrderStatusSearchParams {
  ref?: string;
}

const routeApi = getRouteApi('/order-status');

export default function OrderStatus() {
  const search = routeApi.useSearch();
  const { formatPrice } = useCurrency();
  const { paymentMethods } = useBootstrap();
  const lookup = useOrderLookup();
  const [reference, setReference] = useState(search.ref ?? '');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ reference?: string; email?: string }>({});

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = {
      reference: reference.trim() ? undefined : 'Enter your order reference.',
      email: validateNewsletterEmail(email.trim()) ?? undefined,
    };
    setErrors(next);
    if (next.reference || next.email) return;
    lookup.mutate({ reference: reference.trim().toUpperCase(), email: email.trim() });
  };

  const order = lookup.data?.order;
  const lookupError =
    lookup.error instanceof ApiError && lookup.error.status === 404
      ? 'We couldn’t find an order with that reference and email. Check both and try again.'
      : lookup.error
        ? apiErrorMessage(lookup.error)
        : null;

  return (
    <div className="container max-w-[640px] py-14 px-6 max-md:px-4">
      <div className="flex items-center gap-3 mb-2">
        <PackageSearch size={24} className="text-accent-text" aria-hidden="true" />
        <h1 className="font-display text-[1.75rem] text-foreground">Track your order</h1>
      </div>
      <p className="text-[0.875rem] text-muted-foreground mb-6">
        Enter the order reference from your confirmation and the email you ordered with.
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 mb-8">
        <div>
          <Label className="block mb-1" htmlFor="order-ref">Order reference</Label>
          <Input
            id="order-ref"
            value={reference}
            onChange={(e) => {
              setReference(e.target.value);
              setErrors((prev) => ({ ...prev, reference: undefined }));
            }}
            error={Boolean(errors.reference)}
            placeholder="e.g. KRISAL-2026-00012"
            autoComplete="off"
          />
          {errors.reference && <FieldError message={errors.reference} className="block mt-1" />}
        </div>
        <div>
          <Label className="block mb-1" htmlFor="order-email">Email</Label>
          <Input
            id="order-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={Boolean(errors.email)}
            placeholder="name@domain.com"
            autoComplete="email"
          />
          {errors.email && <FieldError message={errors.email} className="block mt-1" />}
        </div>
        <Button type="submit" variant="primary" loading={lookup.isPending} className="self-start">
          Find order
        </Button>
        {lookupError && (
          <p className="text-[0.84375rem] text-error" role="alert">
            {lookupError}
          </p>
        )}
      </form>

      {order && (
        <section
          aria-label="Order details"
          className="bg-card border border-border rounded-md p-5 text-[0.875rem]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono font-bold text-foreground">{order.orderReference}</span>
            <span className="text-success font-semibold">{order.status}</span>
          </div>
          <dl className="grid grid-cols-[140px_1fr] gap-y-1.5 text-muted-foreground mb-4">
            <dt>Placed</dt>
            <dd className="text-foreground">{new Date(order.createdAt).toLocaleDateString()}</dd>
            <dt>Payment</dt>
            <dd className="text-foreground">
              {paymentMethods.find((m) => m.id === order.paymentMethod)?.name ?? order.paymentMethod}{' '}
              · {order.paymentStatus}
            </dd>
            <dt>Deliver to</dt>
            <dd className="text-foreground">
              {order.shippingAddress.fullName}, {order.shippingAddress.city},{' '}
              {order.shippingAddress.country}
            </dd>
          </dl>
          <ul className="list-none p-0 m-0 flex flex-col gap-2 border-t border-border-subtle pt-3">
            {order.items.map((item) => (
              <li key={item.lineId} className="flex justify-between gap-4">
                <span className="text-foreground">
                  {item.quantity} × {item.product.name}
                </span>
                <span className="tabular-nums whitespace-nowrap">
                  {formatPrice(item.lineTotal, { currency: order.currency })}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between font-bold text-foreground border-t border-border mt-3 pt-3">
            <span>Total</span>
            <span className="tabular-nums">
              {formatPrice(order.totals.total, { currency: order.currency })}
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
