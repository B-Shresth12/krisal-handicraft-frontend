import * as React from 'react';
import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Search, ShoppingBag, Menu, Globe } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import { useFreeShippingThreshold } from '@/hooks/useFreeShipping';
import { useUiStore } from '@/stores/uiStore';
import IconButton from '@/components/common/IconButton';
import BrandLogo from '@/components/common/BrandLogo';
import MobileMenu from '@/components/layout/MobileMenu';

const NAV_LINK_BASE =
  'relative py-1.5 text-[0.875rem] font-medium text-muted-foreground whitespace-nowrap transition-colors duration-150 hover:text-foreground after:content-[""] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-accent-hover after:transition-all after:duration-250 hover:after:w-full';

const NAV_LINK_ACTIVE = 'text-foreground after:w-full';

export default function Header() {
  const navigate = useNavigate();
  const { cartCount, openCart } = useCart();
  const { currency, countryCode, toggleCurrency } = useCurrency();
  const freeShippingThreshold = useFreeShippingThreshold();
  const mobileMenuOpen = useUiStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);

  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      void navigate({ to: '/shop', search: { search: trimmed } });
      setSearchQuery('');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-[100] bg-white/96 backdrop-blur-[12px] border-b border-border transition-colors duration-250">
        {/* Compact Announcement Bar */}
        <div className="bg-secondary border-b border-border-subtle py-2 px-4 text-center text-[0.78125rem] tracking-[0.04em] text-foreground font-medium">
          Krisal Handicraft · 30% Off Handcrafted Singing Bowls &amp; Gongs · Free Worldwide Delivery Over{' '}
          {freeShippingThreshold}
        </div>

        <div className="container">
          <div className="flex items-center justify-between h-[var(--header-height)] gap-8">
            {/* Zone 1: Mobile Hamburger & Brand Logo */}
            <div className="flex items-center gap-3">
              <IconButton
                className="inline-flex nav:hidden"
                onClick={() => setMobileMenuOpen(true)}
                ariaLabel="Open main navigation menu"
              >
                <Menu size={22} />
              </IconButton>

              <Link
                to="/"
                className="font-display text-[1.5rem] font-bold tracking-[0.04em] text-foreground inline-flex items-center gap-2 whitespace-nowrap shrink-0 leading-none"
                aria-label="Krisal Handicraft Home"
              >
                <BrandLogo size="md" />
              </Link>
            </div>

            {/* Zone 2: Navigation Links */}
            <nav className="hidden nav:flex items-center gap-6" aria-label="Main Navigation">
              <Link
                to="/"
                className={NAV_LINK_BASE}
                activeProps={{ className: NAV_LINK_ACTIVE }}
                activeOptions={{ exact: true }}
              >
                Home
              </Link>
              <Link
                to="/shop"
                className={NAV_LINK_BASE}
                activeProps={{ className: NAV_LINK_ACTIVE }}
                activeOptions={{ exact: true, includeSearch: true }}
              >
                All Offerings
              </Link>
              <Link
                to="/shop"
                search={{ category: 'chakra-set' }}
                className={NAV_LINK_BASE}
                activeProps={{ className: NAV_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
              >
                Chakra Sets
              </Link>
              <Link
                to="/shop"
                search={{ category: 'full-moon-bowl' }}
                className={NAV_LINK_BASE}
                activeProps={{ className: NAV_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
              >
                Full Moon Bowls
              </Link>
              <Link
                to="/shop"
                search={{ category: 'gong' }}
                className={NAV_LINK_BASE}
                activeProps={{ className: NAV_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
              >
                Gongs
              </Link>
              <Link
                to="/shop"
                search={{ category: 'special-hand-carving' }}
                className={NAV_LINK_BASE}
                activeProps={{ className: NAV_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
              >
                Hand-Carved
              </Link>
              <Link
                to="/shop"
                search={{ category: 'tingsha' }}
                className={NAV_LINK_BASE}
                activeProps={{ className: NAV_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
              >
                Tingsha &amp; Wheels
              </Link>
            </nav>

            {/* Zone 3: Search & Shopping Bag */}
            <div className="flex items-center gap-1 shrink-0">
              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="relative hidden nav:flex items-center"
                role="search"
              >
                <Search
                  size={15}
                  className="absolute left-2.5 text-muted-foreground pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="bg-secondary border border-border rounded-sm py-2 pr-3 pl-[34px] text-foreground text-[0.8125rem] w-[190px] transition-all duration-150 focus:w-[240px] focus:bg-background focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-accent-subtle"
                  placeholder="Search bowls, gongs, chakra sets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search catalog"
                />
              </form>

              {/* Currency Toggle (Auto-detected from IP: NPR for Nepal, USD otherwise) */}
              <button
                type="button"
                onClick={toggleCurrency}
                className="inline-flex items-center gap-[5px] h-[34px] px-2.5 rounded-sm border border-border bg-background text-foreground text-[0.75rem] font-bold tracking-[0.05em] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-secondary hover:border-border-strong"
                title={`Currency: ${currency}${countryCode ? ` (detected: ${countryCode})` : ''} — Click to switch between NPR and USD`}
                aria-label={`Switch currency (currently ${currency})`}
              >
                <Globe size={13} className="text-accent-text" aria-hidden="true" />
                <span>{currency}</span>
              </button>

              {/* Shopping Bag Button */}
              <IconButton
                title="Shopping Bag"
                ariaLabel={`Shopping Bag with ${cartCount} items`}
                badge={cartCount}
                onClick={openCart}
              >
                <ShoppingBag size={20} />
              </IconButton>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onOpenSearch={() => {
          setMobileMenuOpen(false);
          void navigate({ to: '/shop' });
        }}
      />
    </>
  );
}
