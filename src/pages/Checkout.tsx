import * as React from 'react';
import { useReducer, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  Building,
  Banknote,
  Copy,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import { useToast } from '@/hooks/useToast';
import {
  orderService,
  SHIPPING_METHODS,
  PAYMENT_METHODS,
} from '@/services/orderService';
import {
  validateCheckoutField,
  validateCheckoutForm,
  type CheckoutFieldName,
  type CheckoutFormErrors,
  type CheckoutFormValues,
} from '@/lib/validation';
import { cn } from '@/lib/utils';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import IconButton from '@/components/common/IconButton';
import EmptyState from '@/components/common/EmptyState';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { DemoOrder, OrderPayload, PaymentMethodId, ShippingMethodId } from '@/types/store';

const PROVINCES = [
  { value: 'Bagmati Province', label: 'Bagmati Province' },
  { value: 'Gandaki Province', label: 'Gandaki Province' },
  { value: 'Koshi Province', label: 'Koshi Province' },
  { value: 'Madhesh Province', label: 'Madhesh Province' },
  { value: 'Lumbini Province', label: 'Lumbini Province' },
  { value: 'Karnali Province', label: 'Karnali Province' },
  { value: 'Sudurpashchim Province', label: 'Sudurpashchim Province' },
];

const INITIAL_CHECKOUT_VALUES: CheckoutFormValues = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: 'Kathmandu',
  province: 'Bagmati Province',
  postalCode: '44600',
  country: 'Nepal',
  orderNotes: '',
  useShippingForBilling: true,
  billingFullName: '',
  billingAddress: '',
  billingCity: 'Kathmandu',
  billingProvince: 'Bagmati Province',
  billingPostalCode: '44600',
  billingCountry: 'Nepal',
  deliveryMethod: 'standard',
  paymentMethod: 'cod',
  simCardName: '',
  simCardNumber: '',
  simCardExpiry: '',
};

const FIELD_INPUT_IDS: Partial<Record<CheckoutFieldName, string>> = {
  fullName: 'ship-fullname',
  email: 'ship-email',
  phone: 'ship-phone',
  country: 'ship-country',
  address: 'ship-address',
  city: 'ship-city',
  province: 'ship-province',
  orderNotes: 'ship-notes',
  billingFullName: 'billing-fullname',
  billingAddress: 'billing-address',
  billingCity: 'billing-city',
  billingPostalCode: 'billing-postal',
  simCardName: 'sim-card-name',
  simCardNumber: 'sim-card-number',
  simCardExpiry: 'sim-card-expiry',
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

      if (action.field === 'paymentMethod' && action.value !== 'card') {
        delete nextErrors.simCardName;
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
  const { items, subtotal, clearCart } = useCart();
  const { formatPrice } = useCurrency();
  const { showToast } = useToast();

  const [orderConfirmation, setOrderConfirmation] = useState<DemoOrder | null>(null);

  const [state, dispatch] = useReducer(checkoutReducer, {
    values: INITIAL_CHECKOUT_VALUES,
    errors: {},
    touched: {},
    isSubmitting: false,
  });

  const { values, errors, isSubmitting } = state;
  const orderTotals = orderService.calculateTotals(subtotal, values.deliveryMethod, 0);

  if (items.length === 0 && !orderConfirmation) {
    return (
      <div className="container py-16 px-6 max-md:px-4">
        <Breadcrumbs items={[{ label: 'Checkout' }]} />
        <EmptyState
          icon={ShoppingBag}
          title="No Items in Checkout"
          description="Your bag is currently empty. Please select products from our catalog first."
          actionLabel="Return to Catalog"
          actionTo="/shop"
        />
      </div>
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
    try {
      const payload: OrderPayload = {
        items,
        totals: orderTotals,
        shippingAddress: {
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          address: values.address,
          city: values.city,
          province: values.province,
          postalCode: values.postalCode,
          country: values.country,
          orderNotes: values.orderNotes,
        },
        billingAddress: values.useShippingForBilling
          ? {
              fullName: values.fullName,
              address: values.address,
              city: values.city,
              province: values.province,
              postalCode: values.postalCode,
              country: values.country,
            }
          : {
              fullName: values.billingFullName || '',
              address: values.billingAddress || '',
              city: values.billingCity || '',
              province: values.billingProvince || '',
              postalCode: values.billingPostalCode || '',
              country: values.billingCountry || '',
            },
        deliveryMethod: values.deliveryMethod,
        paymentMethod: values.paymentMethod,
      };

      const result = await orderService.createOrder(payload);
      setOrderConfirmation(result);
      clearCart();
      showToast('Simulated order placed successfully!');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not place order';
      showToast(message, 'error');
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

  return (
    <div className="container pt-8 pb-16">
      <Breadcrumbs
        items={[
          { label: 'Shop', href: '/shop' },
          { label: 'Cart', href: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <div className="mb-7">
        <h1 className="font-display text-[2rem] mb-1.5">Checkout &amp; Dispatch</h1>
        <p className="text-muted-foreground text-[0.875rem]">
          Complete your delivery details below. Orders over{' '}
          {formatPrice(SHIPPING_METHODS.standard.freeThreshold, { forceDecimals: false })} ship
          free worldwide from Kathmandu.
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="grid grid-cols-[1.6fr_1.1fr] gap-12 items-start max-lglayout:grid-cols-1 max-lglayout:gap-8">
          {/* Left Column: Checkout Steps */}
          <div className="flex flex-col gap-6">
            {/* Step 1: Delivery Address */}
            <section
              className="bg-card border border-border rounded-md p-6 shadow-sm max-md:p-5"
              aria-labelledby="shipping-heading"
            >
              <h2
                id="shipping-heading"
                className="font-sans text-[1rem] font-semibold tracking-[0.02em] text-foreground mb-5 pb-3 border-b border-border-subtle flex items-center gap-3"
              >
                <span className="w-[26px] h-[26px] rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center text-[0.75rem] font-bold shrink-0">
                  1
                </span>
                <span>Shipping Destination</span>
              </h2>

              <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1 max-md:gap-0">
                <Field className="mb-4">
                  <FieldLabel htmlFor="ship-fullname">Full Recipient Name *</FieldLabel>
                  <Input
                    id="ship-fullname"
                    type="text"
                    placeholder="e.g. Bijay Shrestha"
                    value={values.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    onBlur={() => handleFieldBlur('fullName')}
                    error={Boolean(errors.fullName)}
                  />
                  <FieldError message={errors.fullName} />
                </Field>

                <Field className="mb-4">
                  <FieldLabel htmlFor="ship-email">Email Notification Address *</FieldLabel>
                  <Input
                    id="ship-email"
                    type="email"
                    placeholder="name@domain.com"
                    value={values.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    onBlur={() => handleFieldBlur('email')}
                    error={Boolean(errors.email)}
                  />
                  <FieldError message={errors.email} />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1 max-md:gap-0">
                <Field className="mb-4">
                  <FieldLabel htmlFor="ship-phone">
                    Mobile Phone (Courier SMS &amp; Call) *
                  </FieldLabel>
                  <Input
                    id="ship-phone"
                    type="tel"
                    placeholder="98XXXXXXXX"
                    value={values.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    onBlur={() => handleFieldBlur('phone')}
                    error={Boolean(errors.phone)}
                  />
                  <FieldError message={errors.phone} />
                </Field>

                <Field className="mb-4">
                  <FieldLabel htmlFor="ship-country">Country</FieldLabel>
                  <Input
                    id="ship-country"
                    type="text"
                    value={values.country}
                    readOnly
                  />
                </Field>
              </div>

              <Field className="mb-4">
                <FieldLabel htmlFor="ship-address">Street Address &amp; Residence *</FieldLabel>
                <Input
                  id="ship-address"
                  type="text"
                  placeholder="Street, Building, Apartment or Landmark"
                  value={values.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  onBlur={() => handleFieldBlur('address')}
                  error={Boolean(errors.address)}
                />
                <FieldError message={errors.address} />
              </Field>

              <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1 max-md:gap-0">
                <Field className="mb-4">
                  <FieldLabel htmlFor="ship-city">City / Municipality *</FieldLabel>
                  <Input
                    id="ship-city"
                    type="text"
                    placeholder="Kathmandu / Lalitpur / Pokhara"
                    value={values.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    onBlur={() => handleFieldBlur('city')}
                    error={Boolean(errors.city)}
                  />
                  <FieldError message={errors.city} />
                </Field>

                <Field className="mb-4">
                  <FieldLabel htmlFor="ship-province">Province / State</FieldLabel>
                  <Select
                    value={values.province}
                    items={PROVINCES}
                    onValueChange={(val) => {
                      if (val) handleFieldChange('province', val);
                    }}
                  >
                    <SelectTrigger
                      id="ship-province"
                      className="w-full px-3 py-[10px] text-[0.875rem]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROVINCES.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <Field className="mt-2 mb-0">
                <FieldLabel htmlFor="ship-notes">
                  Delivery Notes or Landmark (Optional)
                </FieldLabel>
                <Textarea
                  id="ship-notes"
                  rows={2}
                  placeholder="Special instructions for courier, landmark, or gate code..."
                  value={values.orderNotes}
                  onChange={(e) => handleFieldChange('orderNotes', e.target.value)}
                  onBlur={() => handleFieldBlur('orderNotes')}
                  error={Boolean(errors.orderNotes)}
                />
                <FieldError message={errors.orderNotes} />
              </Field>
            </section>

            {/* Step 2: Delivery Courier Method */}
            <section
              className="bg-card border border-border rounded-md p-6 shadow-sm max-md:p-5"
              aria-labelledby="delivery-heading"
            >
              <h2
                id="delivery-heading"
                className="font-sans text-[1rem] font-semibold tracking-[0.02em] text-foreground mb-5 pb-3 border-b border-border-subtle flex items-center gap-3"
              >
                <span className="w-[26px] h-[26px] rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center text-[0.75rem] font-bold shrink-0">
                  2
                </span>
                <span>Courier Service Option</span>
              </h2>

              <RadioGroup
                value={values.deliveryMethod}
                onValueChange={(val) => {
                  if (val === 'standard' || val === 'express') {
                    handleFieldChange('deliveryMethod', val as ShippingMethodId);
                  }
                }}
                className="gap-3"
              >
                <label
                  className={cn(
                    'flex items-center justify-between gap-4 p-4 border rounded-sm cursor-pointer transition-all duration-150 bg-white hover:border-border-strong',
                    values.deliveryMethod === 'standard'
                      ? 'border-accent-hover bg-accent-subtle'
                      : 'border-border'
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <RadioGroupItem value="standard" />
                    <div>
                      <div className="font-semibold text-[0.875rem]">
                        {SHIPPING_METHODS.standard.name}
                      </div>
                      <div className="text-[0.75rem] text-muted-foreground">
                        Estimated {SHIPPING_METHODS.standard.deliveryTime}
                      </div>
                    </div>
                  </div>
                  <div
                    className={cn(
                      'font-semibold text-[0.875rem] tabular-nums',
                      subtotal >= SHIPPING_METHODS.standard.freeThreshold
                        ? 'text-success'
                        : 'text-foreground'
                    )}
                  >
                    {subtotal >= SHIPPING_METHODS.standard.freeThreshold
                      ? 'Free'
                      : formatPrice(SHIPPING_METHODS.standard.price)}
                  </div>
                </label>

                <label
                  className={cn(
                    'flex items-center justify-between gap-4 p-4 border rounded-sm cursor-pointer transition-all duration-150 bg-white hover:border-border-strong',
                    values.deliveryMethod === 'express'
                      ? 'border-accent-hover bg-accent-subtle'
                      : 'border-border'
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <RadioGroupItem value="express" />
                    <div>
                      <div className="font-semibold text-[0.875rem]">
                        {SHIPPING_METHODS.express.name}
                      </div>
                      <div className="text-[0.75rem] text-muted-foreground">
                        Direct priority dispatch within {SHIPPING_METHODS.express.deliveryTime}
                      </div>
                    </div>
                  </div>
                  <div className="font-semibold text-[0.875rem] tabular-nums text-foreground">
                    {subtotal >= SHIPPING_METHODS.express.freeThreshold
                      ? 'Free'
                      : formatPrice(SHIPPING_METHODS.express.price)}
                  </div>
                </label>
              </RadioGroup>
            </section>

            {/* Step 3: Billing Address Choice */}
            <section
              className="bg-card border border-border rounded-md p-6 shadow-sm max-md:p-5"
              aria-labelledby="billing-heading"
            >
              <h2
                id="billing-heading"
                className="font-sans text-[1rem] font-semibold tracking-[0.02em] text-foreground mb-5 pb-3 border-b border-border-subtle flex items-center gap-3"
              >
                <span className="w-[26px] h-[26px] rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center text-[0.75rem] font-bold shrink-0">
                  3
                </span>
                <span>Billing Information</span>
              </h2>

              <label className="inline-flex items-center gap-2.5 cursor-pointer mb-4">
                <Checkbox
                  checked={values.useShippingForBilling}
                  onCheckedChange={(checked) =>
                    handleFieldChange('useShippingForBilling', Boolean(checked))
                  }
                />
                <span className="text-[0.875rem] text-foreground">
                  Use shipping destination as billing address
                </span>
              </label>

              {!values.useShippingForBilling && (
                <div className="pt-4 border-t border-border-subtle">
                  <Field className="mb-4">
                    <FieldLabel htmlFor="billing-fullname">Billing Full Name *</FieldLabel>
                    <Input
                      id="billing-fullname"
                      type="text"
                      value={values.billingFullName}
                      onChange={(e) => handleFieldChange('billingFullName', e.target.value)}
                      onBlur={() => handleFieldBlur('billingFullName')}
                      error={Boolean(errors.billingFullName)}
                    />
                    <FieldError message={errors.billingFullName} />
                  </Field>

                  <Field className="mb-4">
                    <FieldLabel htmlFor="billing-address">Billing Street Address *</FieldLabel>
                    <Input
                      id="billing-address"
                      type="text"
                      value={values.billingAddress}
                      onChange={(e) => handleFieldChange('billingAddress', e.target.value)}
                      onBlur={() => handleFieldBlur('billingAddress')}
                      error={Boolean(errors.billingAddress)}
                    />
                    <FieldError message={errors.billingAddress} />
                  </Field>

                  <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1 max-md:gap-0">
                    <Field className="mb-4">
                      <FieldLabel htmlFor="billing-city">Billing City *</FieldLabel>
                      <Input
                        id="billing-city"
                        type="text"
                        value={values.billingCity}
                        onChange={(e) => handleFieldChange('billingCity', e.target.value)}
                        onBlur={() => handleFieldBlur('billingCity')}
                        error={Boolean(errors.billingCity)}
                      />
                      <FieldError message={errors.billingCity} />
                    </Field>

                    <Field className="mb-4">
                      <FieldLabel htmlFor="billing-postal">Billing Postal Code</FieldLabel>
                      <Input
                        id="billing-postal"
                        type="text"
                        value={values.billingPostalCode}
                        onChange={(e) => handleFieldChange('billingPostalCode', e.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              )}
            </section>

            {/* Step 4: Payment Selection */}
            <section
              className="bg-card border border-border rounded-md p-6 shadow-sm max-md:p-5"
              aria-labelledby="payment-heading"
            >
              <h2
                id="payment-heading"
                className="font-sans text-[1rem] font-semibold tracking-[0.02em] text-foreground mb-5 pb-3 border-b border-border-subtle flex items-center gap-3"
              >
                <span className="w-[26px] h-[26px] rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center text-[0.75rem] font-bold shrink-0">
                  4
                </span>
                <span>Payment Settlement</span>
              </h2>

              <RadioGroup
                value={values.paymentMethod}
                onValueChange={(val) => {
                  if (val === 'cod' || val === 'fonepay' || val === 'card') {
                    handleFieldChange('paymentMethod', val as PaymentMethodId);
                  }
                }}
                className="gap-3"
              >
                {/* COD */}
                <label
                  className={cn(
                    'flex items-center justify-between gap-4 p-4 border rounded-sm cursor-pointer transition-all duration-150 bg-white hover:border-border-strong',
                    values.paymentMethod === 'cod'
                      ? 'border-accent-hover bg-accent-subtle'
                      : 'border-border'
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <RadioGroupItem value="cod" />
                    <div>
                      <div className="flex items-center gap-2 font-semibold text-[0.875rem]">
                        <Banknote size={16} className="text-primary" />
                        {PAYMENT_METHODS.cod.name}
                      </div>
                      <div className="text-[0.75rem] text-muted-foreground">
                        {PAYMENT_METHODS.cod.description}
                      </div>
                    </div>
                  </div>
                </label>

                {/* Fonepay / QR */}
                <label
                  className={cn(
                    'flex items-center justify-between gap-4 p-4 border rounded-sm cursor-pointer transition-all duration-150 bg-white hover:border-border-strong',
                    values.paymentMethod === 'fonepay'
                      ? 'border-accent-hover bg-accent-subtle'
                      : 'border-border'
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <RadioGroupItem value="fonepay" />
                    <div>
                      <div className="flex items-center gap-2 font-semibold text-[0.875rem]">
                        <Building size={16} className="text-primary" />
                        {PAYMENT_METHODS.fonepay.name}
                      </div>
                      <div className="text-[0.75rem] text-muted-foreground">
                        {PAYMENT_METHODS.fonepay.description}
                      </div>
                    </div>
                  </div>
                </label>

                {/* Simulated Card Option */}
                <label
                  className={cn(
                    'flex items-center justify-between gap-4 p-4 border rounded-sm cursor-pointer transition-all duration-150 bg-white hover:border-border-strong',
                    values.paymentMethod === 'card'
                      ? 'border-accent-hover bg-accent-subtle'
                      : 'border-border'
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <RadioGroupItem value="card" />
                    <div>
                      <div className="flex items-center gap-2 font-semibold text-[0.875rem]">
                        <CreditCard size={16} className="text-primary" />
                        {PAYMENT_METHODS.card.name}
                      </div>
                      <div className="text-[0.75rem] text-muted-foreground">
                        {PAYMENT_METHODS.card.description}
                      </div>
                    </div>
                  </div>
                </label>
              </RadioGroup>

              {/* Simulated Card Fields */}
              {values.paymentMethod === 'card' && (
                <div className="mt-4 p-5 bg-secondary border border-border rounded-sm">
                  <div className="text-[0.75rem] text-primary mb-3.5 font-semibold">
                    ✦ Sandbox Simulation: No actual card details are transmitted or stored.
                  </div>

                  <Field className="mb-4">
                    <FieldLabel htmlFor="sim-card-name">Name on Card *</FieldLabel>
                    <Input
                      id="sim-card-name"
                      type="text"
                      placeholder="e.g. Bijay Shrestha"
                      value={values.simCardName}
                      onChange={(e) => handleFieldChange('simCardName', e.target.value)}
                      onBlur={() => handleFieldBlur('simCardName')}
                      error={Boolean(errors.simCardName)}
                    />
                    <FieldError message={errors.simCardName} />
                  </Field>

                  <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1 max-md:gap-0">
                    <Field className="mb-4 max-md:mb-4">
                      <FieldLabel htmlFor="sim-card-number">Card Number (Demo) *</FieldLabel>
                      <Input
                        id="sim-card-number"
                        type="text"
                        placeholder="4111 2222 3333 4444"
                        maxLength={19}
                        value={values.simCardNumber}
                        onChange={(e) => handleFieldChange('simCardNumber', e.target.value)}
                      />
                    </Field>
                    <Field className="mb-0">
                      <FieldLabel htmlFor="sim-card-expiry">Expiry / CVV (Demo)</FieldLabel>
                      <Input
                        id="sim-card-expiry"
                        type="text"
                        placeholder="MM/YY · 123"
                        value={values.simCardExpiry}
                        onChange={(e) => handleFieldChange('simCardExpiry', e.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Order Review & Placement */}
          <div>
            <div className="bg-card border border-border rounded-md p-6 sticky top-[90px] shadow-sm">
              <h3 className="font-sans text-[1rem] tracking-[0.04em] uppercase font-bold mb-4 pb-3 border-b border-border-subtle">
                Order Summary ({items.length})
              </h3>

              {/* Items List */}
              <div className="flex flex-col gap-3 max-h-[260px] overflow-y-auto mb-5 pr-1.5">
                {items.map((item) => (
                  <div
                    key={item.lineId}
                    className="flex items-center justify-between gap-3 text-[0.84375rem]"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground truncate">
                        {item.product.name}
                      </div>
                      <div className="text-[0.75rem] text-muted-foreground">
                        Qty {item.quantity} {item.color ? `· ${item.color}` : ''}
                      </div>
                    </div>
                    <div className="tabular-nums text-foreground font-semibold shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pricing Breakdowns */}
              <div className="flex items-center justify-between mb-2 text-[0.875rem] text-muted-foreground">
                <span>Items Subtotal</span>
                <span className="tabular-nums text-foreground font-semibold">
                  {formatPrice(orderTotals.subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between mb-2 text-[0.875rem] text-muted-foreground">
                <span>Worldwide Courier</span>
                <span
                  className={cn(
                    'tabular-nums',
                    orderTotals.shipping === 0
                      ? 'text-success font-semibold'
                      : 'text-foreground font-normal'
                  )}
                >
                  {orderTotals.shipping === 0
                    ? `Free (Over ${formatPrice(SHIPPING_METHODS.standard.freeThreshold, { forceDecimals: false })})`
                    : formatPrice(orderTotals.shipping)}
                </span>
              </div>

              <div className="flex items-center justify-between mb-2 text-[0.875rem] text-muted-foreground">
                <span>Export Handling</span>
                <span className="tabular-nums text-foreground">
                  {orderTotals.estimatedTax === 0
                    ? 'Included'
                    : formatPrice(orderTotals.estimatedTax)}
                </span>
              </div>

              <div className="flex items-center justify-between text-[1.0625rem] font-bold text-foreground pt-2.5 mt-2.5 border-t border-border mb-4">
                <span>Total Due</span>
                <span className="font-sans font-bold text-foreground tabular-nums text-[1.1875rem]">
                  {formatPrice(orderTotals.total)}
                </span>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isSubmitting}
              >
                Confirm &amp; Place Demo Order
              </Button>

              <div className="flex items-center justify-center gap-1.5 mt-3.5 text-[0.75rem] text-muted-foreground">
                <ShieldCheck size={14} className="text-primary" />
                <span>Simulated Order · No charges will occur</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Demo Order Confirmation Dialog */}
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
                  Thank you for ordering from Krisal Handicraft. We have registered your simulated
                  demo order.
                </DialogDescription>
              </DialogHeader>

              {/* Reference Box */}
              <div className="bg-secondary border border-border rounded-sm px-[18px] py-3.5 flex items-center justify-between mb-[18px]">
                <div>
                  <span className="text-[0.6875rem] tracking-[0.08em] uppercase text-muted-foreground">
                    Demo Reference ID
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
                    {PAYMENT_METHODS[orderConfirmation.paymentMethod]?.name ||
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
                    {formatPrice(orderConfirmation.totals?.total)}
                  </span>
                </div>
              </div>

              <div className="bg-secondary border border-border rounded-sm px-3.5 py-2.5 text-[0.75rem] text-muted-foreground mb-5 leading-relaxed">
                <strong>Storefront Notice:</strong> {orderConfirmation.message}
              </div>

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
    </div>
  );
}
