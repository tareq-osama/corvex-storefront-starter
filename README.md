# LEVELSEVIN Website

The customer-facing website and headless commerce storefront for
**LEVELSEVIN**, a boutique specializing in فساتين السهرة (evening dresses) —
the flagship Balrin (بالرين) collection.

The application combines a brand landing page with product discovery, cart,
member account, and checkout flows backed by the Corvex commerce API.

## Implemented Features

- Arabic (RTL) brand landing page with hero, featured collection, brand pillars, story, FAQ, and newsletter sections
- Product listing, product details, search, categories, and CMS collections
- Anonymous and authenticated carts with quantity updates and discount codes
- Member registration, login, logout, profile, shipping addresses, orders, and purchases
- Stripe checkout for paid orders and instant claims for free digital products
- Download access for purchased digital products
- Responsive storefront shell, cart drawer, loading states, and toast notifications

## Technical Stack

| Area | Implementation |
|---|---|
| Framework | Next.js 16.2.9 App Router |
| UI | React 19.2.4, TypeScript 5, Tailwind CSS 4 |
| Components | Radix UI primitives, Lucide icons, Sonner notifications |
| Client data | TanStack React Query 5 |
| Commerce backend | Corvex headless commerce API |
| Payments | Stripe.js and React Stripe.js |
| Validation | Zod 4 |
| Testing | Vitest 4 integration tests |
| Linting | ESLint 9 with Next.js Core Web Vitals and TypeScript rules |
| Package manager | pnpm, lockfile version 9 |

## Architecture

The browser calls this application's `/api/bff/*` route handlers instead of
calling Corvex directly. The BFF sends server-to-server requests to Corvex and
keeps member and anonymous-cart tokens in first-party `httpOnly` cookies.

- `lib/corvex/client.ts` is the typed, server-only Corvex fetch wrapper.
- `lib/corvex/cookies.ts` manages member and cart session cookies.
- `lib/corvex/cart-proxy.ts` reads cart credentials and persists anonymous cart sessions.
- `lib/hooks/` contains React Query hooks used by client components.
- `lib/image.ts` resolves Corvex and R2 image paths through the backend `/v/` proxy.
- Stripe PaymentIntents are created through Corvex; the browser confirms payment with Stripe.js.
- React Query uses a two-minute default stale time and does not refetch on window focus.

## Project Structure

```txt
app/
|-- api/bff/              # Server-side Corvex proxy routes
|-- account/              # Profile, addresses, orders, and purchases
|-- cart/                 # Cart page
|-- categories/[slug]/    # Category product listings
|-- checkout/             # Stripe checkout flow
|-- login/ and signup/    # Member authentication
|-- products/             # Product listing and detail pages
|-- search/               # Product search
|-- layout.tsx            # Root metadata, fonts, and store shell
`-- page.tsx              # Brand landing page
components/
|-- home/                 # Landing-page sections
|-- store/                # Commerce UI and cart state
`-- ui/                   # Shared UI primitives
lib/
|-- corvex/               # Corvex API client, cookies, and cart helpers
|-- hooks/                # React Query hooks
|-- types/                # Account, CMS, and store types
`-- image.ts              # Corvex/R2 image URL resolver
public/                   # Runtime images and logos
tests/integration/        # Live BFF integration tests
```

## Storefront Routes

| Route | Purpose |
|---|---|
| `/` | Brand landing page |
| `/products` | Product catalog |
| `/products/[handle]` | Product details, claim, and downloads |
| `/categories/[slug]` | Category product listing |
| `/search` | Product search |
| `/cart` | Shopping cart |
| `/checkout` | Authenticated checkout |
| `/login`, `/signup` | Member authentication |
| `/account` | Member profile |
| `/account/addresses` | Shipping-address management |
| `/account/orders` | Order history |
| `/account/purchases` | Purchase and download history |
| `/api/bff/*` | Browser-facing backend-for-frontend API |

## Local Development

Prerequisites:

- Node.js 20.9 or newer
- pnpm
- A running Corvex backend and configured Corvex workspace
- Stripe test-mode keys when testing paid checkout

Install dependencies and create the local environment file:

```bash
pnpm install
cp .env.local.example .env.local
```

Update `.env.local`, then start the storefront:

```bash
pnpm dev
```

The default Next.js development URL is `http://localhost:3000`. If Corvex is
already using port 3000, run the storefront on another port:

```bash
pnpm dev -- -p 3001
```

## Environment Variables

Copy `.env.local.example` to `.env.local` and configure:

| Variable | Required | Purpose |
|---|---|---|
| `CORVEX_API_URL` | Yes | Server-only Corvex backend base URL |
| `NEXT_PUBLIC_CORVEX_API_URL` | Yes | Public Corvex origin used for proxied product images |
| `NEXT_PUBLIC_WORKSPACE_ID` | Yes | Corvex workspace/client portal slug |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | For paid checkout | Stripe publishable test or live key |
| `NEXT_PUBLIC_SITE_NAME` | No | Store name shown in shared storefront UI |

Do not expose Corvex member/cart tokens or Stripe secret keys through
`NEXT_PUBLIC_*` variables.

## Commands

```bash
pnpm dev          # Start the Next.js development server
pnpm build        # Create a production build
pnpm start        # Serve the production build
pnpm lint         # Run ESLint
pnpm test         # Run integration tests once
pnpm test:watch   # Run integration tests in watch mode
```

## Integration Tests

The Vitest suite exercises the storefront BFF over HTTP against a real, seeded
Corvex workspace. It covers products, categories, CMS collections, carts,
authentication, accounts, addresses, orders, purchases, and Stripe checkout.

1. Copy `.env.test.example` to `.env.test`.
2. Configure the Corvex URL, storefront BFF URL, test member, Stripe test keys,
   and seeded fixture handles/slugs.
3. Start Corvex at `CORVEX_API_URL`.
4. Start this storefront at `BFF_URL`.
5. For paid checkout tests, run:

```bash
stripe listen --forward-to <CORVEX_API_URL>/api/webhooks/stripe
```

Then run:

```bash
pnpm test
```

## Product Line

The **Balrin** (بالرين) collection — 20 evening dresses across four color
families (gold / ذهبي, silver / فضي, black / اسود, white / ابيض) and two
lengths (long / طويل, short / قصير). Categories are derived from product tags
(see `lib/corvex/categories.ts`) rather than a Corvex-managed category table —
the public Corvex store API only exposes categories as read-only, and no MCP
tool or write endpoint currently exists to create them.

Prices are currently placeholder (0 TRY) and must be set to real values before
public sale.
