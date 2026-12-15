# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Krisal Handicraft storefront (Himalayan singing bowls, gongs, etc.): Vite 8 + React 19 + TypeScript (strict). All data comes from the Laravel storefront API (`/api/v1`) in the sibling backend repo `../../laravel-project/krusal-handicraft`. Its `docs/api.md` is the contract, and its `docs/frontend-integration.md` is the integration plan.

The integration has two parts. **Part 1 is done:** catalog, `/bootstrap`, cart pricing via `POST /cart/quote`, checkout via `POST /orders`, and newsletter. **Part 2 is not started:** customer accounts, server-side cart/wishlist with `X-Guest-Token`, and review submission. Until Part 2 lands, the cart and wishlist live in localStorage.

## Commands

- Copy `.env.example` to `.env.local` and set `VITE_API_URL` (including `/api/v1`; it defaults to `http://localhost:8000/api/v1`). The backend allows CORS only from origins in its `FRONTEND_URLS` (default `localhost:5173` and `localhost:3000`), so a dev server that falls back to port 3001 gets blocked.
- `pnpm install`: pnpm is pinned via `packageManager` and `pnpm-lock.yaml` is committed.
- `pnpm dev`: serves http://localhost:3000. Host and port are set in `vite.config.ts`. `DISABLE_HMR=true` turns off HMR and file watching (an AI Studio leftover).
- `pnpm build`: runs `tsc -b && vite build`, so this is the type check. `tsconfig.app.json` is strict and enables `noUnusedLocals`/`noUnusedParameters`, which means unused imports fail the build.
- `pnpm lint`: runs `oxlint`.
- There is no test runner and no CI. To verify a change, build it, then run the dev server and use the page.

## Architecture

- **Entry:** `src/main.tsx` sets up `QueryClientProvider` and then `RouterProvider`. `src/router.tsx` creates the `queryClient` (5 min staleTime, no refetch on focus) and the router. The `queryClient` is passed in as router context.
- **Routing:** TanStack Router uses file-based routes in `src/routes/`. `@tanstack/router-plugin` generates `src/routeTree.gen.ts`, so never edit that file by hand. Route files stay thin:
  - `validateSearch` parses search params by hand (see `routes/shop.tsx`).
  - `loader` prefetches with `queryClient.ensureQueryData(xxxQueryOptions(...))`.
  - `component` renders a page from `src/pages/`.
  - `routes/__root.tsx` holds the layout (Header/Footer/CartDrawer/Toaster) and the root pending, error and not-found components. Its loader prefetches `/bootstrap` (store content, currency, shipping and payment methods) and applies the currency, so components read that data with `useBootstrap()` (a suspense query) and it is always defined. If the API is down, the root error component renders.
- **Content pages:** `/about`, `/shipping` (delivery policy), `/returns` (exchange policy), `/privacy` and `/terms` render `pages/ContentPage.tsx`. Title and body come from `GET /pages/{slug}`, edited in the backend admin (Content → Pages). The body is HTML sanitized by the API and styled by `.rich-text` in `src/index.css`. Contact details (email, phones, address) come from Store settings through `components/common/ContactDetails`, also shown below each policy.
- **Data layering:** pages → `src/queries/` (`*QueryOptions` + hooks; all keys live in `queryKeys.ts`) → `src/services/` → `apiFetch` (`src/lib/api.ts`).
  - `apiFetch` throws `ApiError` with `status` and the API's `{message, errors, code, issues}` body.
  - `allowNotFound` returns the 404 body for endpoints that answer `{product: null}`.
  - `apiErrorMessage(err, field)` reads a 422 field message.
  - Don't call `fetch` from components.
- **Client state:** Zustand stores live in `src/stores/`: `cartStore`, `wishlistStore`, `currencyStore`, `uiStore` (cart drawer). Components consume them through the facade hooks in `src/hooks/` (`useCart`, `useWishlist`, `useCurrency`, `useToast`). These hooks combine stores with `useShallow` and derive values; `useCart(options)`, for example, prices the local cart lines with `POST /cart/quote` (keyed on lines, coupon, delivery method and country). It overlays local quantities on the quoted items so steppers react instantly, and it drops lines the API reports as `unavailable`.
- **Persistence:** the cart and wishlist use zustand `persist` with a custom `StateStorage`. That storage keeps the legacy raw-array format in localStorage under `STORAGE_KEYS` (`src/utils/storage.ts`, `aura_premium_*_v1`), so carts saved before the migration still load. Only IDs, variant, and quantity are stored, and products are re-fetched from the API. Cart lines come from the quote, and wishlist products from `GET /products?ids=` on the Wishlist page. The coupon code is entered at checkout (not in the cart) and lives in `cartStore` in memory only. Bump the key version if you change the stored shape. `main.tsx` rehydrates both stores on the `storage` event so other tabs stay in sync.
- **Money:**
  - The API sends every amount **only in the visitor's currency**, decided server-side by IP (NPR for Nepal via `CF-IPCountry` or GeoIP, USD otherwise). Products, quotes and carts carry `price`/`totals` plus `currency`; there are no `*Npr` fields and no compare-at ("was") price, so a visitor can't see the other region's price. The frontend never converts: `formatPrice(amount)` / `<Price price>` format in the visitor's currency. Orders are formatted in their own `order.currency` (`formatPrice(x, { currency: order.currency })`).
  - `currencyStore.applyServerCurrency` takes the currency from `/bootstrap` `currency.suggested` (same IP decision); there is no manual toggle and the frontend never sends a currency.
  - Sizes are the sellable variants: `product.sizes` is `{label, price, stockStatus, stockCount}[]`, and a product with sizes shows its lowest size price ("From" on cards when they differ) and total stock. Use the selected or cart line's size for price and stock limits (`findSize`/`defaultSize` in `src/utils/variants.ts`); the quote prices each line at its size.
  - Price filters (`minPrice`/`maxPrice`) are typed in the visitor's currency; the API filters and sorts in that currency.
  - Never compute totals client-side. Shipping, coupons and tax come from the quote, and the order is re-priced server-side.
  - `orderService.submitOrder` sends an `Idempotency-Key`, kept in a ref per checkout attempt. A 409 sends the user to `/cart`, where the quote shows per-line `issues`, and 422 `errors` keys (`shippingAddress.email`, ...) map to form fields. No card data is collected or sent, since online payment isn't implemented. Payment methods carry a `region`: `nepal` (cash on delivery) or `international` (bank transfer arranged by email); checkout shows the ones for the chosen delivery country and the API enforces it.
- **Checkout form:** validation lives in `src/lib/validation.ts`. Shared domain types live in `src/types/store.ts`.

## UI & styling

- Tailwind v4 runs through `@tailwindcss/vite`. There is no `tailwind.config` file. Theme tokens are CSS variables in `src/index.css` (`--primary` obsidian, `--accent` peach-gold, etc.). Use the tokens instead of hex values.
- `src/components/ui/` holds shadcn-style primitives built on `@base-ui/react` (not Radix) and `class-variance-authority`. Use `cn` from `@/lib/utils`, which re-exports the `cn` npm package rather than `clsx`/`tailwind-merge`. Toasts use `sonner`. Icons come from `lucide-react`.
- `src/components/common/` holds the app-level wrappers (`Button`, `Price`, `Rating`, `EmptyState`, `LoadingState`, `WishlistButton`, `Breadcrumbs`). Reuse them instead of restyling per page.
- `ProductCard` intentionally has no corner badges (Bestseller, New, Low stock). The `isBestseller`, `isNewArrival`, and `stockStatus` fields still drive sorting, queries, and the low-stock notice on ProductDetails, so keep the fields but don't re-add the badges.

## Conventions & gotchas

- Imports use the `@/` alias, which maps to `src/` (`@/components/...`), and have no file extensions.
- Product, collection and brand images are absolute URLs from the API. The only bundled images are the logo and the hero fallback in `src/assets/images/`; import them so Vite hashes the names (`public/assets/.htaccess` caches `/assets` for a year).
- Categories, collections, shipping and payment methods are managed in the backend's Filament admin (`/admin`). Don't hard-code them, and treat shipping-method ids as open-ended strings.
- On some Windows setups the `pnpm` shim fails because of the space in the user path. In that case run the tools directly: `node node_modules/typescript/bin/tsc -b`, `node node_modules/vite/bin/vite.js build`.
