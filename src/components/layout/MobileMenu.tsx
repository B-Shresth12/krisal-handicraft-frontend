import { Link } from '@tanstack/react-router';
import { X, ShoppingBag, Search, Globe } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useCurrency } from '@/hooks/useCurrency';
import BrandLogo from '@/components/common/BrandLogo';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch?: () => void;
}

const MOBILE_LINK_BASE =
  'font-display text-[1.35rem] text-foreground block py-2 transition-colors duration-150 hover:text-accent-text';
const MOBILE_LINK_ACTIVE = 'text-accent-text';

export default function MobileMenu({ isOpen, onClose, onOpenSearch }: MobileMenuProps) {
  const { cartCount, openCart } = useCart();
  const { currency, toggleCurrency } = useCurrency();

  return (
    <Sheet open={isOpen} onOpenChange={(open) => (!open ? onClose() : undefined)} swipeDirection="left">
      <SheetContent side="left" aria-label="Mobile Navigation">
        <SheetHeader className="mb-6">
          <SheetTitle className="sr-only">Mobile Navigation</SheetTitle>
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={20} />
          </button>
        </SheetHeader>

        <nav>
          <ul className="flex flex-col gap-2 list-none p-0 m-0">
            <li>
              <Link
                to="/"
                className={MOBILE_LINK_BASE}
                activeProps={{ className: MOBILE_LINK_ACTIVE }}
                activeOptions={{ exact: true }}
                onClick={onClose}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                className={MOBILE_LINK_BASE}
                activeProps={{ className: MOBILE_LINK_ACTIVE }}
                activeOptions={{ exact: true, includeSearch: true }}
                onClick={onClose}
              >
                All Offerings
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                search={{ category: 'chakra-set' }}
                className={MOBILE_LINK_BASE}
                activeProps={{ className: MOBILE_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
                onClick={onClose}
              >
                Chakra Sets
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                search={{ category: 'full-moon-bowl' }}
                className={MOBILE_LINK_BASE}
                activeProps={{ className: MOBILE_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
                onClick={onClose}
              >
                Full Moon Bowls
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                search={{ category: 'gong' }}
                className={MOBILE_LINK_BASE}
                activeProps={{ className: MOBILE_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
                onClick={onClose}
              >
                Himalayan Gongs
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                search={{ category: 'special-hand-carving' }}
                className={MOBILE_LINK_BASE}
                activeProps={{ className: MOBILE_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
                onClick={onClose}
              >
                Hand-Carved Bowls
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                search={{ category: 'black-bowl' }}
                className={MOBILE_LINK_BASE}
                activeProps={{ className: MOBILE_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
                onClick={onClose}
              >
                Black &amp; Therapy Bowls
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                search={{ category: 'tingsha' }}
                className={MOBILE_LINK_BASE}
                activeProps={{ className: MOBILE_LINK_ACTIVE }}
                activeOptions={{ includeSearch: true }}
                onClick={onClose}
              >
                Tingsha &amp; Prayer Wheels
              </Link>
            </li>
          </ul>
        </nav>

        <div className="mt-auto pt-8 border-t border-border">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenSearch) onOpenSearch();
              }}
              className="flex items-center gap-2 text-muted-foreground text-[0.84375rem] hover:text-foreground transition-colors"
            >
              <Search size={16} /> Search catalog
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                openCart();
              }}
              className="flex items-center gap-2 text-accent-text font-semibold text-[0.84375rem]"
            >
              <ShoppingBag size={16} /> Cart ({cartCount})
            </button>
          </div>
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={toggleCurrency}
              className="inline-flex items-center gap-[5px] h-[34px] px-2.5 rounded-sm border border-border bg-background text-foreground text-[0.75rem] font-bold tracking-[0.05em] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-secondary hover:border-border-strong"
              aria-label={`Switch currency (currently ${currency})`}
            >
              <Globe size={13} className="text-accent-text" aria-hidden="true" />
              <span>Currency: {currency}</span>
            </button>
          </div>
          <p className="text-[0.75rem] text-muted-subtle">
            Krisal Handicraft · Handmade in the Himalayas, Made for Your Peace.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
