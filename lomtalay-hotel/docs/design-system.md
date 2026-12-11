# Design System — "Andaman low tide & mother-of-pearl"

Concept: the Andaman Sea at low tide, limestone cliffs, and **mother-of-pearl** (pearl inlay is a high Thai craft). Pearl is the brand's "luxury material", and it is used only on things the guest can press or interact with.

## Colour (tokens)
Tokens are named by role, not by colour. Change the values in `app/globals.css`, in the `@theme` block.

| Token | Value | Used for | Contrast |
|---|---|---|---|
| `canvas` | `#edf1ee` | Main background (cool limestone) | — |
| `canvas-2` | `#e1e8e4` | Alternating section background | — |
| `paper` | `#f8fbf9` | Raised surfaces such as dialogs and fields | — |
| `ink` | `#0c3334` | Body text and the primary button | 12.0:1 on canvas |
| `ink-soft` | `#4b6464` | Secondary text | 5.6:1 |
| `rule` / `rule-strong` | `#cfd9d4` / `#6f827c` | Decorative lines / field borders | rule-strong ≥ 3:1 |
| `tide` | `#1d6b66` | Links, icons and states | 5.5:1 |
| `deep` | `#082a2b` | Dark bands | canvas on deep 13.4:1 |
| `foam` | `#8fd8cc` | Accent, on dark backgrounds only | 9.3:1 |
| `gold` | `#c9a35a` | Review stars, on dark backgrounds only | 6.4:1 |
| `danger` | `#8a2f1d` | Error text and invalid field borders (`aria-invalid`) | 7.4:1 on paper |
| `success` | = `tide` | Semantic alias for confirmations ("sent", "opened") | 5.5:1 |
| `line` / `whatsapp` | `#06c755` / `#25d366` | Brand dots of the chat channels; decoration only, never for text | — |
| `--pearl-1` … `--pearl-5` | Five pearl colours | The single source for pearl: both the gradient (`--pearl-stops`) and the SVGs read these. Change pearl here, once | Decoration only |
| `--pearl-stops` | Pearl colour stops | Built from `--pearl-1…5`; used by the pearl button, the progress line and the cursor label | Decoration only |
| `--pearl` | Gradient | A ready-made 115° pearl built from `--pearl-stops` | Decoration only |

**Corner radius (3 levels, by hierarchy)** with the classes `rounded-frame` / `rounded-panel` / `rounded-field`
- `--radius-frame` 2rem: photo frames and dialogs
- `--radius-panel` 1.25rem: panels, tiles and rows
- `--radius-field` 1rem: form fields

**Shadows (5 levels, tinted with `deep`)**: change `deep` and every shadow follows.
| Class | Used on |
|---|---|
| `shadow-float` | Floating pill buttons, the cursor label, the bottom booking bar, close buttons over photos |
| `shadow-card` | Cards resting on a coloured band (day story) |
| `shadow-panel` | The booking panel in the hero |
| `shadow-modal` | Dialogs |
| `shadow-sheet` | Sheets that slide up from the bottom (the shadow casts upward) |

Decoration that isn't elevation, such as the hairline under the header, the sun's glow and two-tone rings, may still be written directly.

**Layers (z-index)**: use `z-(--z-…)`; `z-10/z-20` are for stacking inside a component only.
| Variable | Value | Used on |
|---|---|---|
| `--z-dock` | 30 | The bottom booking bar on phones |
| `--z-menu` | 35 | The phone menu (hangs below the header) |
| `--z-header` | 40 | The header and the floating pill button |
| `--z-dialog` | 50 | Every `Dialog` |
| `--z-toast` | 55 | The toast region (stays readable above an open dialog) |
| `--z-cursor` | 60 | The "view room" label that follows the mouse |

**Dialog backdrop**: `.backdrop-veil` is `deep` at 62% + a 6px blur (the full-screen photo viewer uses solid `deep`).

**Scrims**: `.scrim-hero` (full-bleed photos) and `.scrim-caption` (caption strip on photo tiles), both fading from `deep`.

**Motion**: one easing, `ease-out-soft`, across the whole site.
- In JS, import from `lib/motion.ts`: `EASE_OUT_SOFT` and `DURATION`
  - `instant` 0.15s
  - `fast` 0.35s
  - `base` 0.5s
  - `morph` 0.7s
  - `slow` 0.9s
- In CSS, `--duration-photo` (1.4s) is the photo zoom on hover (`duration-(--duration-photo)`).

**Focus ring**: its colour follows the background automatically.
- Light backgrounds use tide (5.5:1)
- Areas marked `.on-dark` use foam (9.3:1)
- Light islands inside a dark area (e.g. the booking panel) are marked `.on-light`
- Buttons that float across sections use a two-tone ring (paper inside, ink outside)

## Typography
- **Display: Trirong** (Cadson Demak), a classic Thai serif with a matching Latin, at weights 300/400
- **Text/UI: Anuphan**, a modern variable Thai sans, at weights 400/500/600
- **Sizes and leading:**
  - Thai body 17px, line-height 1.75
  - Thai headings line-height 1.3
  - English headings line-height 1.08, tracking −0.01em
- **Type scale (fluid)**: use the classes below instead of `text-[clamp(…)]`. The values live in `--fs-*` in `globals.css`; Thai automatically steps one size down through `:lang(th)`.
  | Class | Used on |
  |---|---|
  | `text-display` | The hero headline (one per page) |
  | `text-h1` | Page titles, e.g. a room name |
  | `text-h2` | Section headings (`SectionHeading` size md) |
  | `text-h3` | Subheadings, dialog titles, large tiles (`SectionHeading` size sm) |
  | `text-h4` | Names in lists (rooms, packages), prices, review quotes |
  | `text-numeral` / `text-wordmark` | The review score / the brand name in the footer (decorative) |
  | `text-price` | Package prices; a fixed 2rem so the price and the book button wrap the same at every width |
  | `text-meta` | Small UI text, 0.95rem |
- **Don'ts:**
  - No letter-spacing and no all-caps on Thai
  - No `word-break: break-all`
  - Don't break Thai headlines with spaces; set the lines yourself in `hero.titleLines`

## Core components
- **`IconButton`** (`components/ui/icon-button.tsx`) for every icon-only button: close, previous/next, +/−, chat and menu
  - Sizes `md` 44px / `lg` 48px
  - Tones `outline` / `glass-light` / `glass-dark` / `plain`
  - `spin` for close buttons, `fillOnHover` for +/− buttons
  - Always pass `label`: it is the name screen readers announce
  - Position and responsive visibility go on a wrapper, not in `className`
- **`Dialog`** (`components/ui/dialog.tsx`): every modal on the site uses it (room dialog, booking sheet, photo viewer)

  | presentation | Use when | Motion |
  |---|---|---|
  | `center` | Short content | Fade + scale 0.97 → 1 |
  | `sheet` | Forms the thumb must reach (booking); a centred card from md | Springs up from the bottom (`SPRING.glide`); from md, the card's fade and scale |
  | `adaptive` | Long content (room details): a sheet on phones, a centred card from sm | Sheet / card by screen size |
  | `fullscreen` | Photos and media, with `tone="dark"` | Fade |

  - **No sideways jump:** opening a dialog locks scrolling with `overflow: hidden` on `<html>`, and `scrollbar-gutter: stable` (globals.css) keeps the scrollbar's space, so the page doesn't shift by its width on open and close
  - **Layout and motion stay in step:** each presentation's position classes and the breakpoint from which it is a centred card live in one record, `components/ui/dialog-layout.ts`. The motion is read from that breakpoint, so a centred card always fades and a bottom sheet always slides off the bottom. `tests/unit/dialog-layout.spec.ts` checks the two agree; `tests/e2e/dialog.spec.ts` checks the booking sheet's exit at 1440/800/700/390px
  - **Size:** `size` sm/md/lg = 32/42/64rem
  - **Name:** pass either `labelledBy` or `label` (enforced by the type)
  - **Back button:** `historyUrl` makes the phone's Back button close the dialog
  - **Backdrop click:** set `dismissOnBackdrop={false}` for forms whose input must not be lost
  - **Parts:** `DialogHeader` (grab handle + title + close button), `DialogBody` (the scrolling part), `DialogClose` (`floating` = top-right corner over a photo)
  - **Open/close:** mount it only while open and wrap it in `<AnimatePresence>` at the caller, so the content stays during the exit animation
  - **Portal and inert:** portals to `<body>` and makes the rest of the page `inert` (`hooks/use-inert-outside.ts` is reference-counted, so overlays can follow each other, e.g. room → booking sheet, safely)
  - **Behaviour from `useDialog`:** focus trap, Esc, focus return, scroll lock and bfcache
  - **Never nest a Dialog in a Dialog:** close the current one and open the next instead
  - **The phone menu is not a dialog:** it is a disclosure whose toggle in the header must stay usable, but it uses the same `useInertOutside`
- **`Badge`** (`components/ui/badge.tsx`): capsule labels that are **not interactive**. If it must be pressed, use a button (or a future `FilterChip` with `aria-pressed`).

  | tone | Use when |
  |---|---|
  | `solid` | A value that must stand out, e.g. the number of nights |
  | `highlight` | Promo labels such as "Most popular", **on dark backgrounds only** (foam fails contrast on light) |
  | `outline` | Supporting facts, e.g. what a package includes. Border and text follow the surface through `--badge-ring` / `--badge-ink` (`.on-dark`) |
  | `glass` | Labels over a photo |
  | `pearl` | A label that says the area can be pressed (the cursor label) |

  - **Sizes:** `xs` / `sm` / `md` / `lg`
  - **Icon:** `icon` is hidden from screen readers; the text must carry the meaning on its own
  - **With motion:** use `badgeClass({ tone, size })` and put the animation on the caller (the nights chip, the cursor label)
  - **Local tweaks:** change the border on hover with `group-hover:[--badge-ring:…]`
- **Forms** (`components/ui/form/`) build every form. The full set is on the `/en/styleguide/` page (demo builds only).

  | Component | Used for |
  |---|---|
  | `Field` | Box + label + hint + error. Creates `id` / `aria-describedby` / `aria-invalid` for the control inside through context; `trailing` holds a chip beside the label |
  | `TextInput` / `DateInput` / `TextArea` / `Select` | Used inside `Field`. `DateInput` sets `lang="en-CA"` itself, `TextArea` has a counter (`showCount`, kept out of the field's name), `Select` is the browser's own select |
  | `Checkbox` | Long labels that may contain links, e.g. PDPA consent |
  | `Stepper` | A +/− number; at its limits it uses `aria-disabled`, so focus never drops |

  - **Rules:**
    - Mark only the optional fields "(optional)"; no asterisks
    - Validate on leaving a field (blur) and on submit, never while typing (`useTouched`)
    - On a failed submit, move focus to the first invalid field
    - Field text is never below 16px on phones (`--fs-input`)
  - **States:** default / hover / focus (pearl halo) / invalid (`danger` border + a message under the field, or `describedBy` pointing at a shared message) / disabled (faded to 55%)
- **Buttons**: use `Button` (`components/ui/button.tsx`) or `buttonClass()` (`button-class.ts`, server-safe). **Never write the `.btn-*` classes by hand and never override them with `!important`.**

  | variant | Use when |
  |---|---|
  | `primary` | The main action of a view (book, send) |
  | `pearl` | The featured action on the hero or a featured package |
  | `quiet` | Secondary actions; the hairline follows the surface (`--btn-ring` switches under `.on-dark`) |
  | `glass` | Buttons over a photo: frosted paper, fixed hairline |

  - **Sizes:** `sm` 44 / `md` 48 / `lg` 52 / `xl` 56px (`--btn-h-*`). Defaults: primary/pearl = `lg`, quiet/glass = `md`. Never below 44px (touch target).
  - **`shape="circle"`:** an icon button with the same pearl sheen; requires `label`. Plain icon buttons (close, stepper) use `IconButton`. `label` is not allowed on pills, so the accessible name always matches the visible text.
  - **`compact`** narrows the side padding to px-5 for tight bars. Never pass padding or height through `className`: Tailwind orders its CSS by utility, not by the order in the string, so it can lose to the size.
  - **`block`** is full width, **`elevated`** is for floating buttons (shadow + two-tone focus ring), **`href`** turns it into a link with the same look
  - **`disabled` / `loading`:** use `aria-disabled`, so the button keeps focus but does nothing (a disabled link also drops its `href`). `loading` adds `aria-busy` and a spinner over the label (the width holds); with reduced motion the spinner breathes instead of spinning.
- **Surfaces**: use `Surface` / `surfaceClass()` (`components/ui/surface.tsx`, server-safe and usable on `motion.div`). Don't combine `bg-paper + ring + shadow + rounded` by hand.

  | tone | Made of | Use when |
  |---|---|---|
  | `paper` | Solid paper, ink text | The default |
  | `glass` | Frosted glass: 85% paper, 60% edge, blur-xl (**one recipe for panels**); sets `.on-light`. Opaque enough to keep small ink-soft text at ≥ 4.5:1 even when the booking bar passes over dark bands | Over photos: the hero booking panel, the mobile booking bar |
  | `deep` | Deep sea; sets `.on-dark` | Result boxes, samples on dark |
  | `tint` | A faint lift, `canvas/7%` | On dark bands, e.g. the featured package |

  | elevation | Shadow | Use when |
  |---|---|---|
  | `flat` | None (paper gets a `ring-rule` hairline) | Boxes in the flow, e.g. the price aside |
  | `float` | `--shadow-float` (paper gets a hairline too) | Floating over the page: toasts, the booking bar, the cookie banner |
  | `card` | `--shadow-card`, no hairline | Cards on a coloured band |
  | `panel` | `--shadow-panel` | The main panel on the hero |

  - `--shadow-modal` / `--shadow-sheet` belong to `Dialog` only
  - Padding: `none` / `sm` p-4 / `md` p-6 / `lg` p-7. For a different value at a breakpoint pass `md:p-8` in className; never pass a base padding (for a custom set use `padding="none"`)
  - Radius: `panel` / `frame` / `pill` / `none`
  - Photos with rounded corners are not Surfaces (they are media)
  - Glass that isn't a panel keeps its own recipe: the header bar (`canvas/85`, blur-xl) and the small glass in `Badge` / `IconButton` (`paper/90`, blur)
- **Feedback**: the main rule is **a message sits next to what caused it**.

  | Use | When | Examples |
  |---|---|---|
  | `StatusMessage` (`components/ui/status-message.tsx`) | Results tied to a form or a part of the page | The booking bar's error line, the demo result (`variant="panel" reveal`), "sent" |
  | `useToast()` (`components/ui/toast.tsx`) | Results with no place on screen | The browser blocked the booking tab, background results, after a dialog closed |

  - **Tones:** `info` / `success` (`--color-success` = tide) / `error` (`danger`). Success and error carry a glyph, so state never rests on colour alone; the text must make sense on its own
  - **Live regions:** must be in the DOM from page load, then change their content. Never mount a region together with its text: screen readers may not announce it
  - **Toasts:**
    - success/info leave after 5 seconds (`TOAST_TIMEOUT`); errors stay until dismissed
    - Hover or focus pauses the timer (each holds it on its own), Esc closes, toasts never take focus, at most 3 at a time
  - **Layer and inert:** the toast region sits at `--z-toast` (55) and has `data-inert-exempt`, so toasts are still announced and usable while a `Dialog` is open
    - Tab from the dialog's last control continues into the toasts and back to the dialog; Esc with focus in a toast closes only that toast and returns focus where it came from
  - **Form errors are never toasts:** show them at the field (`Field`) and move focus there
- **`.field` inputs** have the states default / hover / focus (pearl halo) / invalid (`aria-invalid="true"` gets a `danger` border + halo, and `aria-describedby` points at the error message)
- **`SectionHeading`** is used by every section heading (sizes md/sm, tones light/dark)
- **`Photo` / `ParallaxImage`** for every photo (multi-size AVIF/WebP, see CUSTOMIZE.md)

**Deliberate exceptions (illustration colours, not tokens):**
- The day story's sky palette, which has to be interpolated in JS
- `MAP_SHADES`, the water and land colours of the map

## Layout
Left-aligned by default, on an asymmetric 12-column grid. Content is at most 1280px wide; the vertical rhythm between sections is `clamp(4.5rem, 10vw, 8.5rem)`.

No small labels above headings, no " · " separators, no "→" in buttons, and no identical shadowed cards in every section.

## Motion principles
1. **One signature moment**: the "A day at Lomtalay" section — the sky changes colour, the sun arcs and sets, the moon rises and the stars fade in.
2. **Only two automatic animations**: the hero on load (pure CSS) and the day story. Everything else is a micro-interaction that answers something the guest did.
   - **Scroll-linked** motion (parallax, the tide in the footer wordmark) doesn't count as automatic: it stops the moment the guest stops scrolling
   - **Never** fade or slide every section in as it scrolls into view (a template tell)
3. **Standard easing** is `cubic-bezier(.22,1,.36,1)`. Springs come only from the tokens in `lib/motion.ts`: **never write stiffness/damping in a component**.

   | `SPRING.*` | Use when | Examples |
   |---|---|---|
   | `pop` | Something small appears or confirms; a little overshoot | The nights chip, the copied tick, map pins, the cursor label |
   | `follow` | Tracks the pointer or the scroll and must keep up; no overshoot (so a rolling digit never flashes its neighbour) | Cursor, magnetic pull, reading progress, SlidingNumber |
   | `glide` | A surface travels into place | Sheets, the mobile booking bar, the floating button |
   | `drift` | Slow, with weight | The hero's depth layers on the mouse, the review score counting up |

   - **CSS transitions:** Tailwind 4's `translate-*`, `scale-*` and `rotate-*` set the individual `translate` / `scale` / `rotate` properties, not `transform`. A hand-written list must name those: `transition-[color,translate]`, never `transition-[color,transform]`, or the movement snaps instead of easing. The built-in `transition-transform` already covers all four. `tests/unit/transitions.spec.ts` checks the source, and `tests/e2e/motion.spec.ts` checks the rendered pages (which also catches a CSS-file transition such as `.btn-*` on an element given a movement utility)
4. **Depth = looking through a window**, not 3D rotation.
   - The hero has 3 layers: the photo (far), sea mist (middle), the cliff in front (near). Each moves with scroll and the mouse at its own speed; farther layers move less
   - Photos drift a little slower than their frame (`ParallaxImage`, ±4–8%), driven by a **CSS scroll-driven animation** (`animation-timeline: view()`, measured on the frame through a `view-timeline` with inset 0), with no JS while scrolling. Browsers without support get the same drift from Motion (values match to 0.01px), applied to the same element so the photo is never remounted
     - **Rule:** every ancestor of such an animated photo must clip with `overflow: clip`, never `overflow: hidden` (hidden is a scroll container, so the timeline would track a box that never scrolls and the photo would freeze). `tests/e2e/motion.spec.ts` guards this
   - Transform-based, no extra libraries, no WebGL (except the footer wordmark's tide, which moves the `background-position` of one element)
5. **Pearl catches the light**: pearl surfaces (`.btn-pearl`, `.pearl-live`) take the light's direction from the mouse, each on its own, through `--pa` / `--px` / `--py` / `--pi` (`hooks/use-pearl-light.ts`). On touch devices they turn slowly with scrolling instead.
6. **Reduced motion** removes every animation and transition (see the end of `globals.css`):
   - The day story becomes a swipeable row
   - Lenis is off
   - The cursor label is off
   - View transitions are off
   - Every parallax layer is at 0
   - The tide is a still frame at half height
   - No pearl listeners are attached
   - Dialogs open and close instantly, with no fade (Motion's `reducedMotion="user"` only drops transforms, so `Dialog` sets a zero-length transition itself)

## Micro-interactions
| Where | Behaviour | Files |
|---|---|---|
| `Button` (`.btn-primary / pearl / quiet / glass`) | A pearl sheen sweeps across on hover/focus; presses to 0.97 | `globals.css` |
| `.link-draw` links | The underline draws in from the left and leaves to the right | `globals.css` |
| Header | Transparent, then solid; slides away on scroll down and back on scroll up (at once when keyboard focus enters it); its book button hands over to a floating pill only once the header has mostly left, so the two never overlap; a pearl reading-progress line; the menu icon turns into an X; the language button rolls its letters | `sections/header.tsx`, `hooks/use-scroll-direction.ts` |
| Booking bar | Rolling numbers (SlidingNumber), the nights chip pops in, fields nudge on an error (WAAPI), the demo result slides down, a pearl halo around the focused field, the search button shows loading while handing over to the booking engine (and recovers on Back, on returning to the tab, or after 8s) | `booking/booking-form.tsx` |
| Rooms | Clip-reveal photo change when pointing at a room name, a tide line marks the selected room, a "view room" cursor label, the dialog grows out of the photo (shared layout) | `sections/rooms.tsx`, `motion-primitives/cursor-label.tsx` |
| Packages | Rows brighten, a pearl line draws along the edge, the featured package has a running sparkle | `sections/offers.tsx`, `border-beam.tsx` |
| Reviews | Crossfade + blur between quotes, swipeable, ←/→ buttons, position ticks | `sections/reviews.tsx` |
| Experiences | Slow photo zoom, the caption lifts, light follows the mouse | `sections/experiences.tsx`, `glow-card.tsx` |
| Map | Pointing at or focusing a place grows its pin and draws the route | `sections/location.tsx` |
| FAQ | One answer at a time, smooth expand/collapse, + turns into − | `sections/faq.tsx` |
| Contact | Icons tilt, the copy button turns into a tick + "Copied" | `sections/contact.tsx`, `ui/copy-button.tsx` |
| Page change | Crossfade with View Transitions; the room photo in the dialog flies into the room page's hero (`view-transition-name: room-photo`) | `globals.css`, `sections/rooms.tsx`, `rooms/[slug]/page.tsx` |
| Hero depth | 3 layers move with scroll and the mouse at different speeds; the text rises and fades as you scroll past | `sections/hero-depth.tsx` |
| Photos in frames | Day story card photos move against the track; the large room photo, the room page hero and the experience tiles drift slower than their frames (room page and experiences use CSS scroll-driven animation) | `motion-primitives/parallax-image.tsx`, `sections/day-story.tsx`, `sections/rooms.tsx` |
| Room gallery | Thumbnails zoom slowly on hover; a full-screen viewer with ←/→, swipe or buttons; the position dot stretches; Esc/Back closes and returns focus | `rooms/room-gallery.tsx` |
| Pearl light | Pearl buttons and the progress line shift their sheen angle and highlight with the mouse | `hooks/use-pearl-light.ts`, `globals.css` |
| Footer | Foam water rises through the wordmark as the page reaches its end, with a wave edge (`.tide-text`, CSS scroll-driven; reduced motion or no support = a still frame at half height); the letters fill on hover | `sections/footer.tsx`, `globals.css` |
