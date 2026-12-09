import * as React from 'react';
import { useRef, useState } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { useBootstrap, useContactMessage } from '@/queries/useStoreQueries';
import { ApiError, apiErrorMessage } from '@/lib/api';
import { validateNewsletterEmail } from '@/lib/validation';
import Button from '@/components/common/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FieldError, Label } from '@/components/ui/field';
import InfoPage from '@/pages/InfoPage';

type ContactField = 'name' | 'email' | 'message';
type ContactErrors = Partial<Record<ContactField, string>>;

function validate(values: Record<ContactField, string>): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.name.trim();
  const message = values.message.trim();
  if (name.length < 2) errors.name = 'Please enter your name.';
  else if (name.length > 80) errors.name = 'Name cannot exceed 80 characters.';
  const emailError = validateNewsletterEmail(values.email.trim());
  if (emailError) errors.email = emailError;
  if (message.length < 10) errors.message = 'Please write at least 10 characters.';
  else if (message.length > 2000) errors.message = 'Message cannot exceed 2000 characters.';
  return errors;
}

export default function Contact() {
  const { store } = useBootstrap();
  const contact = useContactMessage();
  const [values, setValues] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  // Blocks a second submit fired before the pending state re-renders (fast double-click).
  const submitting = useRef(false);

  const setField = (field: ContactField, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting.current) return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      document.getElementById(`contact-${Object.keys(nextErrors)[0]}`)?.focus();
      return;
    }

    submitting.current = true;
    contact.mutate(
      { name: values.name.trim(), email: values.email.trim(), message: values.message.trim() },
      {
        onSuccess: (res) => setSentMessage(res.message),
        onError: (err) => {
          const fieldErrors = err instanceof ApiError && err.status === 422 ? err.body.errors : undefined;
          if (fieldErrors) {
            setErrors({
              name: fieldErrors.name?.[0],
              email: fieldErrors.email?.[0],
              message: fieldErrors.message?.[0],
            });
          }
        },
        onSettled: () => {
          submitting.current = false;
        },
      }
    );
  };

  return (
    <InfoPage
      title="Contact Us"
      intro="Questions about a bowl, an order or a custom piece? Send us a message and we'll reply by email."
      sections={[]}
    >
      <div className="text-[0.875rem] text-muted-foreground flex flex-col gap-1.5 mb-8">
        <span className="flex items-center gap-2">
          <MapPin size={15} className="text-accent-text shrink-0" aria-hidden="true" /> {store.location}
        </span>
        <a href={`mailto:${store.contact.email}`} className="flex items-center gap-2 hover:text-foreground">
          <Mail size={15} className="text-accent-text shrink-0" aria-hidden="true" /> {store.contact.email}
        </a>
      </div>

      {sentMessage ? (
        <div
          role="status"
          className="bg-accent-subtle border border-accent-border py-3 px-4 rounded-sm text-accent-text text-[0.875rem] font-semibold"
        >
          {sentMessage}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div>
            <Label className="block mb-1" htmlFor="contact-name">Name</Label>
            <Input
              id="contact-name"
              value={values.name}
              onChange={(e) => setField('name', e.target.value)}
              error={Boolean(errors.name)}
              autoComplete="name"
            />
            {errors.name && <FieldError message={errors.name} className="block mt-1" />}
          </div>
          <div>
            <Label className="block mb-1" htmlFor="contact-email">Email</Label>
            <Input
              id="contact-email"
              type="email"
              value={values.email}
              onChange={(e) => setField('email', e.target.value)}
              error={Boolean(errors.email)}
              autoComplete="email"
            />
            {errors.email && <FieldError message={errors.email} className="block mt-1" />}
          </div>
          <div>
            <Label className="block mb-1" htmlFor="contact-message">Message</Label>
            <Textarea
              id="contact-message"
              rows={6}
              value={values.message}
              onChange={(e) => setField('message', e.target.value)}
              error={Boolean(errors.message)}
            />
            {errors.message && <FieldError message={errors.message} className="block mt-1" />}
          </div>
          <Button type="submit" variant="primary" loading={contact.isPending} className="self-start">
            Send message
          </Button>
          {contact.error && !(contact.error instanceof ApiError && contact.error.status === 422) && (
            <p className="text-[0.84375rem] text-error" role="alert">
              {apiErrorMessage(contact.error)}
            </p>
          )}
        </form>
      )}
    </InfoPage>
  );
}
