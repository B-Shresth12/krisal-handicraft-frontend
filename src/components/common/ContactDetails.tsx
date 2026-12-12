import { Mail, MapPin, Phone } from 'lucide-react';
import { useBootstrap } from '@/queries/useStoreQueries';
import { cn } from '@/lib/utils';

const ICON = 'text-accent-text shrink-0';

/** Address, email and phone numbers, all edited in the admin (Store settings). */
export default function ContactDetails({ className }: { className?: string }) {
  const { store } = useBootstrap();
  const { email, phones } = store.contact;

  return (
    <div className={cn('flex flex-col items-start gap-1.5 text-muted-foreground', className)}>
      {store.location && (
        <span className="flex items-center gap-1.5">
          <MapPin size={14} className={ICON} aria-hidden="true" /> {store.location}
        </span>
      )}
      {email && (
        <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-foreground">
          <Mail size={14} className={ICON} aria-hidden="true" /> {email}
        </a>
      )}
      {phones.map((phone) => (
        <a
          key={phone}
          href={`tel:${phone.replace(/[^\d+]/g, '')}`}
          className="flex items-center gap-1.5 hover:text-foreground"
        >
          <Phone size={14} className={ICON} aria-hidden="true" /> {phone}
        </a>
      ))}
    </div>
  );
}
