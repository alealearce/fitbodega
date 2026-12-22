# FitBodega — Design Spec (BINDING)

Design system: **"Cinematic Training"** (set 2026-12-22, replaces the type-only
"Brutalist Sanctuary" look; its corners, surfaces and lime are kept). The
references are Nike Running and Satisfy: dark, photograph-led, film-like.
Source of truth for tokens: `tailwind.config.ts` + `app/globals.css` +
`lib/config/site.ts` (COLORS). Photos: `lib/photos.ts`.

## The four parts of the look

1. **Photographs lead, type follows.** Every top-level page opens on a full
   frame (`components/ui/CinePhoto.tsx`). Headlines are kept small enough that
   the picture is what a reader sees first (his note, 2026-12-22: "make the
   letters a bit smaller so the graphics stand out"). Do not scale type back up.
2. **One grade on every photo.** `CinePhoto` applies `.cine-grade` (less
   colour, more contrast, darker) and a scrim. Never place a raw photo.
3. **Film grain** over the whole page (`body::after` in `globals.css`).
4. **Lime is a signal, not a surface.** Kicker bars, one italic line in a
   headline, numbers, buttons and links. No full lime sections; the one lime
   block left is the number-one card on each Top 100 list.

## Photography

- Files live in `/public/photos` as `<id>-900.webp` and `<id>-2000.webp`, and
  are listed in `lib/photos.ts`. The build fails if a listed photo has no file.
- Free-licence stock for now. A photo never claims to show a named gym, person
  or place on a list: captions state counts and dates, nothing about the frame.
- People in motion, low light, weather, real sweat. No studio stock smiles, no
  illustration.

## Non-negotiables

1. **0px corners everywhere.** The Tailwind radius scale is already zeroed —
   never add inline `border-radius`, never use `style={{borderRadius}}`.
   Roundness is the enemy of this system.
2. **No 1px borders or divider lines.** Sectioning = background shifts between
   surface levels. If an input NEEDS a boundary for accessibility, use
   `style={{ boxShadow: "inset 0 0 0 1px rgba(72,72,71,0.3)" }}` (ghost border),
   never `border border-outline-variant`.
3. **No drop shadows, no hover:-translate-y lifts.** Hover = background tonal
   shift (`hover:bg-surface-input`, `hover:bg-surface-bright`) or text →
   `hover:text-primary`. `shadow-card` is mapped to none; do not add shadows.
4. **No emojis. Ever.** UI, emails, OG images, placeholders. Use lucide-react
   icons sparingly, or bold typography (first letter monograms). Typography first.
5. **No FAQ sections, no generic SaaS layouts.** Editorial magazine structure:
   aggressive whitespace, asymmetry, full-bleed imagery, typographic lists.

## Surfaces (tonal layering — "depth is felt, not seen")

- Level 0 page void: `bg-bg` (#0e0e0e)
- Level 1 section shift: `bg-surface-low` (#131313)
- Level 2 cards/interaction: `bg-surface-card` (#1a1a1a)
- Inputs / lifted: `bg-surface-input` (#262626), emphasis `bg-surface-bright` (#2c2c2c)
- Never `bg-white`, `bg-[#ffffff]`, or light backgrounds.

## Accent

- Electric lime `bg-primary` (#d1fc00) with `text-primary-on` (#161900) text.
- Pale partner `primary-container` (#f4ffc6); gradient CTA: `bg-lime-gradient`.
- Accent text (ratings, kickers, links-on-hover): `text-primary`.
- Errors: `text-error` (#ff7351).

## Typography

- Display headings: `font-serif` (= Barlow Condensed 800) + `uppercase`. Use the
  scale `text-display-2xl/xl/lg/md/sm`; italic + `text-primary` marks the one
  line that matters in a headline.
- Body: `font-sans` (= Inter).
- Labels, kickers, counts, buttons: `text-label-md` / `text-label-sm` +
  `uppercase`. These are always IBM Plex Mono (forced in `globals.css`).
- Kicker pattern used everywhere:
  ```tsx
  <div className="flex items-center gap-3 mb-4">
    <span className="w-7 h-[3px] bg-primary" aria-hidden />
    <p className="text-label-md uppercase text-primary">Kicker text</p>
  </div>
  ```

## Components

- **Primary button:** `px-8 py-4 bg-primary text-primary-on text-label-md uppercase hover:opacity-90`.
- **Secondary button:** transparent bg + ghost border via inset box-shadow + `uppercase`.
- **Chips/filters:** rectangular. Unselected `bg-surface-input text-on-surface`, selected `bg-primary text-primary-on`, both `text-label-sm uppercase px-4 py-2.5`.
- **Cards:** a `CinePhoto` behind, text at the base of the frame. See `components/top100/Top100Card.tsx`.
- **Outbound links on the lists:** always a chip a reader can spot. Website = solid lime with a globe; each social profile = lime outline with its icon; both end in an arrow. See `renderLinks` in `components/top100/Ledger.tsx`.
- **Lists:** separate with 24–32px whitespace, never `divide-y`, never `border-b`. Big typographic index rows (see "The Index" on the homepage `app/[locale]/page.tsx`).
- **Inputs:** `bg-surface-input` block, no border; focus state = ghost-border inset shadow in lime at 40%: `focus:shadow-[inset_0_0_0_1px_rgba(209,252,0,0.4)]`.
- **Nav/overlays:** `bg-bg/70 backdrop-blur-glass`.

## Brand & voice

- Site: FitBodega — "The Fitness Creator Network" (repositioned 2026-08-20: the connector —
  rank the creators, track the brands paying for creator content, put the two together).
  Primary nav: Deals · Top 100 · Journal · For Brands · For Creators · About. The directory is
  a supporting benefit ("get featured in the network"), not the lead story: its category pages
  stay live and indexed but are promoted only from the footer and the Get Featured sections.
  Homepage and top-level pages read geographically neutral; city pages carry the local copy.
- One primary CTA per page. Site-wide default: the creator email signup ("Join the Deal
  Radar", /creators#join). /for-brands is the exception — post a deal.
- Honest framing beats impressive framing: never imply inventory, scale, or track record that
  does not exist. Empty states are designed, not disguised (see the Deal Radar board), and
  numbers only ship when they are real (PROOF_BAR in lib/config/site.ts is off by default).
- Six listing types (ids are code contracts): `recovery`, `gym`, `trainer`, `nutritionist`, `store`, `youth`.
- Hub routes: `/recovery`, `/gyms`, `/trainers`, `/nutritionists`, `/health-food-stores`, `/youth-sports`.
- Blog = "The Journal" (index at `/community`, posts at ROOT `/:slug` — never `/community/:slug` or `/blog/:slug`).
- Chatbot: "Coach" — calm authority, elite-trainer tone, concise.
- Copy voice: confident, terse, editorial. "Curated spaces." "The sanctuary of
  performance." No exclamation marks, no "amazing/awesome", no hedging.
- Old yoga routes are dead: any `/yogastudio|/studios|/yogateacher|/teachers|/yogaschool|/schools|/retreatcenter|/retreats|/yogaproducts|/products|/yogaworkshops|/workshops|/resources|/services/*` link must be remapped to the six hubs above.
