import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CHECKOUT_CONTROL_CLASS,
  FieldErrorText,
  FieldLabel,
  SectionHeading,
  TextField,
  type CheckoutFormBindings,
} from '@/components/checkout/CheckoutField';
import { cn } from '@/lib/utils';

const PROVINCES = [
  { value: 'Bagmati Province', label: 'Bagmati Province' },
  { value: 'Gandaki Province', label: 'Gandaki Province' },
  { value: 'Koshi Province', label: 'Koshi Province' },
  { value: 'Madhesh Province', label: 'Madhesh Province' },
  { value: 'Lumbini Province', label: 'Lumbini Province' },
  { value: 'Karnali Province', label: 'Karnali Province' },
  { value: 'Sudurpashchim Province', label: 'Sudurpashchim Province' },
];

export default function ContactDeliveryForm({
  values,
  errors,
  onFieldChange,
  onFieldBlur,
}: CheckoutFormBindings) {
  const [showNotes, setShowNotes] = useState(Boolean(values.orderNotes));
  const notesVisible = showNotes || Boolean(errors.orderNotes);

  return (
    <div>
      <SectionHeading id="contact-heading">Contact and delivery</SectionHeading>

      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          id="ship-fullname"
          label="Full name"
          required
          autoComplete="name"
          placeholder="e.g. Bijay Shrestha"
          value={values.fullName}
          onChange={(e) => onFieldChange('fullName', e.target.value)}
          onBlur={() => onFieldBlur('fullName')}
          error={errors.fullName}
        />
        <TextField
          id="ship-email"
          label="Email"
          required
          type="email"
          autoComplete="email"
          placeholder="name@domain.com"
          value={values.email}
          onChange={(e) => onFieldChange('email', e.target.value)}
          onBlur={() => onFieldBlur('email')}
          error={errors.email}
        />
        <TextField
          id="ship-phone"
          label="Phone"
          required
          type="tel"
          autoComplete="tel"
          placeholder="98XXXXXXXX"
          value={values.phone}
          onChange={(e) => onFieldChange('phone', e.target.value)}
          onBlur={() => onFieldBlur('phone')}
          error={errors.phone}
        />
        {/* Only Nepal is supported (the province list is Nepal's), so country is shown read-only. */}
        <TextField
          id="ship-country"
          label="Country"
          autoComplete="country-name"
          value={values.country}
          readOnly
          error={errors.country}
        />
        <TextField
          id="ship-address"
          label="Street address"
          required
          autoComplete="street-address"
          placeholder="Street, building, apartment or landmark"
          className="md:col-span-2"
          value={values.address}
          onChange={(e) => onFieldChange('address', e.target.value)}
          onBlur={() => onFieldBlur('address')}
          error={errors.address}
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <TextField
          id="ship-city"
          label="City"
          required
          autoComplete="address-level2"
          placeholder="Kathmandu"
          value={values.city}
          onChange={(e) => onFieldChange('city', e.target.value)}
          onBlur={() => onFieldBlur('city')}
          error={errors.city}
        />

        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="ship-province" required>
            Province
          </FieldLabel>
          <Select
            value={values.province}
            items={PROVINCES}
            onValueChange={(val) => {
              if (val) onFieldChange('province', val);
            }}
          >
            <SelectTrigger
              id="ship-province"
              aria-invalid={Boolean(errors.province) || undefined}
              aria-describedby={errors.province ? 'ship-province-error' : undefined}
              className={cn(CHECKOUT_CONTROL_CLASS, 'w-full', errors.province && 'border-error')}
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
          <FieldErrorText id="ship-province-error" message={errors.province} />
        </div>

        <TextField
          id="ship-postal"
          label="Postal code"
          required
          autoComplete="postal-code"
          value={values.postalCode}
          onChange={(e) => onFieldChange('postalCode', e.target.value)}
          onBlur={() => onFieldBlur('postalCode')}
          error={errors.postalCode}
        />
      </div>

      {notesVisible ? (
        <div className="mt-4 flex flex-col gap-2">
          <FieldLabel htmlFor="ship-notes">Delivery note (optional)</FieldLabel>
          <Textarea
            id="ship-notes"
            rows={3}
            placeholder="Instructions for the courier, a landmark or gate code"
            value={values.orderNotes}
            onChange={(e) => onFieldChange('orderNotes', e.target.value)}
            onBlur={() => onFieldBlur('orderNotes')}
            error={Boolean(errors.orderNotes)}
            aria-invalid={Boolean(errors.orderNotes) || undefined}
            aria-describedby={errors.orderNotes ? 'ship-notes-error' : undefined}
            className="rounded-md border-border bg-white px-3 py-2 text-[15px] focus:border-ring focus:ring-2 focus:ring-ring"
          />
          <FieldErrorText id="ship-notes-error" message={errors.orderNotes} />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setShowNotes(true);
            requestAnimationFrame(() => document.getElementById('ship-notes')?.focus());
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-md text-[13px] font-semibold text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Plus size={14} aria-hidden="true" /> Add delivery note (optional)
        </button>
      )}
    </div>
  );
}
