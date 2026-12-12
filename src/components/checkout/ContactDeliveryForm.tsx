import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import {
  FieldErrorText,
  FieldLabel,
  SectionHeading,
  SelectField,
  TextField,
  type CheckoutFormBindings,
} from '@/components/checkout/CheckoutField';
import { useBootstrap } from '@/queries/useStoreQueries';

const PROVINCES = [
  'Bagmati Province',
  'Gandaki Province',
  'Koshi Province',
  'Madhesh Province',
  'Lumbini Province',
  'Karnali Province',
  'Sudurpashchim Province',
];

export default function ContactDeliveryForm({
  values,
  errors,
  onFieldChange,
  onFieldBlur,
}: CheckoutFormBindings) {
  const [showNotes, setShowNotes] = useState(Boolean(values.orderNotes));
  const { countries } = useBootstrap();
  const inNepal = values.country === 'Nepal';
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
          placeholder={inNepal ? '98XXXXXXXX' : 'With country code, e.g. +1 …'}
          value={values.phone}
          onChange={(e) => onFieldChange('phone', e.target.value)}
          onBlur={() => onFieldBlur('phone')}
          error={errors.phone}
        />
        <SelectField
          id="ship-country"
          label="Country"
          options={Object.values(countries)}
          value={values.country}
          onChange={(val) => onFieldChange('country', val)}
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
          placeholder={inNepal ? 'Kathmandu' : undefined}
          value={values.city}
          onChange={(e) => onFieldChange('city', e.target.value)}
          onBlur={() => onFieldBlur('city')}
          error={errors.city}
        />

        {inNepal ? (
          <SelectField
            id="ship-province"
            label="Province"
            options={PROVINCES}
            value={values.province}
            onChange={(val) => onFieldChange('province', val)}
            error={errors.province}
          />
        ) : (
          <TextField
            id="ship-province"
            label="State / Province"
            required
            autoComplete="address-level1"
            value={values.province}
            onChange={(e) => onFieldChange('province', e.target.value)}
            onBlur={() => onFieldBlur('province')}
            error={errors.province}
          />
        )}

        <TextField
          id="ship-postal"
          label="Postal code"
          required
          autoComplete="postal-code"
          placeholder={inNepal ? '44600' : '00000 if you have none'}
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
