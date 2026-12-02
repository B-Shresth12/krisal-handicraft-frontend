import { Checkbox } from '@/components/ui/checkbox';
import { TextField, type CheckoutFormBindings } from '@/components/checkout/CheckoutField';

/** "Billing address same as delivery" checkbox; billing fields render only when unchecked. */
export default function BillingToggle({
  values,
  errors,
  onFieldChange,
  onFieldBlur,
}: CheckoutFormBindings) {
  return (
    <div>
      <label className="inline-flex cursor-pointer items-center gap-2 text-[15px] text-foreground">
        <Checkbox
          checked={values.useShippingForBilling}
          onCheckedChange={(checked) => onFieldChange('useShippingForBilling', Boolean(checked))}
        />
        Billing address same as delivery
      </label>

      {!values.useShippingForBilling && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <TextField
            id="billing-fullname"
            label="Billing name"
            required
            autoComplete="billing name"
            className="md:col-span-2"
            value={values.billingFullName}
            onChange={(e) => onFieldChange('billingFullName', e.target.value)}
            onBlur={() => onFieldBlur('billingFullName')}
            error={errors.billingFullName}
          />
          <TextField
            id="billing-address"
            label="Billing street address"
            required
            autoComplete="billing street-address"
            className="md:col-span-2"
            value={values.billingAddress}
            onChange={(e) => onFieldChange('billingAddress', e.target.value)}
            onBlur={() => onFieldBlur('billingAddress')}
            error={errors.billingAddress}
          />
          <TextField
            id="billing-city"
            label="Billing city"
            required
            autoComplete="billing address-level2"
            value={values.billingCity}
            onChange={(e) => onFieldChange('billingCity', e.target.value)}
            onBlur={() => onFieldBlur('billingCity')}
            error={errors.billingCity}
          />
          <TextField
            id="billing-postal"
            label="Billing postal code"
            autoComplete="billing postal-code"
            value={values.billingPostalCode}
            onChange={(e) => onFieldChange('billingPostalCode', e.target.value)}
            error={errors.billingPostalCode}
          />
        </div>
      )}
    </div>
  );
}
