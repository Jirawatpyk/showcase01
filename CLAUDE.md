# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

- `lomtalay-hotel/` — the product: a bilingual (TH/EN) boutique-hotel website template sold to hotels, demo brand "Lomtalay Hideaway / ลมทะเล ไฮด์อะเวย์". All commands below run from this folder.
- `abyss-*.html` at the root are unrelated standalone showcase pages.
- CI: `.github/workflows/ci.yml` runs typecheck → lint → build → Playwright (unit + desktop + mobile) on every PR and push to `main`.

**Next.js 16.5 has breaking changes from what you may know** (see `lomtalay-hotel/AGENTS.md`): read the relevant guide in `lomtalay-hotel/node_modules/next/dist/docs/` before writing Next-specific code. Stack: React 19, Tailwind CSS 4 (CSS-first `@theme`, no tailwind.config), Motion (`motion/react`), Lenis, TypeScript.

## Commands (in `lomtalay-hotel/`)

```bash
npm run dev          # http://localhost:3000/th/
npm run build        # static export → out/
npm run typecheck    # tsc --noEmit
npm run lint         # eslint .
npm test             # all Playwright projects (unit, desktop, mobile)
npm run test:unit    # pure-function tests, no browser
npm run test:e2e     # desktop + mobile
npx playwright test tests/e2e/dialog.spec.ts --project=desktop -g "photo viewer"   # one test
```

- `predev` / `prebuild` / `pretypecheck` run `scripts/build-images.mjs` (sharp), which writes AVIF/WebP variants to `public/images/_r/` and the manifest `lib/generated/images.json`. Both are git-ignored; typecheck fails without the manifest, so run through npm scripts rather than bare `tsc`.
- **E2E tests run against the built site, not the dev server**: Playwright serves `out/` on port 4321 (`reuseExistingServer` locally). Run `npm run build` before e2e, or the tests check a stale build. On Windows a running `serve` locks `out/`; stop it before rebuilding (otherwise `ENOTEMPTY`).
- `tests/e2e/fixtures.ts` fails any test that logs a console error or page error (hydration mismatches included). Import `test`/`expect` from `./fixtures`, not from `@playwright/test`.
- Tests run with motion on; use `test.use({ reducedMotion: "reduce" })` for the reduced-motion path. Playwright waits for `aria-disabled` to clear before clicking, so pass `{ force: true }` to simulate pressing a disabled control.

## Architecture

**Static export, no backend** (`output: "export"`, `trailingSlash: true`, `images.unoptimized`). Booking hands the guest off to the hotel's own booking engine; contact goes to LINE / WhatsApp / email. Nothing personal is stored.

- **`config/site.ts`** is the one file a buyer edits: hotel data, contacts, the booking engine, GA4, and `demo`. When `demo: true`:
  - the booking form shows the engine URL instead of navigating,
  - the footer shows a demo notice,
  - `/[locale]/styleguide/` exists (it calls `notFound()` otherwise).

  `analytics.ga4Id` gates the PDPA cookie banner and GA loading. To exercise non-demo paths, temporarily edit this file, build, test, and restore it.
- **Routing:** `app/(index)/` is the root language picker. `app/[locale]/` covers `th` and `en`, with `generateStaticParams` + `dynamicParams = false`; room pages are under `rooms/[slug]`.
- **Content and i18n:** `content/types.ts` defines `Dictionary`, and `content/th.ts` + `content/en.ts` implement it. Every new string needs all three. `content/catalog.ts` holds rooms/packages/reviews as bilingual records. `lib/i18n.ts` provides `getDictionary`, `t()` and `formatPrice`.
- **Booking:** `lib/booking.ts` has one adapter per engine (`template`, `cloudbeds`, `contact`) plus validation and `assertSafeUrl`.
  - `lib/search-store.ts` shares dates/guests across every booking form.
  - `lib/booking-events.ts` (`openBooking`) opens the booking sheet from anywhere.
  - `components/booking/booking-dock.tsx` owns the mobile bar, the sheet and the cookie banner.
- **Images:** always render photos through `components/ui/photo.tsx` (or `ParallaxImage`), which reads the generated manifest for `srcset`. Adding a photo = drop it in `public/images/` and reference `/images/<name>`.
- **Server vs client:** pages are server components. A constant that a server page imports must not live in a `"use client"` module, because it arrives as `undefined`; this is why `components/styleguide/copy.ts` is separate. The class helpers `buttonClass` / `surfaceClass` / `badgeClass` are server-safe.
- **Providers:** `components/providers.tsx` wraps `[locale]` pages with `MotionConfig reducedMotion="user"`, Lenis, pearl light, click tracking and `ToastProvider` (`useToast` throws outside it).

## Design system — the rules that matter

The full spec is `lomtalay-hotel/docs/design-system.md` (tokens, components, motion principles, micro-interaction list). The `/en/styleguide/` page shows every component live. When you add or change a pattern, update that doc.

- **Tokens:** use the tokens in `app/globals.css` (`@theme` colours, `--shadow-*`, `--radius-*`, `--fs-*` type scale via `text-h1…`, `--z-*` layers via `z-(--z-dialog)`), never raw values. Dark areas get `.on-dark`, and light islands inside them get `.on-light`; focus rings, Badge and quiet Button borders follow from that.
- **Use the components, not their CSS:**
  - `Button` / `buttonClass` (never write `.btn-*` by hand or `!important`)
  - `Surface` / `surfaceClass` (tone × elevation)
  - `Badge`
  - `IconButton` for icon-only buttons
  - `Dialog` for every modal: mount only while open, inside `<AnimatePresence>`
  - `components/ui/form/*` (`Field` wires id / aria-invalid / aria-describedby into the control)
  - `StatusMessage` for inline results; `useToast` only for results with no place on screen
- **Don't pass base padding or height through `className`** to `Button` / `Surface`. Tailwind orders its CSS by utility, not by position in the string, so it can lose to the size; use `size` / `compact` / `padding` instead.
- **Accessibility patterns are load-bearing:**
  - Live regions are always mounted; only their content changes.
  - Disabled controls use `aria-disabled` (focus stays).
  - `useDialog` gives the focus trap, Esc, Back button via `historyUrl`, focus return and bfcache.
  - `useInertOutside` makes the rest of `<body>` inert (ref-counted); the toast region is `data-inert-exempt`.
- **Motion** (`lib/motion.ts`):
  - One easing (`EASE_OUT_SOFT`), `DURATION.*`, and springs only from `SPRING.pop / follow / glide / drift` (no inline stiffness/damping).
  - In a hand-written transition list, name `translate` / `scale` / `rotate`, not `transform`: Tailwind 4's `translate-*` / `scale-*` / `rotate-*` set those properties, so `transition-[color,transform]` makes them snap (`tests/unit/transitions.spec.ts`).
  - Only the hero load and the day story animate on their own; everything else answers the guest or is scroll-linked. Don't add fade-in-on-scroll to sections.
  - Reduced motion must remove all animation.
- **CSS scroll-driven animation** (`ParallaxImage`, footer `.tide-text`) uses `animation-timeline` with a Motion fallback. Every ancestor of such an element must use `overflow: clip`, never `overflow: hidden`: hidden makes a scroll container and freezes the timeline. `tests/e2e/motion.spec.ts` guards this.
- **Visual changes:** refactors are expected to keep pages pixel-identical. Compare full-page before/after screenshots of the built site (reduced motion) at 1440 and 390 for `/th/`, `/en/` and a room page.

## Docs

`lomtalay-hotel/docs/`:
- `design-system.md` (English): design-system spec
- `CUSTOMIZE.md` (Thai): buyer's guide
- `system-design.md`: deployment/CMS decisions
- also `research.md`, `ux-plan.md`, `sales-kit.md`, `photo-credits.md`

`lomtalay-hotel/README.md` is in Thai. Demo photos are from Unsplash and are not part of the sold package.
