import type { PaymentMethodId, ShippingMethodId } from '@/types/store';

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  orderNotes: string;
  useShippingForBilling: boolean;
  billingFullName: string;
  billingAddress: string;
  billingCity: string;
  billingProvince: string;
  billingPostalCode: string;
  billingCountry: string;
  deliveryMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  simCardName: string;
  simCardNumber: string;
  simCardExpiry: string;
}

export type CheckoutFieldName = keyof CheckoutFormValues;
export type CheckoutFormErrors = Partial<Record<CheckoutFieldName, string>>;

export const NEWSLETTER_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateNewsletterEmail(email: string): string | null {
  if (!email || !NEWSLETTER_EMAIL_REGEX.test(email)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validateCheckoutField(
  field: CheckoutFieldName,
  values: CheckoutFormValues
): string | undefined {
  switch (field) {
    case 'fullName': {
      const val = values.fullName.trim();
      if (val.length < 2) return 'Full name must be at least 2 characters.';
      if (val.length > 80) return 'Full name cannot exceed 80 characters.';
      return undefined;
    }
    case 'email': {
      const val = values.email.trim();
      if (val.length < 1) return 'Email address is required.';
      if (!NEWSLETTER_EMAIL_REGEX.test(val)) {
        return 'Please enter a valid notification email address.';
      }
      return undefined;
    }
    case 'phone': {
      const val = values.phone.trim();
      if (val.length < 7) return 'Please provide a valid courier contact phone number.';
      if (val.length > 18) return 'Phone number cannot exceed 18 characters.';
      return undefined;
    }
    case 'address': {
      if (values.address.trim().length < 5) return 'Street delivery address is required.';
      return undefined;
    }
    case 'city': {
      if (values.city.trim().length < 2) return 'City is required.';
      return undefined;
    }
    case 'province': {
      if (values.province.trim().length < 2) return 'Province/State is required.';
      return undefined;
    }
    case 'postalCode': {
      if (values.postalCode.trim().length < 2) return 'Postal/Zip code is required.';
      return undefined;
    }
    case 'country': {
      if (values.country.trim().length < 2) return 'Country is required.';
      return undefined;
    }
    case 'orderNotes': {
      if (values.orderNotes.length > 400) return 'Notes cannot exceed 400 characters.';
      return undefined;
    }
    case 'deliveryMethod': {
      if (values.deliveryMethod !== 'standard' && values.deliveryMethod !== 'express') {
        return 'Please select a delivery method.';
      }
      return undefined;
    }
    case 'paymentMethod': {
      if (
        values.paymentMethod !== 'cod' &&
        values.paymentMethod !== 'fonepay' &&
        values.paymentMethod !== 'card'
      ) {
        return 'Please select a payment method.';
      }
      return undefined;
    }
    case 'billingFullName': {
      if (!values.useShippingForBilling && values.billingFullName.trim().length < 2) {
        return 'Billing name is required.';
      }
      return undefined;
    }
    case 'billingAddress': {
      if (!values.useShippingForBilling && values.billingAddress.trim().length < 5) {
        return 'Billing street address is required.';
      }
      return undefined;
    }
    case 'billingCity': {
      if (!values.useShippingForBilling && values.billingCity.trim().length < 2) {
        return 'Billing city is required.';
      }
      return undefined;
    }
    case 'simCardName': {
      if (values.paymentMethod === 'card' && values.simCardName.trim().length < 2) {
        return 'Name on card is required for demo simulation.';
      }
      return undefined;
    }
    default:
      return undefined;
  }
}

const VALIDATION_FIELD_ORDER: CheckoutFieldName[] = [
  'fullName',
  'email',
  'phone',
  'country',
  'address',
  'city',
  'province',
  'postalCode',
  'orderNotes',
  'deliveryMethod',
  'billingFullName',
  'billingAddress',
  'billingCity',
  'paymentMethod',
  'simCardName',
];

export function validateCheckoutForm(values: CheckoutFormValues): {
  valid: boolean;
  errors: CheckoutFormErrors;
  firstInvalidField: CheckoutFieldName | null;
} {
  const errors: CheckoutFormErrors = {};
  let firstInvalidField: CheckoutFieldName | null = null;

  for (const field of VALIDATION_FIELD_ORDER) {
    const error = validateCheckoutField(field, values);
    if (error) {
      errors[field] = error;
      if (!firstInvalidField) {
        firstInvalidField = field;
      }
    }
  }

  return {
    valid: firstInvalidField === null,
    errors,
    firstInvalidField,
  };
}
