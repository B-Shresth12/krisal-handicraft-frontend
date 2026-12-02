import { Link } from '@tanstack/react-router';
import { Lock } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import { useBootstrap } from '@/queries/useStoreQueries';

/** Minimal header for the checkout route (the root layout hides the store header there). */
export function CheckoutHeader() {
  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-4">
        <Link to="/" aria-label="Krisal Handicraft home">
          <BrandLogo size="sm" />
        </Link>
        <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-muted-foreground">
          <Lock size={14} aria-hidden="true" /> Secure checkout
        </span>
      </div>
    </header>
  );
}

/** One-line footer for the checkout route. */
export function CheckoutFooter() {
  const { store } = useBootstrap();
  const brandName = store.brandName || 'Krisal Handicraft';
  const supportEmail = store.contact.email;

  return (
    <footer className="border-t border-border py-4">
      <p className="mx-auto max-w-[1100px] px-4 text-center text-[13px] text-muted-foreground">
        {supportEmail && (
          <>
            Need help?{' '}
            <a href={`mailto:${supportEmail}`} className="text-foreground underline underline-offset-2">
              {supportEmail}
            </a>{' '}
            ·{' '}
          </>
        )}
        © {new Date().getFullYear()} {brandName}
      </p>
    </footer>
  );
}
