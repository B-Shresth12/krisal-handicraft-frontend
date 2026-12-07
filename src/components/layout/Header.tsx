import * as React from 'react';
import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Menu } from '@base-ui/react/menu';
import { Search, ShoppingBag, Menu as MenuIcon, Globe, ChevronDown, Heart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import { useWishlist } from '@/hooks/useWishlist';
import { Badge } from '@/components/ui/badge';
import { useUiStore } from '@/stores/uiStore';
import IconButton from '@/components/common/IconButton';
import BrandLogo from '@/components/common/BrandLogo';
import MobileMenu from '@/components/layout/MobileMenu';
import { useCategoriesQuery } from '@/queries/useCategoryQueries';
import { cn } from '@/lib/utils';

// Categories shown inline on desktop; the rest go in the "More" menu.
const INLINE_CATEGORY_COUNT = 3;

const NAV_LINK_BASE =
  'relative py-1.5 text-[0.875rem] font-medium text-muted-foreground whitespace-nowrap transition-colors duration-150 hover:text-foreground after:content-[""] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-accent-hover after:transition-all after:duration-250 hover:after:w-full';

const NAV_LINK_ACTIVE = 'text-foreground after:w-full';

export default function Header() {
  const navigate = useNavigate();
  const { cartCount, openCart } = useCart();
  const { currency, countryCode, toggleCurrency } = useCurrency();
  const { wishlistCount } = useWishlist();
  const mobileMenuOpen = useUiStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);

  const categories = (useCategoriesQuery().data?.categories ?? []).filter((c) => c.id !== 'all');
  const inlineCategories = categories.slice(0, INLINE_CATEGORY_COUNT);
  const moreCategories = categories.slice(INLINE_CATEGORY_COUNT);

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
          Krisal Handicraft · 30% Off Handcrafted Singing Bowls &amp; Gongs · Free Delivery on Every Order
        </div>

        <div className="container">
          <div className="flex items-center justify-between h-[var(--header-height)] gap-8">
            {/* Zone 1: Mobile Hamburger & Brand Logo */}
            <div className="flex items-center gap-3">
              <IconButton
                className="inline-flex xl:hidden"
                onClick={() => setMobileMenuOpen(true)}
                ariaLabel="Open main navigation menu"
              >
                <MenuIcon size={22} />
              </IconButton>

              <Link
                to="/"
                className="font-display text-[1.5rem] font-bold tracking-[0.04em] text-foreground inline-flex items-center gap-2 whitespace-nowrap shrink-0 leading-none"
                aria-label="Krisal Handicraft Home"
              >
                <BrandLogo size="md" />
              </Link>
            </div>

            {/* Zone 2: Navigation Links (xl+; below that the menu drawer holds them so the header never overflows) */}
            <nav className="hidden xl:flex items-center gap-6" aria-label="Main Navigation">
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
              {inlineCategories.map((c) => (
                <Link
                  key={c.id}
                  to="/shop"
                  search={{ category: c.slug }}
                  className={NAV_LINK_BASE}
                  activeProps={{ className: NAV_LINK_ACTIVE }}
                  activeOptions={{ includeSearch: true }}
                >
                  {c.name}
                </Link>
              ))}
              {moreCategories.length > 0 && (
                <Menu.Root>
                  <Menu.Trigger className={cn(NAV_LINK_BASE, 'inline-flex items-center gap-1 cursor-pointer')}>
                    More <ChevronDown size={14} aria-hidden="true" />
                  </Menu.Trigger>
                  <Menu.Portal>
                    <Menu.Positioner sideOffset={8} align="start" className="z-[110]">
                      <Menu.Popup className="min-w-[220px] rounded-sm border border-border bg-background py-1.5 shadow-lg outline-none">
                        {moreCategories.map((c) => (
                          <Menu.LinkItem
                            key={c.id}
                            closeOnClick
                            render={<Link to="/shop" search={{ category: c.slug }} />}
                            className="block px-3.5 py-2 text-[0.84375rem] text-muted-foreground outline-none data-[highlighted]:bg-secondary data-[highlighted]:text-foreground"
                          >
                            {c.name}
                          </Menu.LinkItem>
                        ))}
                      </Menu.Popup>
                    </Menu.Positioner>
                  </Menu.Portal>
                </Menu.Root>
              )}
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

              <Link
                to="/wishlist"
                title="Wishlist"
                aria-label={`Wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
                className="relative hidden xs:inline-flex items-center justify-center w-10 h-10 rounded-sm text-foreground transition-all duration-150 hover:bg-background-subtle focus-visible:outline-2 focus-visible:outline-border-focus focus-visible:outline-offset-2"
              >
                <Heart size={20} />
                {wishlistCount > 0 && (
                  <Badge variant="count" className="absolute top-1 right-1">
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </Badge>
                )}
              </Link>

              {/* Shopping Bag Button */}
              <IconButton
                title="Shopping Bag"
                ariaLabel={`Shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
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
