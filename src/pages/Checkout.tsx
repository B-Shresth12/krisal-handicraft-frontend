import * as React from 'react';
import { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { CheckCircle2, Copy, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import { useToast } from '@/hooks/useToast';
import { orderService } from '@/services/orderService';
import { useBootstrap } from '@/queries/useStoreQueries';
import { ApiError, apiErrorMessage } from '@/lib/api';
import { STORAGE_KEYS } from '@/utils/storage';
import {
  validateCheckoutField,
  validateCheckoutForm,
  type CheckoutFieldName,
  type CheckoutFormErrors,
  type CheckoutFormValues,
} from '@/lib/validation';
import Button from '@/components/common/Button';
import IconButton from '@/components/common/IconButton';
import EmptyState from '@/components/common/EmptyState';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CheckoutFooter, CheckoutHeader } from '@/components/checkout/CheckoutHeader';
import ContactDeliveryForm from '@/components/checkout/ContactDeliveryForm';
import PaymentMethod from '@/components/checkout/PaymentMethod';
import BillingToggle from '@/components/checkout/BillingToggle';
import OrderSummary, {
  MobileOrderSummary,
  PlaceOrderButton,
} from '@/components/checkout/OrderSummary';
import type { CheckoutFormBindings } from '@/components/checkout/CheckoutField';
import type { Order, OrderRequest } from '@/types/store';

const INITIAL_CHECKOUT_VALUES: CheckoutFormValues = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  province: 'Bagmati Province',
  postalCode: '',
  country: 'Nepal',
  orderNotes: '',
  useShippingForBilling: true,
  billingFullName: '',
  billingAddress: '',
  billingCity: '',
  billingProvince: '',
  billingPostalCode: '',
  billingCountry: 'Nepal',
  paymentMethod: 'cod',
};

/** Nepal's provinces are a select, so one is always chosen; elsewhere it is typed. */
function defaultProvince(country: string): string {
  return country === 'Nepal' ? INITIAL_CHECKOUT_VALUES.province : '';
}

/** Form draft kept for the browser tab, so "Edit bag" and back doesn't lose typed details. */
function loadDraft(country: string): CheckoutFormValues {
  const initial = {
    ...INITIAL_CHECKOUT_VALUES,
    country,
    province: defaultProvince(country),
    billingCountry: country,
  };
  try {
    const saved = sessionStorage.getItem(STORAGE_KEYS.CHECKOUT_DRAFT);
    return saved ? { ...initial, ...JSON.parse(saved) } : initial;
  } catch {
    return initial;
  }
}

function saveDraft(values: CheckoutFormValues | null) {
  try {
    if (values) sessionStorage.setItem(STORAGE_KEYS.CHECKOUT_DRAFT, JSON.stringify(values));
    else sessionStorage.removeItem(STORAGE_KEYS.CHECKOUT_DRAFT);
  } catch {
    // Storage unavailable (private mode quota): the draft just isn't kept.
  }
}

/** API 422 keys (dot paths) → checkout form fields. */
function toFormField(apiKey: string): CheckoutFieldName | null {
  const [scope, field] = apiKey.split('.');
  if (scope === 'shippingAddress' && field && field in INITIAL_CHECKOUT_VALUES) {
    return field as CheckoutFieldName;
  }
  if (scope === 'billingAddress' && field) {
    const billingField = `billing${field[0].toUpperCase()}${field.slice(1)}`;
    if (billingField in INITIAL_CHECKOUT_VALUES) return billingField as CheckoutFieldName;
  }
  if (apiKey === 'paymentMethod') return apiKey;
  return null;
}

const FIELD_INPUT_IDS: Partial<Record<CheckoutFieldName, string>> = {
  fullName: 'ship-fullname',
  email: 'ship-email',
  phone: 'ship-phone',
  country: 'ship-country',
  address: 'ship-address',
  city: 'ship-city',
  province: 'ship-province',
  postalCode: 'ship-postal',
  orderNotes: 'ship-notes',
  billingFullName: 'billing-fullname',
  billingAddress: 'billing-address',
  billingCity: 'billing-city',
  billingPostalCode: 'billing-postal',
  billingProvince: 'billing-province',
  billingCountry: 'billing-country',
};

interface CheckoutFormState {
  values: CheckoutFormValues;
  errors: CheckoutFormErrors;
  touched: Partial<Record<CheckoutFieldName, boolean>>;
  isSubmitting: boolean;
}

type CheckoutAction =
  | {
      type: 'SET_FIELD';
      field: CheckoutFieldName;
      value: CheckoutFormValues[CheckoutFieldName];
    }
  | { type: 'BLUR_FIELD'; field: CheckoutFieldName }
  | { type: 'SET_ERRORS'; errors: CheckoutFormErrors }
  | { type: 'SET_SUBMITTING'; isSubmitting: boolean };

function checkoutReducer(state: CheckoutFormState, action: CheckoutAction): CheckoutFormState {
  switch (action.type) {
    case 'SET_FIELD': {
      const nextValues = {
        ...state.values,
        [action.field]: action.value,
      } as CheckoutFormValues;

      const nextErrors = { ...state.errors };
      if (action.field === 'country') {
        // The old country's province and postal code can't be right any more.
        nextValues.province = defaultProvince(nextValues.country);
        nextValues.postalCode = '';
        delete nextErrors.province;
        delete nextErrors.postalCode;
      }
      if (state.touched[action.field] || nextErrors[action.field]) {
        const err = validateCheckoutField(action.field, nextValues);
        if (err) {
          nextErrors[action.field] = err;
        } else {
          delete nextErrors[action.field];
        }
      }

      if (action.field === 'useShippingForBilling' && action.value === true) {
        delete nextErrors.billingFullName;
        delete nextErrors.billingAddress;
        delete nextErrors.billingCity;
      }

      return {
        ...state,
        values: nextValues,
        errors: nextErrors,
      };
    }

    case 'BLUR_FIELD': {
      const err = validateCheckoutField(action.field, state.values);
      const nextErrors = { ...state.errors };
      if (err) {
        nextErrors[action.field] = err;
      } else {
        delete nextErrors[action.field];
      }
      return {
        ...state,
        touched: { ...state.touched, [action.field]: true },
        errors: nextErrors,
      };
    }

    case 'SET_ERRORS':
      return {
        ...state,
        errors: action.errors,
      };

    case 'SET_SUBMITTING':
      return {
        ...state,
        isSubmitting: action.isSubmitting,
      };
  }
}

export default function Checkout() {
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();
  const { showToast } = useToast();
  const { paymentMethods, countries, currency } = useBootstrap();

  const [orderConfirmation, setOrderConfirmation] = useState<Order | null>(null);
  // One key per checkout attempt: a retried submit replays the original order instead of duplicating it.
  const idempotencyKey = useRef(crypto.randomUUID());

  const [state, dispatch] = useReducer(checkoutReducer, null, (): CheckoutFormState => ({
    values: loadDraft(
      countries[currency.detectedCountry ?? ''] ?? INITIAL_CHECKOUT_VALUES.country
    ),
    errors: {},
    touched: {},
    isSubmitting: false,
  }));

  const { errors, isSubmitting } = state;
  const eligibleMethods = paymentMethods.filter(
    (m) => (m.region === 'nepal') === (state.values.country === 'Nepal')
  );
  // A method picked for another country falls back to the first one that serves this country.
  const paymentMethod =
    eligibleMethods.find((m) => m.id === state.values.paymentMethod) ?? eligibleMethods[0];
  const values = {
    ...state.values,
    paymentMethod: paymentMethod?.id ?? state.values.paymentMethod,
  };
  const { cartLines, items, totals, couponCode, coupon, issues, isPricing, clearCart } =
    useCart();

  // Wait for re-pricing, so an order can't go out before a just-applied coupon is confirmed.
  const canPlaceOrder = Boolean(totals) && issues.length === 0 && !isPricing;
  const orderPlaced = orderConfirmation !== null;

  useEffect(() => {
    if (!orderPlaced) saveDraft(state.values);
  }, [state.values, orderPlaced]);

  if (cartLines.length === 0 && !orderConfirmation) {
    return (
      <CheckoutShell>
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Add a piece from the catalog to check out."
          actionLabel="Browse the catalog"
          actionTo="/shop"
        />
      </CheckoutShell>
    );
  }

  const handleFieldChange = <K extends CheckoutFieldName>(
    field: K,
    value: CheckoutFormValues[K]
  ) => {
    dispatch({ type: 'SET_FIELD', field, value });
  };

  const handleFieldBlur = (field: CheckoutFieldName) => {
    dispatch({ type: 'BLUR_FIELD', field });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validation = validateCheckoutForm(values);
    if (!validation.valid) {
      dispatch({ type: 'SET_ERRORS', errors: validation.errors });
      if (validation.firstInvalidField) {
        const targetId = FIELD_INPUT_IDS[validation.firstInvalidField];
        if (targetId) {
          const el = document.getElementById(targetId);
          el?.focus();
        }
      }
      return;
    }

    dispatch({ type: 'SET_SUBMITTING', isSubmitting: true });
    const request: OrderRequest = {
      items: cartLines.map(({ productId, color, size, quantity }) => ({
        productId,
        color,
        size,
        quantity,
      })),
      couponCode: coupon ? couponCode : undefined,
      paymentMethod: values.paymentMethod,
      shippingAddress: {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        city: values.city.trim(),
        province: values.province,
        postalCode: values.postalCode.trim(),
        country: values.country,
        orderNotes: values.orderNotes.trim() || undefined,
      },
      useShippingForBilling: values.useShippingForBilling,
      billingAddress: values.useShippingForBilling
        ? null
        : {
            fullName: values.billingFullName.trim(),
            address: values.billingAddress.trim(),
            city: values.billingCity.trim(),
            province: values.billingProvince,
            postalCode: values.billingPostalCode.trim(),
            country: values.billingCountry,
          },
    };

    try {
      const result = await orderService.submitOrder(request, idempotencyKey.current);
      setOrderConfirmation(result.order);
      saveDraft(null);
      clearCart();
      idempotencyKey.current = crypto.randomUUID();
      showToast('Order placed successfully!');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Stock or options changed since the cart was priced; the cart page shows each line's issue.
        showToast(err.body.issues?.[0]?.message ?? err.message, 'error');
        void navigate({ to: '/cart' });
      } else if (err instanceof ApiError && err.status === 422 && err.body.errors) {
        const fieldErrors: CheckoutFormErrors = {};
        let otherMessage: string | null = null;
        for (const [key, messages] of Object.entries(err.body.errors)) {
          const field = toFormField(key);
          if (field) fieldErrors[field] = messages[0];
          else otherMessage ??= messages[0];
        }
        dispatch({ type: 'SET_ERRORS', errors: fieldErrors });
        showToast(otherMessage ?? 'Please correct the highlighted fields.', 'error');
        const firstField = Object.keys(fieldErrors)[0] as CheckoutFieldName | undefined;
        const targetId = firstField && FIELD_INPUT_IDS[firstField];
        if (targetId) document.getElementById(targetId)?.focus();
      } else {
        showToast(apiErrorMessage(err), 'error');
      }
    } finally {
      dispatch({ type: 'SET_SUBMITTING', isSubmitting: false });
    }
  };

  const copyOrderRef = () => {
    if (orderConfirmation?.orderReference) {
      void navigator.clipboard.writeText(orderConfirmation.orderReference);
      showToast('Order reference copied to clipboard');
    }
  };

  const handleCloseConfirmation = () => {
    setOrderConfirmation(null);
    void navigate({ to: '/shop' });
  };

  const formBindings: CheckoutFormBindings = {
    values,
    errors,
    onFieldChange: handleFieldChange,
    onFieldBlur: handleFieldBlur,
  };
  const summaryProps = { items, lineCount: cartLines.length, issues, totals, coupon };
  const totalLabel = totals ? formatPrice(totals.total) : null;
  const placeOrder = {
    totalLabel,
    isSubmitting,
    disabled: !canPlaceOrder,
    hasIssues: issues.length > 0,
  };

  return (
    <CheckoutShell>
      <h1 className="mb-6 font-display text-[22px] font-semibold text-foreground lglayout:text-[28px]">
        Checkout
      </h1>

      <div className="mb-4 lglayout:hidden">
        <MobileOrderSummary {...summaryProps} totalLabel={totalLabel} />
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="grid items-start gap-6 lglayout:grid-cols-[minmax(0,62fr)_minmax(0,38fr)]">
          {/* One card, two sections */}
          <div className="divide-y divide-border rounded-lg border border-border bg-white">
            <section aria-labelledby="contact-heading" className="p-6 max-md:p-4">
              <ContactDeliveryForm {...formBindings} />
            </section>

            <section aria-labelledby="payment-heading" className="flex flex-col gap-6 p-6 max-md:p-4">
              <PaymentMethod
                methods={eligibleMethods}
                value={values.paymentMethod}
                fieldError={errors.paymentMethod}
                onChange={(id) => handleFieldChange('paymentMethod', id)}
              />
              <BillingToggle {...formBindings} />
            </section>
          </div>

          {/* Desktop summary; on mobile the summary collapses at the top and the button is pinned */}
          <aside className="hidden lglayout:sticky lglayout:top-6 lglayout:block">
            <OrderSummary {...summaryProps} placeOrder={placeOrder} />
          </aside>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white px-4 py-2 lglayout:hidden">
          <PlaceOrderButton {...placeOrder} />
        </div>
      </form>

      {/* Order Confirmation Dialog */}
      <Dialog
        open={Boolean(orderConfirmation)}
        onOpenChange={(open) => {
          if (!open) handleCloseConfirmation();
        }}
      >
        <DialogContent>
          {orderConfirmation && (
            <>
              <DialogHeader>
                <div className="w-14 h-14 rounded-full bg-info-subtle border border-info text-info inline-flex items-center justify-center mb-3 mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <DialogTitle>Order Placed Successfully</DialogTitle>
                <DialogDescription>
                  Thank you for ordering from Krisal Handicraft. A confirmation has been recorded
                  under the reference below.
                </DialogDescription>
              </DialogHeader>

              {/* Reference Box */}
              <div className="bg-secondary border border-border rounded-sm px-[18px] py-3.5 flex items-center justify-between mb-[18px]">
                <div>
                  <span className="text-[0.6875rem] tracking-[0.08em] uppercase text-muted-foreground">
                    Order Reference
                  </span>
                  <div className="font-mono text-[1.0625rem] text-foreground font-bold">
                    {orderConfirmation.orderReference}
                  </div>
                </div>

                <IconButton onClick={copyOrderRef} ariaLabel="Copy Reference">
                  <Copy size={16} />
                </IconButton>
              </div>

              {/* Order Details Receipt */}
              <div className="text-[0.84375rem] mb-[18px] border-t border-border-subtle pt-3.5">
                <div className="flex items-center justify-between mb-2 text-muted-foreground">
                  <span>Status</span>
                  <span className="text-success font-semibold">{orderConfirmation.status}</span>
                </div>
                <div className="flex items-center justify-between mb-2 text-muted-foreground">
                  <span>Payment Method</span>
                  <span className="text-foreground">
                    {paymentMethods.find((m) => m.id === orderConfirmation.paymentMethod)?.name ??
                      orderConfirmation.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-2 text-muted-foreground">
                  <span>Recipient</span>
                  <span className="text-foreground">
                    {orderConfirmation.shippingAddress?.fullName}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-2 text-muted-foreground">
                  <span>Destination</span>
                  <span className="text-foreground">
                    {orderConfirmation.shippingAddress?.city},{' '}
                    {orderConfirmation.shippingAddress?.country}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[1.0625rem] font-bold text-foreground pt-2.5 mt-2.5 border-t border-border">
                  <span>Total Amount</span>
                  <span className="font-sans font-bold text-foreground tabular-nums">
                    {formatPrice(orderConfirmation.totals.total, { currency: orderConfirmation.currency })}
                  </span>
                </div>
              </div>

              <div className="bg-secondary border border-border rounded-sm px-3.5 py-2.5 text-[0.75rem] text-muted-foreground mb-5 leading-relaxed">
                {orderConfirmation.message}
              </div>

              <p className="text-[0.8125rem] text-muted-foreground mb-4 text-center">
                Keep your reference to{' '}
                <Link
                  to="/order-status"
                  search={{ ref: orderConfirmation.orderReference }}
                  className="font-semibold text-accent-text hover:underline"
                >
                  track this order
                </Link>
                .
              </p>

              <Button
                variant="primary"
                fullWidth
                size="lg"
                onClick={handleCloseConfirmation}
              >
                Return to Catalog <ArrowRight size={15} />
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </CheckoutShell>
  );
}

/** Checkout layout: minimal header and footer, beige page, 1100px content column. */
function CheckoutShell({ children }: { children: React.ReactNode }) {
  return (
    // Bottom padding on mobile keeps the footer clear of the pinned Place order bar.
    <div className="flex min-h-screen flex-col bg-secondary pb-28 lglayout:pb-0">
      <CheckoutHeader />
      <div className="mx-auto w-full max-w-[1100px] flex-1 px-4 pb-12 pt-6">
        {children}
      </div>
      <CheckoutFooter />
    </div>
  );
}
