import * as React from 'react';
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { MapPin, Mail, Send } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { useCurrency } from '@/hooks/useCurrency';
import { useFreeShippingThreshold } from '@/hooks/useFreeShipping';
import { validateNewsletterEmail } from '@/lib/validation';
import { apiErrorMessage } from '@/lib/api';
import { useNewsletterSubscription, useBootstrap } from '@/queries/useStoreQueries';
import Button from '@/components/common/Button';
import BrandLogo from '@/components/common/BrandLogo';
import { Input } from '@/components/ui/input';
import { FieldError } from '@/components/ui/field';

export default function Footer() {
  const { showToast } = useToast();
  const { currency } = useCurrency();
  const freeShippingThreshold = useFreeShippingThreshold();
  const { store } = useBootstrap();
  const [email, setEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [emailError, setEmailError] = useState('');
  const newsletter = useNewsletterSubscription('footer');

  const handleNewsletterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validateNewsletterEmail(email);
    if (validationError) {
      setEmailError(validationError);
      return;
    }

    setEmailError('');
    newsletter.mutate(email.trim(), {
      onSuccess: (res) => {
        setNewsletterSubscribed(true);
        showToast(res.message);
        setEmail('');
      },
      onError: (err) => setEmailError(apiErrorMessage(err, 'email')),
    });
  };

  return (
    <footer className="bg-secondary border-t border-border pt-[50px] pb-6">
      <div className="container">
        {/* 4-column Footer Grid */}
        <div className="grid grid-cols-[1.8fr_1fr_1fr_1fr] max-lglayout:grid-cols-2 max-fold:grid-cols-1 gap-8 mb-8">
          {/* Column 1: Brand Info */}
          <div>
            <Link
              to="/"
              className="font-display text-[1.5rem] font-bold tracking-[0.04em] text-foreground inline-flex items-center gap-2 whitespace-nowrap shrink-0 leading-none mb-3"
              aria-label="Krisal Handicraft"
            >
              <BrandLogo size="lg" />
            </Link>
            <p className="text-[0.84375rem] text-muted-foreground max-w-[320px] leading-[1.6] mb-3.5">
              Krisal Handicraft — authentic Nepalese singing bowls, 7-chakra sets, Himalayan gongs, and ritual meditation tools handcrafted in Kathmandu.
            </p>
            <div className="text-[0.8125rem] text-muted-foreground flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} className="text-accent-text shrink-0" /> {store.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail size={14} className="text-accent-text shrink-0" /> {store.contact.email}
              </span>
            </div>
          </div>

          {/* Column 2: Explore Shop */}
          <div>
            <h4 className="font-sans text-[0.8125rem] tracking-[0.08em] uppercase text-foreground mb-2 font-bold">
              Shop Offerings
            </h4>
            <ul className="list-none flex flex-col gap-2 p-0 m-0">
              <li>
                <Link to="/shop" className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150">
                  All Offerings
                </Link>
              </li>
              <li>
                <Link to="/shop" search={{ category: 'chakra-set' }} className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150">
                  Chakra Sets
                </Link>
              </li>
              <li>
                <Link to="/shop" search={{ category: 'full-moon-bowl' }} className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150">
                  Full Moon Bowls
                </Link>
              </li>
              <li>
                <Link to="/shop" search={{ category: 'gong' }} className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150">
                  Himalayan Gongs
                </Link>
              </li>
              <li>
                <Link to="/shop" search={{ category: 'special-hand-carving' }} className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150">
                  Hand-Carved Bowls
                </Link>
              </li>
              <li>
                <Link to="/shop" search={{ category: 'tingsha' }} className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150">
                  Tingsha &amp; Prayer Wheels
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Care & Social */}
          <div>
            <h4 className="font-sans text-[0.8125rem] tracking-[0.08em] uppercase text-foreground mb-2 font-bold">
              Artisan Studio &amp; Care
            </h4>
            <ul className="list-none flex flex-col gap-2 p-0 m-0">
              <li>
                <Link to="/cart" className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150">
                  Checkout &amp; Dispatch
                </Link>
              </li>
              <li>
                <a
                  href="#shipping"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast(
                      `Free worldwide delivery on orders over ${freeShippingThreshold}.`
                    );
                  }}
                  className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150"
                >
                  Shipping &amp; Protective Packing
                </a>
              </li>
              <li>
                <a
                  href={store.contact.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150"
                >
                  Instagram (@fullmoon_chakra)
                </a>
              </li>
              <li>
                <a
                  href={store.contact.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[0.84375rem] text-muted-foreground hover:text-foreground transition-colors duration-150"
                >
                  Facebook Atelier Page
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h4 className="font-sans text-[0.8125rem] tracking-[0.08em] uppercase text-foreground mb-2 font-bold">
              Full Moon Releases
            </h4>
            <p className="text-[0.8125rem] text-muted-foreground mb-3">
              Receive notes on newly forged full-moon bowls, chakra sets, and seasonal studio offers.
            </p>

            {newsletterSubscribed ? (
              <div className="bg-accent-subtle border border-accent-border py-2.5 px-3.5 rounded-sm text-accent-text text-[0.8125rem] font-semibold">
                Thank you for subscribing to Krisal Handicraft!
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit}>
                <div className="flex gap-1.5">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    inputSize="sm"
                    error={Boolean(emailError)}
                    className="flex-1 py-2 px-2.5"
                    aria-label="Email for newsletter"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    className="py-2 px-3.5"
                    loading={newsletter.isPending}
                  >
                    <Send size={14} />
                  </Button>
                </div>
                {emailError && <FieldError message={emailError} className="block mt-1" />}
              </form>
            )}
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-4 border-t border-border-subtle text-[0.75rem] text-muted-foreground">
          <div>
            &copy; {new Date().getFullYear()} Krisal Handicraft. Handcrafted in Kathmandu, Nepal.
          </div>
          <div className="flex items-center gap-4">
            <span>Currency: {currency}</span>
            <span aria-hidden="true">·</span>
            <span>Kathmandu, Nepal</span>
            <span aria-hidden="true">·</span>
            <span>30+ Year Family Craft</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
