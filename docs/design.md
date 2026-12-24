# UPOU OER — design direction (v2)

A distinctive identity for an open-university video library: **editorial, warm, academic,
modern**. It must not read as a streaming-service clone. Specifically avoid: black + red
cinematic palettes, a full-bleed auto-playing billboard, hover-zoom poster rows as the main
browsing pattern, and a full-screen black player stage.

The 10-second generated promo reel stays. It is the product's signature feature.

## Identity

- **Wordmark:** text only, never the logo artwork (this project is not affiliated with UPOU).
  "UPOU" in charcoal and "OER" in maroon, echoing the logo's two-tone lettering, set in
  the display serif, with the descriptor "Open Educational Resources". A small "Proof of concept" pill sits
  next to it on every page (title "Proof of concept").
- **Colors come from the UPOU logos** (measured from the UPOU OER mark and the UP seal):
  Networks maroon `#8d0c34` (gradient edge `#7f001f`), charcoal `#373637`, amber card
  `#f5a71d`, green card `#036a4d`; seal forest `#00563f`, maroon `#8d1436`, gold `#fcb51b`.
  Tokens (CSS variables in `src/index.css`, exposed to Tailwind through `@theme`):

| Token                   | Light                 | Dark               | Use                                    |
| ----------------------- | --------------------- | ------------------ | -------------------------------------- |
| `--color-paper`         | `#faf8f6`             | `#141112`          | page background                        |
| `--color-surface`       | `#ffffff`             | `#1e1b1c`          | cards, header, dialogs                 |
| `--color-surface-2`     | `#f2eeeb`             | `#2a2627`          | chips, wells, skeletons                |
| `--color-ink`           | `#373637`             | `#f4f1ef`          | primary text (logo charcoal)           |
| `--color-ink-2`         | `#5c5a5c`             | `#c9c5c7`          | secondary text                         |
| `--color-ink-3`         | `#6b686a`             | `#9b9699`          | tertiary text, placeholders (AA)       |
| `--color-line`          | `#e6e1dd`             | `#3a3536`          | 1px borders                            |
| `--color-maroon`        | `#8d0c34`             | `#fcc75a`          | brand text and links (gold in dark)    |
| `--color-maroon-2`      | `#7f001f`             | `#ffd98a`          | link hover                             |
| `--color-maroon-soft`   | `#f4e9e4`             | `#3f1a2a`          | tinted backgrounds (cream in light)    |
| `--color-forest`        | `#00563f`             | `#5fc59c`          | category eyebrows, "open/free" accents |
| `--color-forest-soft`   | `#e2efe9`             | `#173328`          | tinted backgrounds                     |
| `--color-amber`         | `#f5a71d`             | `#f7b545`          | highlights, "New" marker (ink text on) |
| `--color-gold`          | `#fcb51b`             | `#fcc75a`          | featured marker only                   |
| `--color-overlay`       | `rgb(55 54 55 / 0.6)` | `rgb(0 0 0 / 0.7)` | dialog backdrop                        |
| `--color-on-accent`     | `#ffffff`             | `#141112`          | text on maroon / forest fills          |
| `--color-charcoal`      | `#373637`             | `#373637`          | text on amber / gold (both themes)     |
| `--color-action`        | `#7b1113`             | `#6e0f26`          | filled buttons, active chips, badges   |
| `--color-action-2`      | `#640d0f`             | `#86172f`          | hover on those fills                   |
| `--color-on-action`     | `#ffffff`             | `#faf8f6`          | text on action fills                   |
| `--color-focus`         | `#8d0c34`             | `#fcc75a`          | keyboard focus ring                    |
| `--color-mark-maroon`   | `#7b1113`             | `#c23a5f`          | chip dots, collection bars (maroon)    |
| `--color-mark-forest`   | `#014421`             | `#2f8f68`          | chip dots, collection bars (forest)    |
| `--color-mark-charcoal` | `#373637`             | `#9b9699`          | chip dots, collection bars (charcoal)  |

Round 3 (QA3-A) token decisions: **actions** fill with UP maroon, the band colour, in both themes
(the deep band maroon with paper text in dark), so `--color-maroon` is free to be brand _text_;
in dark it is gold (`#fcc75a`), so every maroon link, rule or active label reads gold on dark
surfaces while maroon stays in fills and bands. **Focus** is its own token: maroon in light, gold
in dark; the global ring is 2px with a 2px offset, cards draw a 3px outline on the article, and
`band-focus` swaps the ring to gold on maroon, forest and charcoal bands. **Marks** (chip dots, the
top bar of a collection card) use the band colours, lifted in dark so a 10px dot stays visible on
dark paper (gold uses `--color-band-gold`). Light `maroon-soft` is cream (`#f4e9e4`): the old pink
tint read as pink beside the photos.

Contrast-driven adjustments (checked with a WCAG script): light `ink-3` darkened one step so it
clears 4.5:1 on `surface-2`; dark `maroon` lightened so it clears 4.5:1 on `surface-2` and
`maroon-soft`; `on-accent` and `charcoal` added because white fails on the dark-theme maroon and
forest, and light ink fails on amber. Layout variables that live beside the tokens:
`--gutter`, `--header-h` (3.5rem, 4rem at `md`) and `--tabbar-h` (3.75rem below `md`, 0 above).
Tailwind also gets `rounded-card`, `rounded-pill`, `shadow-lift`, `ease-out-soft`,
`font-display`, `text-title` (page-title scale) and an `eyebrow` utility; `dark:` follows
`data-theme`, not the OS.

Light is the default. Dark follows `prefers-color-scheme` and a manual choice (`light` /
`dark` / `system`) stored in `localStorage` under `upou:theme`; the `<html>` element carries
`data-theme="light|dark"`. `public/theme-boot.js`, a small file of its own (the CSP allows no
inline script), applies the stored theme before the first paint. Verify AA contrast for every text token on
`paper` and `surface` in both themes with a script before finishing. **One theme stop:** the
header has a single icon button that flips light ↔ dark, so the first press always changes
something and the remote meets one stop; all three choices (Light, Dark, System) sit in the Help
menu's Theme group.

- **Type:** display serif for headings and the wordmark, humanist sans for UI and body. Both
  self-hosted from `public/fonts/` (OFL-licensed, latin subset, `font-display: swap`, total
  ≤ 150 KB woff2, licenses appended to `public/THIRD_PARTY_LICENSES.txt` under `== Fonts ==`).
  Suggested pair: **Instrument Serif** (display) + **Instrument Sans** (UI). Tokens:
  `--font-display`, `--font-sans`. Scale: `text-sm` meta, `text-base` body, `text-lg` card
  titles are sans semibold; page titles `clamp(1.75rem, 1.2rem + 2vw, 3rem)` serif.
- **Shape and depth:** radius `--radius-card: 14px`, `--radius-pill: 999px`; 1px `--color-line`
  borders; shadows only on hover/focus (`0 10px 30px -12px rgb(27 26 23 / 0.25)`); hover lift
  ≤ 2px; no scale above 1.02. Images always 16:9 with `object-cover`, rounded, with a subtle
  inner ring (`ring-1 ring-black/5`).
- **Motion:** 150–250 ms, `--ease-out-soft: cubic-bezier(0.2, 0.8, 0.2, 1)`; transform and
  opacity only; everything respects `prefers-reduced-motion`. On the home page only
  the featured block moves on by itself, with a pause button (see "Round 7: featured hero and
  row").

## Layout and pages

Routes: `/`, `/collections`, `/collections/:slug`, `/search?q=`, `/my-list`, `/watch/:id`, plus
`?v=<id>` for the quick-look dialog on any page. **The watch page lives inside the app shell**
(header and footer visible), not a full-screen stage.

- **Header:** paper background with a bottom `--color-line`; translucent + blur once scrolled.
  Left: wordmark + "Proof of concept" pill. Center/right (desktop): nav Browse · Collections · My List (count
  badge), an always-visible search field (≥ md), theme toggle, Help menu. Mobile (< md): wordmark,
  theme toggle and Help; Browse, Collections, My List and Search are the tab bar at the foot of the
  screen, and `/` opens a search field under the header. Fits 280px.
- **Home (`/`):**
  1. **Featured** editorial block: at `lg` a 7/5 grid — large 16:9 image card (featured video)
     with its text _beside/below_ the image (eyebrow category · serif title · summary · Play and
     Quick look buttons), then "Also new". Its form since Round 7, and how it moves on: "Round 7:
     featured hero and row".
  2. **Recently viewed** row (only when history exists), before every other row, so what a visitor
     comes back for is close: picture, category and title only, in the same columns as the rows
     around it (see "Round 5: row carousels"), no hover scaling.
  3. **Recommended for you** and **Because you watched …**, once there is something to go by.
  4. **Sections:** the collections with the newest videos only, newest first (see "Round 4: a
     shorter home"), each a heading + "See all (n)" link and a row of cards that scrolls sideways
     (round 5). Collection, search and My List pages keep grids. Below-the-fold sections render
     lazily (`content-visibility: auto` plus a sensible `contain-intrinsic-size`).
  5. **How it works**, until dismissed; then the **Collections** chip row: every category with its
     count, the one with the newest video first, linking to `/collections/:slug`; last, an "All 30
     collections" button.
- **Card:** thumbnail (16:9, rounded, lazy, `srcSet` 320w/1280w with accurate `sizes`), then
  eyebrow (category, forest, small caps), title (sans semibold, 2-line clamp), meta (date ·
  "New" marker for the 10 newest). **Clicking the card plays** (`/watch/:id`). Secondary
  actions above the stretched link: bookmark (My List, `aria-pressed`) and info (Quick look),
  both visible on touch devices and on hover/focus-within on pointer devices. Hover: 2px lift +
  shadow + a small play glyph on the thumbnail. Keyboard: card link, then the two buttons.
- **Collections (`/collections`):** largest first (the home orders collections by their newest
  video instead); from md, a grid of category cards (a mosaic of the newest stills, name, count,
  2–3 sample titles); on phones a compact list (see round 4).
  **Category (`/collections/:slug`):** title, count, sort control
  (Newest / Oldest / A–Z), full grid with "Load 24 more" (its number is what is
  left, when that is less). Sorting, dates and numbers
  name their locale (`en`, `en-PH` in Manila time), never the browser's: the same page everywhere.
- **Search:** results grid with a category filter chip row and a result count; empty state with
  suggested topics; no results → suggestions.
- **My List:** grid, newest saved first, with an empty state linking to Collections (round 7: plus
  the newest videos to start from, see below). A removed video keeps its place, marked, until the
  page is left. The home page's Recently viewed row follows, for the video someone watched and did
  not save (hidden while history or that row is off).
- **Quick look dialog (`?v=`):** native `<dialog>`, centered card at ≥ md (image left 5/12,
  6/12 from lg, text right), full-screen sheet on mobile; title, meta, summary, tags, Play, My
  List, Share, source links, and 6 "More like this" compact cards. Its buttons stay on one line:
  Share is an icon where its word has no room. Deep-linkable; history behavior as today.
- **Watch (`/watch/:id`):** two-column at `lg` (main 8/12, aside 4/12). Main: the **player
  stage** (16:9, rounded, surface background) where the promo reel plays and then the YouTube
  embed takes over; below it the serif title, meta row (category link · date · "Watch on
  YouTube" · "View on oer.upou.edu.ph" · Share/copy link · My List), summary/description, tag
  chips. Aside: "Up next", a playlist with More… and an Autoplay switch (see round 5), and a
  "Back to {category}" link. On mobile the stage is edge-to-edge and the aside follows the text.
- **Promo reel restyle:** keep the 10 s timeline, the three templates, seeded variety, Skip and
  sound controls. Replace the crimson/black ident with the new identity (paper or ink ident
  with the serif wordmark, maroon/forest/gold accents from the token set); legible type over
  stills; the reel fills the 16:9 stage, not the viewport.
- **Footer:** three columns on desktop: About (the proof-of-concept disclaimer, verbatim from
  `NOTICE.md`'s first paragraph), Source (UPOU OER, YouTube channel, CC BY 4.0 note),
  Project (MIT license, third-party licenses link, "View source" if a repo URL is configured).
- **States:** skeletons use `--color-surface-2`; friendly empty and error states with one clear
  action; a styled 404 for unknown routes (instead of redirecting home).

## Accessibility and quality bar

WCAG AA contrast in both themes (verify `--color-ink-2`/`-3` on paper and surface); 2px maroon
focus ring with offset; skip link; landmarks and heading order; icon buttons labelled; dialogs
trap focus; all interactions keyboard-operable; touch targets ≥ 40px; no horizontal overflow at
360px; LCP image gets `fetchPriority="high"`, everything else lazy; CLS ≈ 0. Each watch page's
static shell preloads the very file its player poster (and the reel's first frame) shows, so the
phone LCP image starts with the HTML (360×780: median 352 vs 456 ms at CPU 1x, 1232 vs 1520 ms at
4x).

## Keyboard

- **Esc is Back everywhere** (user requirement). A single app-shell handler: if a dialog is open
  the dialog closes (native behavior); else if focus is in a text field, Esc clears/blurs that
  field (the search box keeps its own behavior); else `navigate(-1)` when there is in-app
  history, otherwise `navigate('/')`. Ignore events whose default was already prevented.
- **Watch page focus:** never move focus into the YouTube iframe automatically; focus the
  player stage container (`tabIndex={-1}`) instead, so Esc keeps working after the reel. When
  the user has clicked into the video (focus is inside the iframe) and the pointer leaves the
  stage, return focus to the stage container so Esc works again. Keep a visible Back button as
  well. Keyboards and remotes play and pause through the stage's own Play / Pause key (round 5),
  so focus never has to enter the iframe.
- A box that only scrolls (rows, chip rows, Up next's list) has `tabIndex={-1}`: Firefox would make
  it a Tab stop of its own, with no ring to show for it.
- A key that a composing keyboard (Japanese, Chinese) takes for itself comes with code 229, whatever
  its name: the app leaves it alone (`isComposing`).
- Tab order follows the visual order; `/` focuses the search field; the My List toggle and
  Quick look are reachable from every card.

## Non-goals

No backend, no database, no analytics, no accounts. No third-party UI, animation or icon
libraries; icons are inline SVG. No Netflix names, logos or sound marks anywhere.

## Discoverability (user requirement)

This is a heavy redesign, not a reskin: structure, navigation and components change, and every
feature must be easy to find without instructions.

- **Label the primary actions.** Buttons show text + icon ("Play", "Save", "Details"), not icons
  alone; card quick actions reveal their labels on hover/focus and on touch devices.
- **Persistent, obvious navigation:** Browse · Collections · My List · Search are always visible
  (bottom tab bar on phones, top nav on larger screens), with the current section highlighted.
- **A short "How it works" strip** on the home page for first-time visitors (dismissible,
  remembered in `localStorage`): three cards — "Video opens with a 10-second preview reel
  (press Skip preview to jump in)", "Save videos to My List", "Browse by collection or search
  everything". Shown again from the chip in the title band, the header's Help menu and the footer.
- **Teach through empty states:** My List and Search explain what they do and
  offer one clear next step.
- **Keyboard help:** a `?` key opens a small shortcuts sheet (Esc = Back, / = Search, Space/K in
  the player belong to YouTube); the watch page shows "Esc to go back" once, subtly. A switch in the
  sheet turns `/` and `?` off (`upou:keys`), for viewers who speak to the device or press keys by
  accident; Esc, Backspace and the arrows stay.
- **Breadcrumbs** on collection and watch pages (Browse › Collection › Title); clear page titles.
- **Self-describing reel controls:** Skip and Sound buttons have visible text; the reel's
  progress bar is visible; the "Starting in 3 · 2 · 1" countdown says what happens next.
- **Consistent affordances:** every card behaves the same everywhere (click plays, bookmark saves,
  info opens Quick look); links look like links; hover and focus states always visible.

## Round 2 addendum

Round 2 adds four features and a crawlable build without changing the identity above; the
colour rule stands (UPOU maroon, forest, paper and ink; never a black-and-red streaming look).

- **TV-remote navigation** (`src/lib/spatial.ts`): one window `keydown` handler moves focus to
  the nearest focusable element in the arrow's direction, measured from the whole card for card
  links so grids move card by card. Open dialogs scope the search to their contents; `inert`,
  `aria-hidden`, hidden and disabled elements never receive focus; text fields keep ← / → until
  the caret reaches the edge. A target is scrolled into view (centred for cards, with reduced
  motion honoured). The focus ring is the only indicator, so it must stay visible on every stop.
- **Previews** (`src/components/preview.tsx`): hovering or focusing a card for 800 ms mounts the
  muted promo reel inside the card's 16:9 box; one preview plays at a time, Esc stops it before
  the shell treats Esc as Back, and reduced motion disables automatic previews. The end card holds
  for a second, then the thumbnail returns until the pointer leaves. Focus waits as hover does, so
  a card's row has come to rest first: Firefox lost about one press of ← / → in 30, and the card in
  focus stayed out of view, when the card changed as its row set off.
- **Backdrops** (`Backdrop`, `WatchBackdrop`): a blurred, dimmed still behind the featured
  block, the quick look and the watch page. Decorative (`aria-hidden`, empty `alt`), absolutely
  positioned so it never shifts layout, and faded in on load; a missing still falls back to the
  thumbnail and then to the plain surface.
- **Recommendations** (`src/lib/recommend.ts`, `text.ts`, `history.ts`): a TF-IDF index built in
  the browser on first use (idle time on the home page), blended with category, tag and series
  signals and a local taste profile (watch history, searches, My List). Home shows "Recommended
  for you" and "Because you watched …" with a one-line reason per card; the watch page's "Up
  next" uses the same engine. Nothing leaves the device.
- **SEO** (`src/lib/seo.ts`, `tools/seo`): one head preset per page type, applied at runtime by
  `useSeo()` and baked into a static shell per route at build time (title, description,
  canonical with a trailing slash, Open Graph, Twitter, JSON-LD, a plain-HTML summary that React
  replaces), plus `sitemap.xml` and `robots.txt`. Search, My List and not-found pages are
  `noindex`. Shells and the running app describe a page identically: og:image is the video's
  `poster` (round 5; it was the YouTube thumbnail even when flagged), a collection previews its
  newest video with a clean image, and JSON-LD `thumbnailUrl` lists only stills the frame filter
  allows.
- **Image sets**: cards and backdrops rotate among the YouTube thumbnail and its three stills per
  page load (seeded by the id); `m: 0` and `s: 0` in the catalog mark videos without 1280 px or
  640 px stills, which fall back to the next size down (640, then 480 px).

## Brand color usage (round 3, user direction)

Use more of the UP and UPOU colors in the page chrome, never as a tint over imagery or video.

- **Palette roles:** maroon (`--color-maroon`, logo #8d0c34; UP maroon #7b1113 for deep bands) is the
  primary brand surface and action color; forest (`--color-forest`, seal #00563f; UP forest #014421
  for deep bands) is the secondary surface and "open/free" color; gold/amber (`--color-gold`,
  `--color-amber`) are highlights (rules, badges, active indicators, hover underlines); charcoal
  (`--color-ink` in light) anchors text.
- **Where color goes (surfaces, not overlays):**
  - A thin tri-color brand stripe (maroon · gold · forest, 3–4px) along the top of the header.
  - The home intro band ("Open Educational Resources from the University of the Philippines Open
    University") on a solid maroon or forest band with paper text and a gold rule.
  - Section headings with a short gold rule and brand-colored eyebrows; tinted section bands
    (forest-soft, maroon-soft) every third section for rhythm (round 4).
  - Each collection gets a deterministic brand color (maroon, forest, gold, charcoal) used for its
    chip dot, the top bar of its collection card and the solid band of its category page header.
  - Footer on a deep maroon (or forest) band with paper text and gold link hovers.
  - Active nav/tab indicators in gold on maroon or maroon on paper; "New" badges in gold with
    charcoal text; secondary buttons in forest outline.
- **Never:** colored scrims, duotones, multiply/overlay blends or tinted gradients over thumbnails,
  backdrops, previews or the reel's footage. Images keep their natural colour (round 5: the
  collection header strip dropped its grayscale, dimming and paper scrim, since no text covers
  it); only a light local gradient may sit behind text. Brand color may frame an image (a border,
  a corner tab, a band beside it) but must not sit on top of it.
- **Contrast:** paper text on maroon/forest bands, charcoal text on gold/amber; check AA in both
  themes (dark theme uses the lighter dark-mode brand tokens for text and the deep values for bands).

### Both themes (user direction)

Brand color must be just as present in dark mode as in light mode; dark mode is not a gray version
of the page. Add band tokens (surfaces that carry paper/charcoal text) to `src/index.css` next to
the existing tokens:

| Token                   | Light     | Dark      | Text on it            |
| ----------------------- | --------- | --------- | --------------------- |
| `--color-band-maroon`   | `#7b1113` | `#6e0f26` | `#faf8f6`             |
| `--color-band-forest`   | `#014421` | `#0f4a35` | `#faf8f6`             |
| `--color-band-gold`     | `#fcb51b` | `#e3a91a` | `#1a191a` / `#373637` |
| `--color-band-charcoal` | `#373637` | `#373637` | `#faf8f6`             |

- The header stripe, intro band, footer band, collection bands and section rules use these in both
  themes; soft section backgrounds use `maroon-soft` / `forest-soft` (already themed; mixed 70%
  toward paper in dark on the home page).
- Dark mode keeps gold as the accent for rules, active states and badges; brand-colored text on dark
  surfaces uses the lighter dark tokens (`--color-maroon` is gold `#fcc75a`, `--color-forest`
  `#5fc59c`).
- Verify AA for every band/text pair in both themes with a script, and compare light and dark
  screenshots of the same pages side by side: each brand element must be visible in both.

## Round 3 addendum: reels and stills

- **Frame filter (strict; when in doubt, flag):** a candidate still is flagged at build time
  (`src/data/frame-flags.json`) when a face is not clearly smiling (two readers, MediaPipe and an
  expression net, must both see the smile; a raised chin with closed lips needs a broad one);
  mid-word (jaw dropped, or lips parted without a clear smile) or mid-chew; with the mouth wide open, even in a laugh; stern,
  angry or sad (knit brows, a frown, a sneer, pressed or bitten lips, raised inner brows);
  mid-blink, half-shut or squinting; lopsided, forced or grimacing; turned (yaw > 18°), tipped
  down (> 7°) or up (> 10°) or tilted (> 15°); looking away, or down at notes, a laptop or a phone;
  hands raised above the shoulders or held at the face (MediaPipe Pose); near the frame's edge;
  blurred; or unreadable (a head the landmarker misses but YuNet finds;
  drawn faces excepted). Misses seen on contact sheets go to `scripts/faces/overrides.json` with a
  reason, pleasant pictures refused by mistake too (`fine`). Flagged stills are never used in the thumbnail rotation, the reel or the canonical slots
  (hero, quick look, poster), where the first clean still stands in. When every candidate is
  flagged, the video's own picture (card, list row, poster) is its least bad one (never dark or
  blank); reels and previews never use a flagged frame, and a video without a clean still has no
  reel or preview. Slides, title cards and smiling, frontal, sharp faces are the preferred picks.
- **Repeated stills:** three cuts play only between three different stills; with fewer (repeats,
  or near-twins from a static lecture camera) the reel plays one long slow move on the first still.
- **No usable image:** when every image is flagged or missing (`q: 0` videos have no YouTube stills
  at all, only the thumbnail), the watch page skips the reel and the player starts at once over
  the video's least bad image on a light stage (round 5; it used to be kinetic type on a night
  frame).
- **Low-res stills, title cards and slides:** superseded by "Reels" under "Round 5: watch page,
  home notices, reels" below (no framed inset on a forest or paper stage, no forced split).
- **Previews:** the card's own image dissolves to footage within ~0.5 s (1.1 s preview lead) and
  the footage stays in colour; card-size previews are picture only (see round 5).
- **Hand-off:** the reel's end card and the player poster share `video.poster` (the best clean
  candidate, else the least bad), so the cut to the player is seamless.
- **Topic chips and reasons** (`src/lib/tags.ts`): never a person's name (titled, credited in a
  title, or unmistakably a name), a title fragment, an instalment label ("FASTLearn Episode 62")
  or a catalogue tag ("Conference E-Proceedings"); acronyms keep their spelling (CHED, ASEAN,
  COVID-19) and small words stay lowercase. Recommendation reasons never repeat the row heading,
  appear at most three times in eight rows, and quote what follows a series name.

## Round 4 addendum: remote, a shorter home, privacy

### Remote markers (`data-spatial`, `src/lib/spatial.ts`)

The arrow keys move focus to the nearest control in that direction; a few markers shape the walk:

- `group`: a wrapped or scrolling row of chips is one stop for ↑ / ↓ (entered at its roving tab
  stop, else the active or first chip); ← / → walk its items.
- `heading`: a "See all" link beside a section heading. ↑ / ↓ from outside the section pass over
  it to the section's content; ↑ from inside the section reaches it.
- `aside`: a secondary bar control (theme, Help) reached along its bar, never by ↑ / ↓ from the
  page.
- `entry`: the hero's Play; ↓ from the header lands there while it is near the top of the screen.
- `wide`: a centred control (Load more, "All 30 collections") stands for its parent's full-width
  row, so ↓ from any column of a grid reaches it before the footer.
- `skip`: never a target (the skip link, Tab only).
- `track` (round 5): a row of cards that scrolls sideways. ← / → walk all its cards, those out of
  view included; from outside it only the cards in its view (between its scroll paddings) count.
  A card only partly in view is revealed by scrolling the track to the position that shows it
  whole (not `nearest`, which mandatory snapping would undo).
- `over-entry` (round 5): controls that sit above the hero (the featured Previous / Next); ↓ from
  them lands on the hero's Play instead of skipping the block.
- `list` (round 5): a scrolling list (Up next); ↑ / ↓ walk its items, clipped ones included. Also the
  footer's two columns of links: each link is 40px tall and overlaps the next by 10px, so without the
  marker ↑ / ↓ pass over every second one.

While the opening preview plays, the watch page holds its text back until the page is scrolled: ↓ from
the preview's own controls brings the text in and lands on its first control.

Inside a card, moves use the card's shown boxes (clipped by line clamps). ↓ from a card's link leaves
the card in one press (its own Save / Details only when nothing lies below); an ↑ straight after
returns to that card's Save, and any other move forgets it (round 7).

Open dialogs scope the walk to their contents, and a sticky dialog header counts as a bar. In
settings panels the switches and their buttons share one column, so ↑ / ↓ visit them in order.

### Round 4: a shorter home

- **Cap:** the 12 collections with the newest videos, newest first (General excluded; was the 12
  largest until the user asked for recency), one row of cards each, since Round 5 on phones too. After them, a
  centred "All 30 collections" button (`wide`) under "18 more collections, plus everything in
  these." The chips row before it still links to every collection.
- **Personal rows:** "Recommended for you" and "Because you watched" get one row each, like the
  collections (since Round 5). Neither offers a video already watched or saved.
- **Measured** at 1440×900, from the top to the footer by ↓ alone: a fresh visit was 22.7 screens
  and 99 presses, and is now 8.3 screens and 28 presses. With a watch and search history it was
  25.1 screens and 108 presses, and is now 10.3 screens and 35 presses. Images fetched after
  scrolling the whole page: 7.2 MB, now 1.7 MB.
- **Lazy sections:** a collection section shows a skeleton of the same geometry until it is
  within two screens (IntersectionObserver), with `content-visibility: auto` and
  `contain-intrinsic-size` per breakpoint. With its cards a row is no longer skipped: Safari 18 to 26
  took all cards of a skipped row for being in one place, and scroll snapping opened it at any of them.
  Back and reload render every section at once, so the restored scroll position lands on the same
  layout. Personal rows are computed after first paint and frozen for the visit (saving a card
  does not reshuffle them), but a privacy change that alters what they may use recomputes them at
  once and never shows the old picks meanwhile. Until then a skeleton keeps the place of each: a row
  arriving late moves what is below it, and Safari before 27 has no scroll anchoring to hold the view.
- **Band rhythm:** every third section is a tinted band, forest-soft then maroon-soft, with paper
  between and a hairline where two paper sections meet. In dark mode the tints are mixed 70%
  toward paper, so a long page stays calm. Brand presence stays in the header stripe, the intro
  band, collection colours and the footer.

### Collections page

- **Phones (below md):** one card holding a compact list: the collection's brand bar, a 16:9 cover
  80px wide, the full name, the count and a chevron; rows of at least 64px, the whole row is the
  link. 360px went from 15.8 screens of mosaic cards to 4.3.
- **From md:** the mosaic cards. The cover is 2.7:1, just flatter than 8:3, so its large still and
  the two beside it are all 16:9: a title slide shows whole and letterbox bars stay outside. Where a
  collection has fewer than three usable stills, its band colour fills the rest. The first row loads its stills at once; the others load within a
  quarter screen of the viewport (IntersectionObserver), which cut the first load at 1440 @2x from
  662 KB to 338 KB.
- Covers and the category header strip use only videos with a usable image (below).

### Videos without a usable image

Superseded in round 5: such videos now show their least bad image (see "Round 5: watch page, home
notices, reels"). The round 4 rule was:

When the frame filter flags every image candidate of a video (`imagesOf()` returns null; 239
videos in frame data v2), cards and hero slots show a **title tile**: the title on the
collection's band at every size, two lines when narrow, in the display serif under a short gold
rule (charcoal maps to maroon, which never reads as a dark box among stills). No single-letter or
monogram tiles. It never falls back to the flagged thumbnail or poster, and never shows a blank
or dark box. Collection covers and the
category header strip skip such videos. Card previews start only for videos with at least one
unflagged still: without one, the reel would play its type on the dark stage. Featured opens on
a slide with an image; a title-tile slide stays one press away.

### Privacy and history panel (`PrivacyDialog`)

- **Openers:** Help menu ("Privacy and history"), the footer link, "Manage history" on Recently
  viewed and "Privacy settings" under the personal rows.
- **Dialog:** a native modal with a sticky title and Close (phones scroll the panel inside
  100dvh), and Done at the end. Each opening starts at the top. Esc, Backspace, Done and the
  backdrop close it, and focus returns to the opener; when the opener went with its row (history
  turned off under "Manage history"), focus moves to the nearest control where it was.
- **Switches:** `role="switch"` buttons named by their label and described by their text. Off is an
  outlined track with a grey knob, on is a forest track with a light knob (3:1 or better in both
  themes). A switch that needs watch history shows off with "Needs …" and stays focusable
  (`aria-disabled`), so the remote and screen readers still reach it; its stored choice returns
  with history.
- **Storage:** `upou:prefs` holds `history`, `useHistory`, `recommendations`, `recentlyViewed`,
  `becauseYouWatched` and `searches` (all on by default) and `resume` (off by default);
  `upou:history` and `upou:searches` keep the last 20 each. Turning "Save watch history" or "Save searches" off deletes what was saved and
  stops recording (the watch page records nothing). "Use watch history for suggestions" off hides
  Recently viewed and Because you watched, and Recommended, Up next and More like this ignore
  history. Every change applies at once, persists across reloads and follows in other tabs
  (storage events). A page the browser kept and brings back (Back from another site) reads
  everything again: Firefox never tells it what other tabs changed meanwhile.
- **Clear rows:** "3 videos in your history" with Clear history, "1 search saved" with Clear
  searches, "2 videos saved" with Clear My List, in the switches' column. At zero the button stays
  focusable and is marked unavailable, so focus never drops. My List was put together by hand, so
  its button turns into Undo until the sheet closes; what was watched and searched is gone at once.

## Round 5: watch page, home notices, reels

### Up next and autoplay (`UpNext`, `useUpNext`, `AutoplayNext`)

- **Playlist:** a click (or Enter) on an Up next row keeps the list: the next page shows the same
  videos in the same order, with that row marked "Now playing" in place. The list travels with the
  history entry, so Back, Forward and reload keep each list. The rows stay, but their reasons are
  about the video now playing.
- **More…** under the list adds the next eight picks without reordering and focuses the first new
  row. From lg the list scrolls inside its own area, the player column's height; under the stage
  it is part of the page (see "Below lg: Up next and the stage"). More… works out the next picks only when needed: on a click, when autoplay reaches the
  end of the list, or on idle after hover or focus.
- **Remote:** `data-spatial="list"` walks every row, clipped ones included, before More…; ↓ from
  the stage goes to the Now playing row. A row chosen by keyboard or remote keeps focus on the next
  page, as its Now playing row, where the list sits beside the player; under it (narrow screens)
  the stage takes focus, as after a click.
- **Autoplay:** when a video ends, a light "Next" card counts down 5 s with Play now and Cancel
  (Cancel takes focus; Esc cancels instead of going Back), then plays the next row and keeps the
  playlist; at the end of the list it adds the next picks first. The "Autoplay" switch in the Up
  next header is off by default and kept in this browser (`upou:autoplay`; only a stored `true` is
  on). Off, the video just ends.
- **Play / Pause key:** a keyboard-only button on the stage, shown while focused and reached with
  Enter or ↓ from the stage. It drives the video through the embed's commands, so focus never
  enters the iframe and Esc, Backspace and the arrows keep working. It follows the player: Play
  while paused, Pause while playing or buffering.
- **Player messages:** the end and the play state come from the embed's widget messages
  (`enablejsapi=1`), so there is no YouTube script and the CSP is unchanged. Only messages from
  `https://www.youtube-nocookie.com` and from this player's own frame count, and they are parsed
  defensively; commands go to that origin only (the Play / Pause key, Start over, and the
  preloaded player's own commands below).
- **Preloaded player:** the embed loads unseen under the preview (`warm`: opacity 0, `inert`,
  `aria-hidden`, no spinner, keys, note or saving). It autoplays muted (`mute=1`, which needs no
  activation; where it may, see "YouTube's own data" below), and on its first frame is paused,
  put back at its start (or resume point) and unmuted, so its first seconds and the rest of
  YouTube's code load while the preview plays. When
  the preview ends or is skipped it is played, asked again every 500 ms until it plays, and shown
  only then, so the poster stays until the first frame. Not playing (nor buffering) 1.5 s after the
  reveal, it reloads as before (`autoplay=1`, no mute), so preloading never costs the automatic
  start. Measured in Chrome: reel end or Skip to playing 0.1–0.3 s (it was 1.2–2.5 s). YouTube is
  now contacted during the preview rather than after it (the same hosts) and logs a muted start
  even when the viewer leaves during the preview. Save-Data or `prefers-reduced-data` keeps the
  old behaviour: no player until the preview ends.
- **YouTube's own data (user request, 2026-10):** `youtube-nocookie.com` set no cookies in any
  state measured (a fresh Chrome 154 profile, third-party cookies allowed or blocked; idle, primed,
  playing). It does keep `localStorage` (`ytidb::LAST_RESULT_ENTRY_KEY`, `yt-icons-last-purged`, and
  once it has played, muted or not, `yt-player-caption-persistence`), IndexedDB `YtIdbMeta` and
  Cache Storage `yt-icons`, all surviving a restart, and for a viewer with Google cookies it sends
  their `NID` to `www.google.com/js/th/…` when third-party cookies are allowed. With "Remember where
  I stopped" off (the default) the frame is `credentialless` (Chrome and Edge 110+): no cookies go
  out and its storage is a throwaway one, gone with the page (measured: nothing left in either
  YouTube partition, 0 cookies; playback and the automatic start as before, reel end to playing
  0.27–0.28 s after a card click or a direct load). Where a browser lacks `credentialless` (Safari,
  Firefox, LG webOS before Chromium 110) the warm player is not primed, only loaded paused
  (`autoplay=0`), since the muted start stores more than a loaded player does; measured in Chrome
  without it, reel end to playing 1.3–1.9 s. On, the frame is an ordinary one and is primed as
  before, so the player keeps its data (caption settings and the like). The regular `youtube.com`
  embed is not used either way: it sets five `.youtube.com` cookies (four for 180 days, partitioned,
  so even with third-party cookies blocked) and calls `doubleclick.net` while idle, and YouTube's
  own resume for signed-in viewers could not be verified here; the local saved place already
  resumes in this browser. Sources: YouTube Help 171780 (privacy-enhanced mode: views are not used to
  personalize) and the player parameters page ("If you enable Autoplay … playback data collection
  and sharing will therefore occur upon page load").
- **A video that does not show:** the stage carries a short note in its place, with a link to
  YouTube (`PlayerNote` in `YouTubePlayer.tsx`). At once when the player reports that the video will
  not play here (codes 100, 101 and 150: removed, private, not allowed on other sites, age limit),
  instead of a second load and YouTube's own dark screen; and after 10 s of nothing but a spinner,
  as on a network that blocks YouTube, until the player does show. Other codes keep YouTube's own
  screen. On 2026-12-23 YouTube's oEmbed address offered all 2,262 videos for embedding.
- **Layout:** from lg the watch page holds the viewport height, so Up next filling in never pulls
  the footer into view (CLS 0 at 1024, 1440 and 1920).

### Home

- **History off:** when watch history is off, or kept out of suggestions, the home says so where
  Recently viewed sits ("Watch history is off, so Recently viewed and Because you watched are
  hidden"), with one press to "Turn on watch history" (or "Turn on suggestions") and a link to the
  privacy settings. After turning it on, it confirms until the first video lands. It is a div, not
  a section, so the band rhythm stays put.
- **Featured previews:** the featured viewer plays the shown video's preview on keyboard focus
  anywhere in it and on each previous / next pick, not only under a hovering pointer. As on cards,
  videos without usable stills stay still and reduced motion turns previews off.
- **Order:** home rows and collection chips follow each collection's newest video, newest first
  (the static home shell too), so the rows are the most recently updated collections. The
  Collections page keeps largest first.
- **Back:** from the player, Back (and Esc / Backspace) steps over the videos watched in a row to
  the page the first one was opened from (`src/lib/trail.ts`). That page then returns to the exact
  card that was opened (`useReturnFocus`: its row, item and control, not a lookup by video id, so
  never the Recently viewed copy), with the row's sideways scroll and the card's place on screen
  kept even when new rows (Recently viewed, Because you watched) land above it. Opened from Recently
  viewed itself, that video is first in the row by then: the row goes to it. Search → Esc does the
  same. While focus is in the header, html drops its scroll padding, so the search field and
  remote ↑ into the header never scroll the page.
  The browser's own Back, which is what the Back button of LG remotes sends, closes an open sheet
  (Shortcuts, Privacy) or the header's menu before it leaves the page, as Esc and Backspace do
  (`HeldBack` in `src/lib/shortcuts.ts`). The quick look has a history entry of its own instead. On
  the first page of a visit there is no entry to hold, so there Back leaves the site.

### Reels

- **Picture and band:** the picture fills the top of the stage in its own colours with nothing on
  it (no scrim, tint, box or type), and all type (ident, kicker, title, hook, end-card copy) and
  the Skip / Unmute controls sit in a frosted light band below it: 30% of the stage height on
  wide stages, 36% at 560px and below, 48% on watch-stage phones. Type never covers a face or a
  slide's own text. Photos crop around their upper middle and keep their slow move.
- **Slides and title cards** show whole in a 16:9 box as tall as the picture, over a blurred copy
  of themselves (a 30% veil), in any template; 640px stills crop only their letterbox bars.
- **Card previews** (stages 480px and narrower) are picture only, full height, with no band or
  type: the card's own title sits right below. The featured viewer keeps the band.
- **Small stages of the watch page** (container queries in `reel.css`): up to 560px wide the end card keeps
  only the title and the count; up to 480px, any upright phone, the buttons have a row of their own under the
  copy; up to 170px high, a phone on its side under the browser's bars, it is pictures only with a band for the
  buttons. The category over the title is one line that ends in "…" and never sizes its block: a long one pushed
  the title under the buttons.
- **End card:** the poster fills the stage exactly as the player poster does, with "Now playing",
  the title, facts and the 3·2·1 count in the band; the copy fades at 9.5 s, so the cut to the
  player moves nothing and no white card ever shows. The featured viewer returns to its poster.
- **Templates:** slides no longer force the split template (about a third each of split,
  cinematic and kinetic); the split ident's block is gold, never a dark bar.
- **One still:** a seeded slow push-in about a point in the upper middle that drifts to one side.
  It opens on the full frame, so the card image or loading cover it follows hands over without a
  jump. Card previews move more, about what the still must keep in view (its faces; a slide's or
  title card's text, from frame-flags bits 25-41): a push-in to 1.18-1.26 on photos with a lateral
  drift, 1.10 on slides and cards with none, always keeping that box and the frame's edges covered.
  No box (or text across the whole frame): the reel's own move. Reduced motion stays static.
- **Baked-in bars:** stills with black bars on every side are zoomed just enough to push the bars
  out of the 16:9 slot (`frame-crops.json`), on cards, the player poster and every reel image,
  cutting at most 2% of the picture; pillarbox-only, letterbox-only and larger cuts stay as they
  are.
- **Best faces first:** the ranking favours a smiling, professional-looking speaker: a genuine
  smile with the mouth closed or lightly parted, open eyes toward the camera, a frontal and sharp
  face, a moderate share of the frame near the middle, even light. Open mouths, glances away,
  blur, harsh or dim light and awkward crops rank down.
- **Natural colour:** stills keep their own colours, with no grayscale, dimming, vignette or grain
  over imagery and only light, local gradients behind type. The end card and the player poster
  are undimmed.
- **Light palette in both themes:** reels pin the light tokens (ident, paper, end card) whatever
  the theme. Dark-mode reels measured a mean luma of 25–52, which breaks the no-dark-frames rule.
- **No clean still:** the reel is skipped and the player starts at once over the video's least
  bad image on a light stage, never a dark box.

### Videos with no clean image

When the frame filter flags every image of a video, cards, Up next rows, mosaics, the phone
collections list and the player stage show its least bad image (the data's `poster`, never dark,
blank or colour-cast) instead of a plain colour title tile; the tile is only a last resort when
an image fails to load. The designed title card (a thumbnail whose lettering repeats the video's
title) comes first, before any still of an awkward face. Reels and previews still never use a flagged frame, and covers keep to
clean images. Link previews follow the same rule: `og:image` is the video's `poster`, a
collection's preview its newest video with a clean image.

### Direct loads

`/search/` and `/my-list/` have static shells too (`noindex`, outside the sitemap), so loading them
directly is a 200 instead of Pages' 404 fallback. Pages answers `/search?q=…` with a 301 to
`/search/?q=…`, query kept; the router and the header's search field accept both forms.

## Round 5: row carousels (user request)

"Add left and right buttons to the list of videos in the landing page", to sample more of a
collection. Only the behaviour comes from streaming sites; the look stays this site's own.

- **Rows** (`Carousel`, `carousel-state.ts`, `.row` in `browse.css`): every home row is one line of
  cards that scrolls sideways and snaps to cards, at the old grid sizes: two cards to a page on
  phones, three at md, five from lg (four until Round 7). Only collections with 12 or more videos get a row, so the
  Next button always has at least two more pages after the first (the 12 newest-first such
  collections). A row holds 12 to 16 of its newest videos (titles shown above left out, topped back
  up to 12 from them when needed); a "See all n videos" tile under the collection's colour bar ends
  it only when the collection holds more than the row shows.
  "Recommended for you" is now one row of 12 picks; "Because you watched" (12) and Recently viewed
  are rows too, behind the same privacy switches. Phones show all 12
  collection rows: one line each is about as long as seven rows of two by two.
- **Buttons:** round 44px buttons on the surface colour with the lift shadow, a hairline border and
  an ink chevron, centred on the card images in the gutter. Each press moves on by every card in
  view (smooth unless reduced motion). Previous hides at the start and Next at the end; a focused
  button that hides hands focus to the first card of the new page. Pointer devices show them while
  the row is hovered or holds focus, with decorative page dots beside the heading. No dark paddles,
  scrims or tints over images.
- **Touch:** no buttons. Native swipe with snapping; cards are 2rem narrower so the next one peeks.
- **Remote and keyboard:** the buttons are `skip` and the track is `track`. ← / → walk the cards to
  the See all tile while the track keeps the whole focused card in view (a card's reveal scrolls
  its article, not its title link). ↑ / ↓ land on the nearest card in view, and ← / → never jump
  into another row's hidden cards. Paging while focus is elsewhere moves the row's Tab stop to its
  first card in view.
- **Edges and previews:** the track runs into the gutter (up to 4rem) with matching scroll padding,
  so focus rings, lifts and previews are never cut off and cards line up with the heading; a clip
  keeps only 12px of gutter beside the view, so cards paged past leave no sliver or title fragment.
  Previews play inside the track and stop once their card leaves the view. The hover play glyph
  is a small round badge in the thumbnail's bottom-left corner, off the speaker's face.
- **Performance:** a row renders its first page and the peeking card at once, the rest when used
  (hover, focus, touch; round 7: no longer on idle), and measures itself on the frame after layout. Images stay lazy;
  using or scrolling a row loads the next page's images ahead. Phone sections are estimated at
  23.5rem. Measured before → after at 1440×900: 8.2 → 8.3 screens, 28 → 28 ↓ presses (with
  history 10.3 → 9.9, 35 → 32); at 360×780 8.5 → 9.1 screens, 24 → 24 presses for 12 rows instead
  of 7 (with history 11.0 → 10.8, 38 → 31). Images after a full scroll at 1440 @2x 1.99 → 2.21 MB
  (each row's peeking card); TBT at 4× CPU at parity (median 425 → 399 ms); CLS 0. The DOM after a
  full scroll grows from about 1,700 to 4,500 elements (round 7, render on use only: about 1,970,
  64 cards).

## Round 7: home and browse polish

Refinement only: same tokens, type and identity.

- **Cards:** every card on the home (rows, Recently viewed, Also new) shares one treatment: 14px
  radius (10px for the small Also new stills), a hairline ring (`ring-black/5`, `white/10` in dark,
  so dark stills keep an edge on dark paper), a 2px lift with shadow on hover, a picture that dims while pressed, the
  round play badge, and on keyboard focus the 3px outline with a 1.02 scale. Without an eyebrow
  line (collection rows) the title sits 12px under the image, as the eyebrow does, so the focus
  ring stays clear of it.
- **How it works chip:** the home intro band carries a "How it works" chip (paper outline on the
  band, right from md, under the text on phones). It re-shows the strip if dismissed, scrolls to
  it and focuses its heading; the strip arrives with a gold inset outline that fades (motion-safe).
- **Quiet row buttons:** from 80rem on fine pointers, where they sit wholly in the gutter, Previous
  / Next stay in view at rest as a transparent outline with an ink-3 chevron, and come in full
  while the row is hovered or holds focus. Narrower, they stay hidden until then (they would cover
  card edges). Page dots count the whole row before its rest renders.
- **My List empty state:** the empty state goes compact and "Start with the newest" follows under a
  hairline: the newest videos with a clean poster, one line of cards at every width (2, 3, 4, 5
  with the page grid's columns, `.starter-picks` in browse.css). The picks stay for the visit, so
  a Save pressed there keeps its place and focus while the list fills in above (48px above the
  hairline, 64px from 40rem when the list is above it).
- **Removing from My List:** the card stays where it is for this visit, its picture grey and its
  category line saying "Removed", and the same button, still focused, puts it back. Before, it was
  gone at once with nothing to see and no way back. A video put back counts as saved now, so it is
  first on the next visit. Paper leaves removed cards out.
- **Bars in stills:** the home backdrop, the mosaic strip and collection covers take the still's
  bar zoom (`zoomStyle`), like cards; on the blurred backdrop it sits on a wrapper so the drift's
  own scale adds to it.
- **Measured** (4× CPU, 1440×900, 4 runs, YouTube images blocked, before → after in the same
  session): load TBT median 892 → 571 ms, scroll TBT 274 → 216 ms, INP median 528 → 416 ms, DOM
  after a full scroll 4,592 → 1,973 elements (196 → 64 cards). AA: chip text 10.3:1 (light) /
  11.3:1 (dark) on the band, its outline 3.1 / 3.3:1; quiet chevron at least 4.6:1 on paper and the
  maroon-soft and forest-soft bands; play badge 9.3 / 10.0:1.

## Round 7: watch page polish

Refinement only: same tokens, type and identity (`WatchPage`, `src/features/watch/`).

- **Facts:** one wrapping list under the title: collection tab, date, channel, licence. The dots
  are clipped leads (`.watch-meta li::before` in a 1.25rem box), so a line never starts with one.
  Phones get 2 clean lines instead of 3 ragged ones.
- **Actions and Source:** only Save and Share stay as pills. The source links ("Watch on YouTube",
  "View on oer.upou.edu.ph") moved to a labelled **Source** row beside Topics. Both rows use
  `.watch-row`: the label sits above on phones and in an 8rem column from 40rem (room
  for "Original source" on one line).
- **Description:** set at 33rem (median 65 to 70 characters a line, 76 at most from 768 up).
  Descriptions over 320 characters (`FOLD_AT`) open folded to 4 lines, with the last line trailing
  off, and get a "Show more / Show less" button (`aria-expanded`). Whether it folds depends only on
  length, so the toggle never turns up late (CLS 0). The height eases open only where the browser
  can animate to `auto`, and only when motion is allowed.
- **Up next:** where more rows lie beyond the scroll edge, that edge fades out (a scroll-driven
  mask; no fade where the browser cannot do it). Keyed rows stop clear of the fade
  (`scroll-padding-block`). Now playing is the forest wash plus its labelled "Now playing" line.
  There is no coloured edge bar. The hover frame appears only for `(hover: hover)`. Keyboard focus
  is the 3px inset ring.
- **Autoplay card:** set like the reel's end card. A spaced "UP NEXT" eyebrow, the serif title,
  facts (collection, date), "Starting in" with the seconds in a ring, then Play now (primary) and
  Cancel (secondary, which takes focus). A progress bar runs along the bottom edge (none with
  reduced motion). Picture at 44% beside the copy. Under a 30rem container the facts drop out and
  the buttons span the width. On stages wider than about 876px the body grows to 84cqi and the
  buttons go to the large size, so at 1920 the proportions match 1440 and the title is no longer
  clipped.
- **Backdrop:** takes the poster's crop zoom (`zoomStyle(cropZoomOf(src))`). It grows about the
  band's centre (`--shift`), so baked-in bars leave every side equally: measured overscan is equal
  left/right and top/bottom, and zoom-1 pages are unchanged. From 64rem the band fades out across
  the gap between the stage and Up next (a mask ending at `--stage-end`, the edge of the 8-of-12
  column), so the aside reads on plain paper. It fades out left of the stage too, and its blur grows
  with the window: a wide monitor had a blocky haze in its left margin only. Over a still its 13px facts measured 2.97:1 (light)
  and 3.89:1 (dark). In dark the band mixes in more paper (72% / 84%).
- **Aside:** `lg:pt-14`, so the gold rule lines up with the top of the stage.
- **Measured** (Chrome; 360, 768, 1440 and 1920; both themes): AA all pass. Description 6.5:1
  light / 10.3:1 dark. Show more and Source links 8.9 / 11.2:1. Up next facts 5.2 / 6.0:1 (4.7 /
  4.7:1 on the Now playing wash). Autoplay card (always light): facts 6.5:1, "Starting in" 6.4:1,
  bar 6.9:1 against its track. Focus rings 8.9 / 11.2:1. CLS 0 and sideways overflow 0
  everywhere.

## Round 7: search

- **Search:** typo-tolerant and suggestive (`fuzzy.ts`, `suggest.ts`, `SearchSuggest.tsx`). A word
  no video has also matches more common catalog words an edit or two away, never names ("gendr" →
  "gender"); the page shows "Did you mean …?", or the fix's results when nothing matches. A word one
  or two videos have stays as it is ("poet" is no "post"), unless it is one letter off a word three
  times as common ("goverment") or a longer form of one ("organizational"). A fix that may well be
  another word ("deaf" → "dead", "study habits" → Dr. Habito) finds no videos by itself: the page
  only offers it. Plain slips are found at once: one edit in five letters or more, two letters
  swapped, or only vowels and double letters wrong (`isPlain` in `catalog.ts`). A suggested fix
  always finds a video. What was found for the latest words is kept, so a key in a long query looks
  through the catalog for the last word only. Both
  fields are ARIA comboboxes with up to six suggestions (fix, collections, topics, titles) after a
  100 ms pause; ↑ / ↓ walk them, the first Esc only closes the list. Typing sets no state, and the
  warm-up and each suggestion run in slices of about 4 ms, so at 4× CPU a key's input delay plus
  handling matches the page without suggestions.

## Round 7: quick look video focus

- **The still is the video:** a link that plays it (`Play <title>`), and the dialog opens with
  focus on it (`data-autofocus`), so Enter or OK plays at once. ↓ goes to Play
  (`data-spatial="over-entry"` → `"entry"`, otherwise the centre rule picked Save); → reaches the
  topics; Esc still closes and returns focus to the card's Details.
- **Grows on focus or hover:** from md the still's wrapper scales to 1.08 (300 ms
  `ease-out-soft`, `scale` only) while its link has focus (also after a mouse open, ring only for
  keyboard) or the pointer rests on it, and settles when focus moves to the buttons, text or tags.
  The wrapper scales because `:focus-visible` drops transitions (index.css). It grows into gutters
  set for it (`md:gap-y-7`, `lg:gap-x-10`), so nothing else moves: CLS 0, sideways overflow 0, the
  ring stays inside the card. No growth with reduced motion, and none on phones (full bleed), where
  keyboard focus is a 3px inset ring drawn over the picture by `::after` (the image is positioned
  and would cover an outline).
- **Bigger at rest from lg:** image 6/12 instead of 5/12. Measured (Chrome, Vite dev): 1440 still
  381×214 before, 459×258 at rest, 496×279 focused (18px clear of Play, 22px of the text); 768
  241×136 at rest, 261×147 focused; 360 330×186 either way.

## Round 7: featured hero and row

The flatten/expand idea was dropped. The top of the home page now has a permanent large hero for one featured video, and its content cycles.

- **Hero** (`src/components/Featured.tsx`, `Hero`): the picture is on the left. The detail column on the right opens with the "Featured" heading (gold rule and display h2), followed by the collection eyebrow, the title (h3), the facts line, the summary, and Play, More like this and Save. The picture has no frame (no ring, shadow or rounded corners): a mask melts its edges into the backdrop, most towards the details and the row below, as a streaming app's billboard (`.hero-still`). The details are on show already, so More like this opens the quick look on what it adds: its More like this row, focus on the first card (`#more-like-this`). On phones it stacks in this order: Featured, picture, details. It opens on the first featured video.
- **Featured row**: every featured video is the first row of cards (`VideoGrid` row layout, `aria-label="Featured videos"`). It has no heading and no arrows. From lg all five fit in one line, and every home row now shows five cards from lg too (`.row`, `--row-cols: 5`, about 249px at 1440), so the rows match. Below lg it scrolls sideways at the usual card size. Also new follows as an ordinary row of five (`HOME.alsoNew` in `src/data/split.ts`), then the rest of the page.
- **Cycle**: the hero moves to the next featured video after `ADVANCE_MS` (7 s) of no click or key press. It pauses while the pointer is over the hero or the row, while focus is in them, while a preview plays, while a dialog is open, or while the tab is hidden. A card under a resting pointer (`HOVER_INTENT_MS`, 150 ms) or a card in focus takes over the hero at once. The active card has a gold outline round its picture (no tint), and a thin gold line along its foot counts down to the next video. The line is hidden with reduced motion. A pause button beside "Featured" stops it until pressed again, on the next visits too (`upou:hero-paused`); under reduced motion the hero holds still by itself and the button is hidden.
- **Motion**: a View Transition, `html[data-hero-swap]`. The picture cross-fades in about 500 ms, while the text fades up out and settles back in. Pointer events pass through the transition layer. With reduced motion the swap is instant.
- **Remote**: a card in the Featured row reveals the whole hero above it rather than centring the row. This uses `data-reveal-whole` in `lib/spatial.ts`. On screens under 56rem tall (laptops), the hero tightens so that hero and row fit together: two-line title and summary, no facts line, and the picture cut at its foot, never the text.
- **Cue**: "More video resources below" shows from load until the footer comes into view (IntersectionObserver), and again after the footer leaves. It fades in once and nudges once. Each press scrolls the next row below the top one to the resting place, and from a keyboard it also focuses that row's first card. It steps aside while it would cover the card in focus, and it adds to `scroll-padding-bottom` while shown.

## Round 8: a TV-app look, same layout

The user asked for "a really beautiful TV app like disney plus, netflix, amazon prime" without changing the layout. Four owners worked paint only: every measured box stayed within 2 px at 1366x768, 1920x1080 and 390x844 (bounding-box baselines before and after). The rules still hold: no red or maroon tint over imagery, the strict frame rule, full keyboard and remote navigation, AA contrast, reduced motion.

### Chrome and tokens

- **Glass header.** It is always `bg-glass` (paper at 86%, near-black at 80% in dark) with `backdrop-blur-lg backdrop-saturate-150`. It keeps the same size, stripe and position. Once scrolled it gains `shadow-elev-2` and a glass hairline. The opacity is the floor at which ink-2 text keeps AA (4.67:1) over a black picture beneath, so no text in the header is lighter than ink-2 (the tagline in ink-3 had 3.48:1 over a white picture in dark).
- **Glass tab bar.** It uses `bg-surface/92` with the same blur, so the ink-3 labels keep AA (4.62:1) over black. The active tab has a semibold label, a glowing top bar (`--color-glow-brand`) and a soft halo on its icon. The focus ring sits inside the tab (`-outline-offset-4`), because the bar is flush with the screen edge.
- **Header search field.** It is part of the glass family: `bg-surface/90`, a glass hairline and `shadow-elev-1`, turning opaque on hover and focus. The proof-of-concept pill is frosted.
- **Primary (Play).** It keeps the maroon fill and adds `--gradient-action`, a top sheen and a soft drop (`--shadow-action`). On hover and focus it brightens to 110% and lifts 2px (a transform, motion-safe only). On focus it adds a paper ring inside the outline and the glow outside it.
- **Secondary.** It is now a frosted-glass pill: `bg-frost`, `border-glass-border`, `shadow-elev-1` and `backdrop-blur-md`, in ink rather than forest. On hover and focus it lifts to `bg-frost-2` and `shadow-elev-2`. Dark frost is dark enough that ink keeps AA (4.77:1) over a white picture. Icon buttons share the same variants.
- **Ghost buttons.** They frost on hover (`bg-frost`, `shadow-elev-1`).
- **One TV focus.** Every control keeps the 2px ring at 2px offset (maroon on paper, gold in dark) and gains a soft bloom (`0 0 18px 2px var(--color-glow)`). The bloom is neutral, a dark halo on paper and a light one in dark, so it never tints a picture; the ring carries the brand colour.
  - The bloom is applied in the base layer to `a`, `button`, `input`, `select`, `textarea` and `summary`. It skips anything with an `outline-none` class (focus shown elsewhere), anything inside `article` (cards) and the reel.
  - Bands re-colour the bloom to gold through `band-focus`.
  - Components with their own box-shadow add `focus-visible:shadow-glow`.
- **Dark theme.**
  - Surfaces are deeper and warmer: paper `#141112`, surface `#1e1b1c`, surface-2 `#2a2627`, line `#3a3536`.
  - ink-3 still clears AA on every surface (6.45:1 on paper, 5.14:1 on surface-2).
  - The browser chrome colour should follow (see hand-offs).
- **Light theme.** `--shadow-lift` is now two layers, a contact shadow plus a soft drop, and the elevation steps are `--shadow-elev-1..3`.
- **Chips.**
  - At rest they are frosted pills with `shadow-elev-1`. They have no blur, because they come in long rows.
  - Selected chips take the primary's gradient and sheen.
- **Badges.** They get a 12% currentColor inset hairline.
- **Section headings.** The gold rule runs gold to amber with a faint gold glow, stronger in dark.
- **Menus.** They use solid `bg-surface`, a glass hairline and `shadow-elev-3`. Items frost on hover and focus, and the focus ring sits inside the item. The menu was 78% glass at first and 95% later: words and pictures still read through it.
- **Skeleton.** Plain blocks that stand still. They fill home rows that are mostly below the screen, and a sheen on each (70 at once) used the time the cards need: in Safari of 2022 "Recommended for you" came after 7 to 15 seconds, without it after 3 to 5.
- **Selection and scrollbar.** The selection colour is maroon at 16% (gold at 30% in dark). The page scrollbar is themed by colour only: `scrollbar-width: thin` would shrink the Windows gutter from 15px to 10px and reflow the page (measured), so it is left out.
- **PageBand and footer.** Both use `--gradient-band`: a light top-left corner and a deeper foot, on brand bands only (they hold no imagery).
  - Gold bands skip it, because the darker foot would drop charcoal/90 text to 3.67:1 in dark.
  - The band rule glows gold.
  - The eyebrow uses `--color-gold`, not the band's gold: over the light corner of a forest band in dark that had 3.97:1, now 5.4:1.
  - The footer's bottom strip is 10% deeper.
- **`.light-scope`.** Always-light surfaces opt into the light values of the depth, glass and action tokens. `--gradient-action` and `--shadow-glow` are re-declared there, so they resolve from the scope's colours rather than from `:root`.

### Home and cards

- **Cards, TV style** (`browse.css` `.card-lift` on the article, `.card-media` on its image box; VideoCard, Recently viewed, See all tile `.card-tile`): at rest a 1px hairline. Under the pointer or keyboard focus the box rises 2px, gains a soft neutral glow ring (ink-tinted in light, white in dark) and a two-layer elevation shadow, and the picture inside eases in to 1.05 (`transform`, so it composes with the bar-crop `scale`); the box itself never scales. A press settles it (120ms). The keyboard focus keeps its instant 3px outline (maroon, gold in dark). Reduced motion: no rise, no scale, no transitions; ring and shadow still mark the card.
- **The preview reel scales with the picture** (`.card-preview` gets the same 1.05), so the still-to-reel cross-fade has no size jump. It fades in over 400ms and, after the end card, fades out over the last 350ms of END_HOLD_MS (`data-ending`) before it unmounts: the still returns by a cross-fade, never a pop.
- **Streaming-row edges**: rows that scroll show the next (and, once paged on, the previous) card in the gutter, fading out under a mask (never a tint). The fade is driven by the track's own scroll timeline (`animation-timeline: scroll(self inline)` on registered `--row-fade-l/r`), so it switches off at each end and in rows that do not scroll; it spans the gutter beyond the 0.75rem an edge card's focus ring and lift need, so rings stay at full strength. Browsers without scroll timelines keep the old clip. Rows render six cards at first (FIRST_ITEMS), so the sixth peeks at rest from lg.
- **Glass controls** (`.browse-glass`): the row arrows are small frosted circles (translucent surface, light rim, 16px backdrop blur, soft shadow). Kept to small controls: backdrop blur is never put on big areas. The two pills that float over text, "More video resources below" and the quick look's "More like this", have the same look on a solid fill (`.browse-solid`).
- **Featured row's active card**: the gold outline (2px, 3px offset) gains a soft gold halo outside the picture; the countdown is a rounded gold line inset 10px from the picture's sides and 8px from its foot, on a faint light track, so it reads as a progress bar. Reduced motion hides the line and its track.
- **Hero**: the scrim over the grey backdrop is paper only (`.hero-scrim`: the old top-to-bottom fade plus a soft vignette at the edges); the eyebrow tracks a little wider (0.14em); the title gets kerning and, in dark, a faint shadow lifting it off the backdrop; the facts line's separators drop to ink-3.
- **Family panels** (`.browse-panel`): How it works steps and the history-off note get a faint top light and a soft elevation over their hairline border. The "New" badge on cards gets a soft top sheen (`.card-new`); its ring comes from ui/Badge.
- **Page dots**: inactive dots at ink-3/35, the active one maroon (gold in dark), colour eased over 300ms; no width animation (no layout shift).
- **Class names**: the card classes are `card-*` / `browse-*`, not `tv-*`: pages.css (R8-4) owns a global `.tv-card` and the two collided in the first pass.

### Watch page

Paint only. Every measured box of the watch page stays within 2 px at 1366, 1920 and 390.

- **Ambient light:** in dark mode, from md up, the stage sits over a wide blur of its own poster
  (`WatchAmbient` in `WatchBackdrop.tsx`, `.watch-ambient`), as in a TV app's ambient mode. Like
  YouTube's, it shows only in the dark theme. It is grey (`grayscale(1)`), so no still casts a colour
  around the picture; a red frame gives no red glow. It sits 4% low, so little of it reaches the
  Back row. It reuses the backdrop's quarter-size layer scaled 4×, so the blur runs on a small
  layer. It fades in once loaded, and has no fade with reduced motion.
- **Surroundings (dark):** a soft radial vignette over the backdrop's dark wash darkens the far
  corners. The stage gets a 1px white/9% hairline and a deep, long drop shadow. In light mode the
  stage has a hairline plus a two-step soft drop. The stage's shadow lives in `watch.css`; the
  utility shadow and ring classes are gone.
- **Stage cap:** `--stage-cap` now sits on `.watch-stage-wrap`, so the stage and its ambient layer
  share it.
- **Reel controls:** Unmute is a frosted pill: white at 72%, a lit top edge, a 10px backdrop blur
  and a soft drop. Skip preview is a maroon pill with a slight top sheen. Both lift 1px on hover or
  focus, with no lift under reduced motion. They stay in the band, never over the picture.
- **Progress bars:** the reel's bar and the autoplay countdown have a rounded head and a
  dark-to-brand gradient (maroon-2 to maroon; action to maroon).
- **Play / Pause key:** a frosted pill over the video: paper at 84%, a lit edge and a 12px blur.
  Its label is at least 7.8:1 over a black frame.
- **Up next as a TV queue:**
  - A focused or hovered row's thumbnail gets the gold frame, a soft drop and a lift (−2px,
    scale 1.03). A focused row also takes the hover wash. None of this moves under reduced motion.
  - The Now playing row adds a faint forest edge (inset, 22%). Its level-meter bars rise and fall
    for five beats, then rest (`.watch-eq`); under reduced motion they stay still.
  - Refresh turns 45° under the pointer. The Autoplay knob has a little depth, and the track has a
    soft forest halo when on.
  - The list's edge fades use eased stops (0.3 / 0.75 / 1) instead of a straight ramp.
- **Around the stage:** Back's arrow nudges left on hover or focus. The phone's floating Back is
  frosted glass. Saved adds a soft gold glow. Show more's chevron and the Source arrows lean the
  way they go on hover. None of these move under reduced motion.
- **Autoplay card:** a soft light falls across the paper from the picture's side, and the
  thumbnail has a hairline and a deeper drop. The card now also sets the light values of R8-1's
  button tokens (frost, glass border, elevation, glow, action gradient). Without them, Cancel
  turned into a dark grey pill inside the always-light card in dark mode.
- **Measured:**
  - Contrast:
    - Focused-row facts on the wash: 4.77:1 (light), 5.14:1 (dark).
    - Breadcrumbs over the brightest ambient pixel: 8.1:1 (dark).
    - Unmute label: 11.7:1. Player key label: 7.8:1 or better.
  - Keyboard and remote walk identical to the baseline: → to Now playing, ↓, Enter (focus stays
    on the new page's Now playing row), ← to the stage, ↓ to Unmute, → to Skip, Esc = Back.

### Quick look and secondary pages

- **One stylesheet:** `src/components/pages.css`, unlayered, imported by the components and pages that use it. Paint only, except the spacing of the two sheets (`.tv-sheet`): no other rule changes a box size or position (layout guard: every measured box within 2 px at 1366, 1920 and 390).
- **Modal backdrop:** the quick look, Privacy and Shortcuts dim the page to `rgb(14 13 14 / 0.62)` and soften it with `blur(8px) saturate(0.85)` (`html dialog[data-details]::backdrop`, `html dialog.tv-sheet::backdrop`; these out-rank the `backdrop:bg-overlay` utility). The fade in and out stays in browse.css.
- **Floating panels** (`.ql-panel`, `.tv-sheet`): a deep soft shadow and a hairline edge in place of the drawn line border (since Round 9 the menus' pair, `shadow-elev-3` and `border-glass-border`). Phones: the quick look is full screen, so no shadow.
- **Quick look picture** (`.ql-still`): no frame at rest. Its edges melt into the panel the way the home hero's `.hero-still` does: 7% side fades, a 7% top fade and a fade from 88% at the foot. Phones: only the foot fades. Under keyboard focus the mask comes off and the picture firms into a rounded card with a drop shadow, so the focus ring sits on a real edge. It still grows 1.08 (motion-safe).
- **Quick look Close:** uses R8-1's frosted `secondary` IconButton (glass over the picture on phones). It has no override of its own, so it keeps R8-1's focus glow.
- **More like this** (`.ql-more`) and **My List starter picks** (`.tv-hairline`): the hard top border becomes transparent. A hairline that fades out at both ends is painted in its place. The quick look tray also sinks a little, with a surface-2 wash fading out over 16rem.
- **Collection cards** (`.tv-card`, `.tv-cover`): a soft neutral vignette over the cover (`radial-gradient(... transparent 55%, rgb(0 0 0 / 0.22))`, never a colour). Hover lifts the card 4 px with a deeper shadow. Focus lifts it 6 px and scales it 1.03, with the 3 px focus ring. Dark mode adds a gold bloom around the card (`--tv-glow`); light mode has none, so no maroon haze. The stills drift to 1.05 under hover or focus, using `transform`, which composes with their crop `scale`. Reduced motion: no lift, scale or drift; the ring stays.
- **Search suggestions** (`.tv-suggest`): a glass panel, surface at 94% with `blur(18px) saturate(1.5)`, a hairline edge and a deep shadow. 94% keeps the 12px kind labels at 4.5:1 or better even when a black or white patch sits behind the blur (4.8:1 worst case in both themes). The active row gets an ink 9% wash, keeps the focus outline, and its kind label lightens to ink-2.
- **Empty and not-found states:** `.tv-spot` gives an empty state (My List, Search "Nothing matched") a soft gold spotlight on the page surface. `.tv-spot-page` gives Not found (404 and a missing collection) a corner glow from the top left. Gold is mixed at 12% in light and 7% in dark (`--tv-spot`), so it never turns muddy on charcoal. Neither is ever over a picture.
- **Shortcuts keys:** keycaps get a surface-to-surface-2 gradient and a 2 px inset base shadow.
- **Type:** quick look title and search results heading at -0.01em tracking.

## Round 9: TV-app polish, second pass

Paint only again; the same layout guard (boxes within 2 px; only the How to cite section, added separately, moves content below the watch page's facts line). The hero's second button is back to "Details" and opens the quick look with `#details`.

### Chrome and tokens

- **Ten-foot focus.** `--shadow-glow` is now two neutral layers: a close halo `0 0 14px 2px var(--color-glow)` and a wide bloom `0 0 40px 8px var(--color-glow-soft)`. Dark lifts both (glow white at 32%, soft at 16%) rather than changing the geometry, so the base rule and the `shadow-glow` utility match. `band-focus` turns both gold. The ring (maroon on paper 8.87:1, gold on dark 12.03:1) still carries the brand.
- **Glass controls.** New tokens are `--shadow-glass` (a light top rim, a hairline and a soft drop) and `--color-rim` (a light border). They match R8-2's glass row arrows and are declared in both themes and in `.light-scope`. Use them as `shadow-(--shadow-glass)` and `border-rim`.
- **Chips.** At rest they stay frosted. On hover and focus they turn to glass (`bg-frost-2`, `border-rim`, `--shadow-glass`) and lift 2px (motion-safe only), with no blur. Focus adds the glow, and selected chips now get the glow on focus too.
- **Breadcrumbs.** Each link keeps its 40px box. A frosted glass pill inside it shows on hover, and on focus it carries the ring and glow. The pill is 8px wider each side, absorbed by negative margins, so the text never moves. A named group (`group/crumb`) stops an outer `.group` from lighting it.
- **See all.** A frosted pill (a `::before` 10px wider each side and 32px tall, behind the text) shows on hover and focus and carries the focus ring. The link's box is unchanged.
- **Header nav links.** They hover as a glass pill, matching the chips and breadcrumbs.
- **Scrolled header edge.** `shell-edge` adds a tri-colour hairline (maroon, gold, forest, fading at both ends) along the header's foot, with a faint gold glow above it. It sits inside the header, so it never falls over a picture. It is at 45% on paper and 85% in dark, and fades in over 300ms with `[data-scrolled]`.
- **Theme switch.** The page cross-fades over 320ms through a View Transition (`html[data-theme-fade]`, so pointer events pass through). It runs once however many `useTheme` callers apply the theme. With reduced motion, hidden tabs or no View Transition support, the theme changes at once. CLS stays 0.
- **Dark depth from shell utilities.** Tailwind inlines `shadow-*` theme values at build time, so `shadow-elev-1..3`, `shadow-lift` and `shadow-action` always used the light values, even in dark. Shell components now use the var form (`shadow-(--shadow-elev-2)`), so the dark depth tokens apply.
- **Inner scrollbars.** `shell-scroll` gives an inner scroll area a thin themed scrollbar. It is for menus, dialogs and the Up next list, and never for the page. Tailwind only emits it once a component uses it.
- **Skip link.** It takes the primary's gradient and sheen, with the glow on focus.

### Home and cards

- **"More video resources below" fade** (`browse.css` `.more-below`): no longer a tall paper gradient up the screen. It is a soft paper pool behind the pill (a 22rem x 5rem radial) and a thin full-width fall-off along the screen's foot (0.75rem from md; on phones it rises to just above the tab bar). Titles beside the pill (the Featured row's at 1366x768) stay crisp; paper only, never a colour. `--more-foot` is the room under the pill.
- **Edge peek reads as imagery** (`.row-track` scroll-timeline mask): two mask bands. The pictures (the track's 0.75rem top padding plus a 16:9 card image, `--row-img`) fade across the whole gutter as before; the text below them is gone within the first fifth of the fade, so a peeking card shows only its picture. Same `--row-fade-l/r` timeline, so ends and rows that do not scroll still have no fade. The text's own fade (`--row-tail-l/r`) reaches over the peek on the right only: between the ends a whole card stands at the left, and only the row's end cuts one there.
- **Row arrows never rest over the peek**: from 80rem the quiet resting outline is gone; the arrows come in (glass) only while the row is hovered or holds focus, as below 80rem. They stay Tab stops; the remote passes over them as before.
- **TV-sized focus** (from 120rem): card titles rest at ink-2; the card in keyboard focus or under the pointer turns its title full ink (not maroon) and lifts whole, 2px, title and picture together. The article moves, not the title: a transform on the title would make it the stretched link's containing block and shrink the click area. The hover keys on the static `li`, so the 2px move never drops it. The picture's own 2px rise is cancelled at that size (total lift stays 2px). Reduced motion: colour only.
- **Preview progress** (`.card-preview-bar`, rendered by preview.tsx inside the reel overlay): while a card's reel plays, a 3px rounded gold line on a faint light track along the picture's foot, inset like the Featured countdown. It shows once the reel paints its first frame (no `.reel-loading`), runs REEL_MS (10s) and pauses with the reel's `data-paused`. Only on `.card-media` (never on the hero or the quick look). The Featured row's countdown steps aside while its card previews. Reduced motion: hidden (and previews do not start).
- **See all tile**: its collection bar takes the brand band's gradient (`--gradient-band`: a light corner and a deeper foot over the tone), and the chevron is a small glass circle (`.browse-glass`).
- **Hero holds while any preview plays**: the auto-advance now checks for a `.card-preview` anywhere on the page, not only in the featured zone. Before, a hero swap under a playing Also new preview restarted it (measured: the preview dropped exactly when `data-lead` changed).
- **Hero second button back to Details** (user request via the lead): InfoIcon + "Details", linking `#details` (`AT_DETAILS`) so the quick look opens on the video's details and citation. The button is 41px narrower than "More like this" (157 to 116px); Save moves left by the same.

### Watch page

Paint only. All of the watch page's own boxes stay within 2 px at 1366, 1920 and 390. The only
boxes that moved sit below CITE's new "How to cite" section, and they moved because of it.

- **Autoplay card tokens:** the card now carries R8-1's `.light-scope` class (AutoplayNext), so its
  buttons use the shared light action, frost, depth and glow values. The copies in `.watch-autoplay`
  are gone; the card sets only its page palette (paper, ink, line, forest, focus). Its focus glow is
  now the shared neutral one, not the old maroon one. Cancel stays a light frost pill in dark mode.
- **Countdown ring:** a 2px maroon arc drains clockwise around the seconds over the 5 s countdown,
  in step with the bottom bar (`@property --watch-spent`, a conic gradient masked to a ring). The
  ring sits on a span that is never re-keyed, so it runs without a break. Only the number inside
  fades in each second. Under reduced motion there is no ring; the hairline circle and the number
  stay.
- **Reel band, no pink:** the blurred copy of the shot under the band's frost is grey
  (`grayscale(1)`, like the watch backdrop and ambient light). A red microphone or dress no longer
  shows as a pink smear in the band or beside a slide. The end card's band over the sharp poster
  goes from 94% to 97% paper for the same reason.
- **Light backdrop:** the paper share at the top goes from 55% to 86% (74% at 45%, then full
  paper). Dark stills no longer leave a grey smudge above the stage and the Back row.
- **Up next under focus:** while a row has keyboard focus, the list's top and bottom rules turn
  toward gold and a faint gold glow shows just above and below them (`:has(.watch-next:focus-visible)`).
  ↑ / ↓ already glide a clipped row into view (spatial.ts `focusAndReveal`, smooth scrollIntoView),
  and jump with reduced motion, so this round adds no CSS `scroll-behavior`. That would also animate
  the list's own scrollTop writes (centring the row now playing, Refresh) and break the in-sight
  check that keeps focus.
- **Player key time pill:** beside the focused Play / Pause key is a small pill in the same glass:
  the time played, the length and a thin charcoal progress bar. The values come from the embed's
  own `infoDelivery` messages (`currentTime`, `duration`), the same channel the player state already
  uses; there is no YouTube script. Seconds are whole, so it re-renders at most once a second. The
  length is rounded, as the embed's own clock shows it. The pill is `aria-hidden` and appears only
  with the key's `:focus-visible`. The key and pill share a positioned row (`.watch-player-keys`),
  so the key's box does not change.
- **Measured:**
  - The band under the red microphone (folklore, 2.6 s): the strongest red cast in the region,
    R − (G+B)/2, falls from 22 to 4.
  - The end card band: its mean red cast falls from 9.9 to 6.6. Plain paper alone measures 3.
  - Above the stage on a dark still: grey 210 rises to 235.
  - The time pill reads "0:01 / 1:20:15", the same as the embed's own clock.
  - Keyboard walk, the same as before: ↓ goes to Unmute, → to Skip, Esc = Back. → reaches Now
    playing; after ↓ and Enter, focus stays on the new page's Now playing row. The seed row stays
    on top, and Refresh sits 8 px from the title.

### Secondary pages and panels

- **Dialogs on R8-1's elevation and glass:** Privacy, Shortcuts and the quick look panel use `shadow-elev-3` and a `border-glass-border` edge (the menus' pair), plus a faint lit rim (`inset 0 1px 0` white at 6%). Privacy's sticky head line and the Shortcuts keycaps use `border-glass-border` too. In dark, Privacy and Shortcuts catch a faint light from above (`--page-sheen`: white 3.5% fading over 14rem; ink-3 stays 5.3:1). The quick look gets no sheen, because its picture sits at the top.
- **Search suggestions:** the same `shadow-elev-3` and glass edge as the menus. The 94% glass fill and blur stay.
- **Privacy switches:** under keyboard focus the knob takes a 2 px ring (focus colour at 40%), a neutral glow (`--color-glow`) and, in dark, the collection cards' gold bloom (`--tv-glow`). It grows 1.15 (motion-safe only; it stays inside the track).
- **Collections on phones:** the list reads as one glass group (`.page-glass`: frost fill, `shadow-elev-2`, lit rim, `glass-border` edge and dividers; no blur, since only the plain page is behind it). Rows take an ink wash: 4% on hover, 5% under focus. Both keep the ink-3 count at 4.5:1 or better (4.6:1 in dark under focus). Under focus a row keeps its 3 px inset ring. The cover takes a 2 px ring with a surface gap and a soft neutral glow, and comes forward 1.06 (motion-safe). The control bloom is off on rows, because it would spill over the neighbouring rows.
- **Collection cards (md up):** resting `shadow-elev-1`, hover and focus `shadow-elev-3` (focus adds the R8 gold bloom in dark), and a `glass-border` edge. The rule above the newest titles becomes a fading hairline (`.tv-hairline`).
- **Category page:** a soft gold spotlight spills from the band over the sort toolbar and grid (`.page-stage`: a 64×22rem ellipse at top centre, `--tv-spot`, page surface only, behind the cards). The sort switch is glass like the search chips (`glass-border`, frost, `shadow-elev-1`). The missing-collection page keeps the R8 corner glow.
- **"Showing N of M" and Load more (`PagedGrid`: 24 at a time on Category and Search, 120 on My List; a list that fits has neither):** a fading hairline (max 40rem, centred) sits halfway up the 40 px gap above (`.page-more::before`). The count is a quiet pill drawn outside its own box (`.page-count::before`, ink 6%, inset -4/-12 px), so nothing moves. Ink-3 on the pill: 4.7:1 light, 5.7:1 dark.
- **Class names:** new globals are prefixed `page-` (`page-glass`, `page-row`, `page-row-cover`, `page-stage`, `page-more`, `page-count`, `--page-sheen`). None appear in any other stylesheet.

## Previews for every video

Every video now previews, on the watch page and as a card preview (the user: "make sure all videos have previews"). This supersedes the earlier rule that a video without a clean still gets no reel or preview.

- **One clean image** (stills all flagged, but a clean poster or thumbnail): `plan.ts` uses it as the reel's single still, so the single-still reel plays and its end card matches the player poster. 74 videos (December 2026).
- **No clean image at all**: a type-only title card (`PromoReel`, `[data-title-card]`). It uses the collection's band colour (pinned light values, as TitleTile), with a short gold rule, the collection, the title in the display serif, and "channel · date". A gold glow and fine grain drift slowly behind the type, the type drifts the other way, a soft light sweeps once, and the type rises in. It shows no image anywhere, so the frame rule cannot be broken. Reduced motion shows a still card. 615 videos.
- The gate's frame-rule probe accepts a title-card reel whose end card holds no image.

## Round 10: depth and glass, third pass

Paint only. Shadows move to the var form (`shadow-(--shadow-elev-N)`), because Tailwind 4 baked the light values into `shadow-elev-*`, `shadow-lift` and `shadow-action`, so dark mode never got its depth. The quick look now always opens at the top of its panel; `#details` scrolls only when the title is truly off screen.

### Chrome and tokens

#### Chrome and tokens (R10-1-shell)

- **Dark depth, re-tuned.** In dark, `--shadow-elev-2`, `--shadow-elev-3` and `--shadow-lift` now have three layers: a contact shadow, a mid shadow and a wide ambient one. `--shadow-elev-1` has two layers, a little deeper. `--shadow-action` gets a slightly brighter sheen (16%) and a deeper drop. Surfaces now separate from the near-black paper the way a TV app's panels do. Light values are unchanged. The `prefers-color-scheme` mirror block matches. Every shadow in the shell files already used the var form, so these values apply wherever they are used.
- **Header search field.** On hover it turns to glass, as the other chrome controls: `border-rim`, an opaque surface and `--shadow-glass`. On focus it keeps the focus-colour border and shows `--shadow-glass` plus the glow. The search icon brightens to ink-2 while the field has focus. The clear button frosts to glass on hover and focus.
- **Help menu.** Items turn to glass on hover and focus (`bg-frost-2` plus `--shadow-glass`), and focus adds the glow. The ring still sits inside the item. In light, the hairline and the drop are what make the hover visible, because frost-2 is nearly white on the 95% surface. The panel gets a light top rim (`inset 0 1px 0 var(--color-rim)`) over `--shadow-elev-3`. While the menu is open, its trigger stays glass (`aria-expanded:`), so the menu reads as coming from it.
- **Ghost buttons** (header theme toggle, Help and the others) turn to glass on hover and focus, as the chips: `bg-frost-2` plus `--shadow-glass`, and the glow on focus. **Secondary buttons** add a light top rim on hover and focus. They keep their elevation under focus too, where before the glow replaced it. **Primary buttons** keep `--shadow-action` under the focus glow.
- **Tab bar.** The active tab's icon sits on a small glass disc. The disc is a `::before` 4px beyond the 24px icon box (32px), with `surface-2` on paper and `frost-2` in dark, plus `--shadow-glass`. It fades in with opacity only (no scale), so reduced motion needs no special case. The icon's old drop-shadow halo is gone, because the disc carries it. The bar's top shadow is softer on paper (charcoal at 18%) and deeper in dark.
- **Footer links.** On hover and focus they show a glass pill: white at 8% with a light top rim, a hairline and a soft drop. The pill is a `::before` 8px wider each side and 28px tall, so nothing moves. The underline turns gold. The text stays paper (7.8:1 or better on the pill) rather than turning gold, because gold would fall to about 4.1 to 4.4:1 under the band's light corner in dark. The pill carries the band's gold focus ring and the gold glow, spelled out so `band-focus` colours apply.
- **Proof-of-concept pill** has a light top rim. **Empty-state disc** has a light top rim over `--shadow-elev-2`.
- **Deep bands** (maroon, forest, charcoal; not gold) set the page title with a soft contact shadow and a wide low one, so the serif sits off the colour. This is text only, never over imagery.
- **Layout guard.** 824 boxes were measured: header, nav, search, toggles, tab bar, tab icons, footer items, band, headings, chips, crumbs and the open Help menu, on home, collections and 404, at 1366x768, 1920x1080 and 390x844. The before and after builds matched exactly (0 px change). Two baseline runs also matched each other exactly.

### Home and cards

- **One glass family** (`browse.css` `.browse-glass`): the row arrows, "More video resources below", the See all chevron and the quick look's "More like this" now paint with the shell's glass tokens (`--color-frost`, hover `--color-frost-2`, rim `--color-rim`, shadow `--shadow-glass` with its light top rim). The local `--glass-fill`, `--glass-fill-strong`, `--glass-rim` and `--glass-shadow` are gone (they duplicated the shell's). The card tokens (`--card-hairline`, `--card-glow`, `--card-elev`, `--ease-tv`) stay local: the shell has no match.
- **Var-form shadows**: the play badge's baked `shadow-lift` is gone (it now uses `--shadow-glass`); the How it works and history-off panels use `var(--shadow-elev-2)`, so dark gets the shell's deeper value and the per-theme copies are deleted.
- **Glass play badge** (`.card-play`, browse-ui PlayBadge): the shell's deeper glass (`--color-glass`, as the header) with a rim and the glass shadow. Its `backdrop-filter` applies only while the card is hovered or its link has keyboard focus, so no resting blur layer sits on each of the ~80 cards (measured: 81 badges, 0 with a resting backdrop-filter). It settles in from `scale: 0.9` as it fades in; reduced motion: the fade only. Keyboard focus starts the preview at once, which hides the badge (unchanged), so in practice it is a pointer cue.
- **See all tile, TV focus**: the tile is itself the focused element, so the shell's unlayered `:focus-visible { transition: none }` made its 2px rise and glow snap while cards eased. `.card-tile:focus-visible` now restores the cards' 350ms `--ease-tv` rise and glow; the outline stays instant. Its hover keys on its `li` (`li:hover > .card-tile`, press `li:active > .card-tile`), so the 2px rise never drops the hover at the tile's foot.
- **See all bar, dark only** (`.card-bar::after`): a faint glow of the collection's own tone just under the bar, a blurred copy of the bar (8px tall, blur 6px, opacity 0.45) inside the tile. The pseudo-element exists only in dark (`content` is set only there). No imagery on the tile.
- **The See all chevron has no blur**: it sits on the tile's plain fill, so its `backdrop-filter` is off (`.card-tile .browse-glass`), one fewer blur layer per row.
- **Recently viewed at 120rem**: measured already on the TV title treatment (rest ink-2, focus and hover full ink, whole card lifts 2px, picture's own rise cancelled), same as VideoCard. No change.

### Quick look and pages

- **Quick look opens at the top of its panel (user bug).** The hero's Details (`#details`) used to scroll the dialog so the details or the citation (whichever was higher) sat 16 px from the top: 68-72 px on desktop (the panel's top edge and most of the picture's top gone) and 305 px on phones (the picture gone). Now every open, a similar title swapped in place included, shows the panel's top with `scrollTop` 0, and it stays there while the citation and the rest load (frame-sampled for 1.6 s at 1366x768, 1920x1080 and 390x844). `#details` focuses the details group with `preventScroll`. It scrolls only when the title and its facts line are off screen once the citation above them (phones) is in, and then only far enough to show them with 16 px of air. The title never goes past the top (`detailsShortfall` in details.ts: 61-91 px at 360x640, 0 elsewhere).
- **More like this pill clears How to cite.** From md up the pill sits on the panel's own 12-column grid, centred under the details column (cols 7-12 at md, 8-12 at lg, less the column's 2 rem right padding), so it never shares an x range with the citation (at 1366x768 it was 604-747 px, over the card's 197-739 px; now 880-1023 px). On phones the citation spans the panel, so the pill steps aside (invisible, out of the tab order, unless it has focus) while the citation is in the bottom 10% band it floats in (IntersectionObserver, `rootMargin: -90% 0 0 0`).
- **How to cite in the quick look (`.ql-cite`):** it keeps the watch page's card (glass-border edge, surface, `--shadow-elev-1`) and lifts off the panel with a warm paper fade (surface-2 at 60%, gone by 10 rem), a lit top rim (`inset 0 1px 0 var(--color-rim)`), and the themed elevation, so dark gets the deeper shadow.
- **Shadows in var form:** the sort switch `shadow-(--shadow-elev-1)`; Search suggestions, Privacy and Shortcuts `shadow-(--shadow-elev-3)`; quick look panel `md:shadow-(--shadow-lift)`. pages.css already used `var()` throughout.
- **Inner scrollbars:** `shell-scroll` on the Search suggestions listbox, the Help menu, the Privacy dialog and the Shortcuts sheet (730 px tall: it just fills 1366x768 and scrolls in anything lower). The quick look scroller stays as it is.
- **Collection cards:** under focus they now take the browse cards' neutral glow in light (`--shadow-glow`, through `--tv-card-glow`). Dark keeps the R8 gold bloom.
- **Privacy head:** the sticky glass head's rule becomes a fading hairline (ink at 16%, 10-90%). It is drawn as a 1 px bottom background over a transparent border, so the box doesn't change.
- **Collection covers:** a still's well (`.page-tile`, `.page-row-cover`) shimmers (a gradient layer moved by `transform`: a moving background is repainted for every frame, six times as much work for the page in Chrome) only while its image is loading. It stops once the image is in or has failed, never runs before the image is requested, and is off under reduced motion.

## Below lg: Up next and the stage (user bug)

- **No scroll trap.** Under the stage (below lg) Up next is no longer its own scroll area: no cap, overflow, overscroll containment, scroll padding or edge fades there. One swipe scrolls the rows and the page together, so swiping back up past the first row carries on to the video. From lg it scrolls on its own, as before.
- **The video stays in sight.** At every width below lg (`width < 64rem`), upright or on its side: the Back row sticks under the header and the stage under it, for the whole page, Up next included (`.watch-main` is `display: contents` there). Paper fades in behind both over the first 20px of scroll. While stuck the stage shrinks toward its bottom edge (paint only, scroll-driven `scale`, so the flow never moves) to `min(rest, 46svh)`; below 48rem with the tab bar the floor is `max(36svh, 100svh - header - tabbar - 9rem)`. Landscape at 4:3 or wider: the Back row overlays the paper beside the centred stage, so the stack is header + stage. On a phone on its side (`land`, from 16rem of height) Back stands beside the stage at rest too, and the stage takes the height between the header and the tab bar. The html scroll padding clears header, stack and the stuck stage, so a focused row never sits under it. The floating Back shows (md included) only once the stack has scrolled away at the page end. Reduced motion: the shrink is one step at the first pixel. Without `animation-timeline: scroll()` or `tan(atan2())`: upright stays sticky at full size, sideways nothing sticks.
- **Preview:** the pose's translate applies on top of the sticky place, so scrolling during the preview leaves the stage in its pose; when it ends the stage glides back up under Back. A row chosen while down at Up next now glides the stage (it is in view), rather than cross-fading.
- **Script:** `centreNowPlaying` and Refresh only ever scroll the list, so they leave the page alone under the stage. There, the More… cue comes when the viewer's own scrolling brings More… wholly into view above the tab bar (again only after scrolling back by 24px), and More… brings the first new row up under the stage (`scrollIntoView`, smooth unless motion is reduced). A row chosen by keyboard is far below the fold there, so the stage takes focus, as designed.
- **Bigger row text on upright phones** (below 40rem, portrait): the reason, eyebrow or Now playing line and the facts at 13px, the title at 16px, still clamped to 2 lines. From sm up nothing changes.

## Resume where the viewer left off (user request)

- **Saved place:** per video in `upou:positions` (`[{id, t, at}]`, newest first, at most 200), every 5 s while playing, on pause, `pagehide`, a hidden tab and unmount. Under 10 s changes nothing; the last 5% or 30 s (whichever is longer) or the end deletes it. Off by default: only once the viewer turns on "Remember where I stopped" (Privacy panel, under Save watch history, which it needs); until then the line above Recently viewed says where to find it. Turning it off, history off or Clear history deletes all positions. The same switch lets the YouTube player keep its own data (see "YouTube's own data" on the watch page).
- **Resume:** the embed gets `&start=N`; a "Resumed at m:ss · Start over" note shows for about 8 s (longer while focused or hovered), placed by the stage's size so it never covers YouTube's controls. Start over seeks to 0 and focuses the Play / Pause key.
- **Play from start:** beside Play in the hero and the quick look while a place is saved (icon-only when crowded). It passes `{ fromStart: { id, t } }`, which plays that video from 0 with no note, only while the saved place is still `t`.

## TVs, older browsers and the lite profile (user report: LG TV crash, 3 GB in Chrome)

- **Older engines:** the build targets `chrome79`: LG webOS 6 / 22 / 23 ship Chromium 79 / 87 / 94, Samsung Tizen 6.5 / 7 ship 85 / 94. Engines without `@layer` (before Chromium 99) get `legacy-layers.css`, the same Tailwind rules unlayered, loaded by `src/lib/lite.ts`; it also shims `Object.hasOwn` and `.at()`; `lib` in `tsconfig.app.json` names only what Chromium 79 has plus those two, so a newer method (`replaceAll`) fails the type check. An engine drops a whole rule for one word it does not know, so `tools/legacy-css.ts` says those words in older ones at build time: `:is()` / `:where()`, `translate`, `dvh`, `lh`, `cqi`, flex `gap` (margins, before 84), `:focus-visible` (`:focus`, before 87) and "narrower than" media queries. It also keeps `@property` from engines before 93: Chromium 85 to 87 crash on the second page load when a stylesheet with it comes from the cache. In the app's own CSS the fallbacks stand in the source: `@supports not (aspect-ratio …)` keeps 16:9 boxes and reel slides their size, `not (scale: 1)` the crop zoom, `not (height: 1lh)` the two lines that line a row's cards up, `not (color: revert)` stands for "no flex `gap`" (the build prefixes `appearance` inside `@supports`, so do not test for that). Accepted there: no `color-mix()` tints before 111, no gaps in wrapping rows on 79. webOS 4.x and 5.x (Chromium 53 / 68) are not supported.
- **Older iPhones and iPads:** the app runs from Safari 15 on (tried in WebKit builds of 15.0, 15.4, 16.0, 17.4 and 18.0). Vite does not lower regular expressions, and Safari before 16.4 stops the whole script at a lookbehind (`(?<=…)`), so the build fails on one (`vite.config.ts`). Before 15.4 there is no `<dialog>`: `src/lib/lite.ts` opens and closes it by hand, without Esc or a tap beside it. Before iOS 26 (and Chrome 115) there is no scroll-driven animation: on its side the watch page then keeps nothing in view, and Back and the picture lose their sticky `top` with it. `legacy-layers.css` rewrites only rules in layers, so an unlayered rule with a newer unit needs `--screen-h`, a `%` or an `@supports` block of its own; inside a custom property such a unit voids every rule that reads it.
- **Lite profile** (`data-lite` on `<html>`, `lite` in `src/lib/lite.ts`): on for TV user agents (webOS, Tizen, HbbTV and the like), `navigator.deviceMemory <= 2` and Chrome before 100; `?lite=1` / `?lite=0` force it. Same layout and remote navigation; it drops only memory-heavy decoration: the blurred backdrops, the watch poster band and ambient light, every `backdrop-filter` (glass tokens turn near-opaque), motion (end states, as under reduced motion), View Transitions, and the hidden preloaded player (the player loads when the preview ends). The preview reel, the autoplay countdown, the Esc tip and the copy toast keep their animations (their end states are blank or spent). Engines without container queries (before Chromium 105, so every current webOS TV up to webOS 23) skip the reel and card previews: the watch page opens on the player, because the reel's layout is built on container units. Measured on desktop Chrome at 1080p: preview phase about 850 → 570 MB total.
- **Where memory goes:** the app's JS heap stays under about 16 MB with no leaks (30-step journeys, 20 quick looks, 80 Up next steps). The large numbers are Chrome's GPU-process cache (0.7–0.9 GB peaks while stepping through videos, decaying to about 0.4 GB) and each YouTube iframe (about 300 MB with its process). LG recommends under 250 MB per web app.

## The catalog downloads in pieces (user request: "download big data in chunks and build it in the background")

- **Summary:** the app ships a build-time summary (`virtual:catalog-home`, `src/data/split.ts`): category names, slugs and counts, the people keys, and only the records the home's first screen shows (featured, newest 12, each collection's cover, the 25 newest of the 12 row collections). About 44 kB gzipped instead of 199.
- **Files:** the other records are JSON files (`assets/catalog-N-hash.json`, six chunks by a hash of the id, plus file 0, the pool: each collection's newest 24 and the newest 16 overall, which Up next's stand-ins read). Fetched with `fetch` (so never a script string literal in the heap), two at a time, low priority, after the first screen's images settle (`whenImagesSettled`), each followed by an idle gap. Each file parses in 1-3 ms and expands in 5-13 ms at 4x CPU. The whole catalog is installed in one step (`replaceCatalog`), so nothing derived changes while the files arrive; the videos of the first screen keep their objects.
- **Early use:** `catalogRoute` (the layout route's loader, App.tsx) decides what a page waits for: the home with an empty profile renders from the summary; `/watch/:id` and `?v=` fetch their own file (and the pool for Up next); every other page, and a home with history, waits for all files (blank `min-h-dvh` fallback, as the lazy watch page does). Search suggestions, the recommender and More like this wait for the whole catalog, then build in idle slices as before.
- **After a deploy** every file has a new name, so a tab opened before it finds a page's code, its stylesheet or a catalog file gone (404). `AppError` then reloads once (not again within a minute) and the visitor lands on the same address in the new version. A catalog file that merely did not arrive keeps Try again in place.
- **Marks:** `catalog:requested|body|arrived|parsed:N`, `catalog:complete`, `recommender:indexed`, `search:indexed` on the performance timeline.

## QA round with five agents (user request: "run 1 QA round with multiple agents")

Five agents in parallel on the production build: accessibility and remote, flows and stored state, the watch page and reel, tablet to 4K layout, and a code and security read. Fixed:

- **Remote entry:** with nothing focused (a fresh page, the skip link's `main`), ↓ starts from the screen's whole top edge, not its left corner, and lands on the hero's Play (`data-spatial="entry"`) first; ties go in reading order. The search page's chips now come before the first result.
- **The hero holds still** under reduced motion and while scrolled out of view.
- **My List:** the header count runs again once the whole catalog is in (a cold load showed 1 of 5).
- **Search:** a word of one or two letters (R, the C of C++, the 1 of #1) matches only as a whole word (2,124 results to 39 for "R"). The last one is taken as the start of a word when no video has it as a word: the page searches 250 ms after a keystroke, and said "No results" at 18% of the letters of a title typed out ("climate c"). One word in its spellings finds the same videos: "e-learning" and "elearning" (148 results to 1,204), "on-line" and "online", "wellbeing" and "well-being", "children" and "child".
- **Search as people put it:** when no video has every word, words for the kind of video or the side of a topic (`KIND_WORDS` in `catalog.ts`: webinar, latest, beginners, a year) are left out one by one, the least telling first, until one does ("climate change webinar": 0 results to 28; "pros and cons of online learning" ends at "online learning", so "online" goes after "pros" and "cons"). With one to three results and at least three times as many for the topic alone, a link offers those ("See all 39 videos for “statistics”"). When nothing is left to leave out, each word typed that finds videos is offered with its count ("nursing 56", "ethics 35").
- **Speakers** are found with or without titles and initials, and with a slip in the name ("melinda bandelaria"), but only when the query finds nothing otherwise, so no other word turns into someone's name. The names stay as the source writes them: some that look alike are two people. Under a title, the name of someone with another video here links to the search for them (`videosWith`, `Speakers.tsx`); a name with only this one stays plain text. Among several names a link's target is its line and no more (24px, the size WCAG 2.2 asks for), or a tap would open the person on the line above or below; a single name keeps the 40px target.
- **Stored lists** are read once per id, and history is capped at 20 on read too.
- **Reel:** when every large still fails (no maxres file), it retries the card-sized ones, then plays the title card, never an empty stage.
- **A malformed `/watch/50%` URL** no longer stops the app loading; it shows "Video not found".
- **SEO shells:** catalog text with `$'` or `$&` can no longer corrupt a page (function replacements); a clamped title never ends in half an emoji.
- **Header search at md:** the placeholder reads in full (no Clear-button padding while empty).

Left as they are, for a decision: the 4K page at scale 1 keeps desktop sizes in a 1600px column (a TV at 1920 CSS px is unaffected); "More video resources below" still covers a title on short wide screens (accepted in round 9); Esc in an empty search field still goes Back (user requirement); focus is not moved on in-app navigation; the deploy workflow still gives the build job Pages-write and OIDC permissions (a patch is in the PR; a workflow change needs the owner's push); `robots.txt` on a project site is ignored by crawlers.

## Micro-interactions (user request: "beautify all the pages with UI micro interaction")

Small answers to a press or a hover, in `src/micro.css`. Paint only (`scale`, `rotate`, `translate`, `opacity`, the check's stroke), 200–420 ms, no new dependency. All movement is off under reduced motion; every keyframe ends at the resting look, so the lite profile shows the right end state.

- **Only after a press:** `lib/tapMarks.ts` puts `data-tapped` on the button or link that was pressed. An icon pops because the viewer pressed it, never because a page opened with the video already saved.
- **Pressed:** every link and button dims to 60% while it is held (`index.css`), a card's picture to 70%. The browser's own tap mark is off and a phone has no hover: 64 of 163 sampled controls showed nothing under a finger.
- **Every page:** Save and Like pop; the theme icon turns in; the My List count bumps when a save changes it; the phone tab's icon dips under the finger and pops on arrival; a dialog's × turns under the pointer; carousel arrows lean the way they go.
- **Watch page and quick look:** the check mark is drawn on Save, Share and Copy citation, green on the last two; external-link icons lean out. (Two utilities for one property: the stylesheet's order decides, not the class list, so `text-forest` on a button needs its `!`.)
- **Collections, search, My List:** the sort pill slides over from the last choice (`--from`, CategoryPage); cards added by Load more fade in while the rest hold still; list-row chevrons nudge; the "All N collections" chevron turns; the empty-state icon settles in.
- **Switches:** the knob stretches while pressed.
- **Names match what is shown:** chips read "Research 3", My List "My List 4 saved", a saved card "Saved …", so voice control can say what it sees.

## Text and edges, page by page (user request: "500 rounds of improvement", visual pass)

- **Line ends:** headings wrap with `text-wrap: balance` and paragraphs with `pretty` (index.css), so no lone word ends a block. A title's "|" stays with the words before it (`showTitle`), never at the start of a line.
- **Facts line** (`.facts`: date, collection, channel): it wraps fact by fact, and a dot shows only between two facts on the same line.
- **Nothing readable through a floating control:** menus and pills over text are solid; glass is for controls over pictures.
- **Left edges line up:** the text of breadcrumbs, facts, headings and a card's Save starts on the edge of the block; what pads a target hangs outside it.
- **Text over a picture's glow:** in light, the blurred still is lifted to a light grey at its darkest (`.backdrop-img`), as the quick look's facts lie over it: over a black picture they had 3.96:1.
- **Chip rows** (`CHIP_ROW`): the scrolling row has room at its foot for the selected chip's shadow.
- **Arrows as keys** (the shortcuts sheet) use the system font: Instrument Sans has ↑ and ↓ but not ← and →.
- **Very large text or zoom:** below 16rem of height the header, the tab bar (then right under it), Back and the picture scroll away with the page, as fixed they left no room to read, the picture is no taller than the window and the floating pill goes; the tab labels shrink with the width (`min(0.75rem, 4.4vw)`) and below 14rem the theme button is in Help only.
- **Large text (130 to 200%) and zoom on phones**, below 18rem of width (`rem` in a media query is the text size the
  viewer chose, so 360px at 130% is 17rem): one card to a row and to a page, titles up to eight lines, words wider than
  the screen break, and the "Proof of concept" chip and the floating pill go. Below 14rem an Up next picture sits above
  its text. Back and the picture stop being pinned below 28rem of height on an upright or square window, and below
  20rem on one narrower than 30rem, where they left a strip to read in; the picture then takes the height between the
  header and the tab bar. The preview's type follows its stage, not the text size (`--rem` in `reel.css`), since the page
  below says the same in full; only its button labels grow, as far as the row has room. In the Privacy and Shortcuts
  sheets a switch, a button or an explanation without room beside its words goes below them, and the sheet's edges and
  title bar slim down (`--sheet-pad`). The Help menu ends above the tab bar and scrolls.
- **Text enlarged alone** (in-app browsers that follow the phone's font size, the text control of Safari on
  iPhone): lengths, `rem` and media queries stay, only letters grow. So text that can wrap has no fixed height,
  rows of controls wrap, a word wider than its box breaks (`overflow-wrap` on `body`), and the preview's copy,
  sized to its stage, takes the extra back (`--text-zoom`, measured once in `PromoReel.tsx`).
- **Translated pages** (the browser's own Translate): it swaps every bare text node for a `<font>` element, and React
  then updates or removes a node that is no longer there: an old label, or the error page. So text that changes is
  the only child of its own element (one template string, or a `<span>` beside an icon), and text that comes and
  goes is a whole element. References, people's names and the site's own name are marked `translate="no"` (Firefox
  turned "UPOU OER" into an invented Arabic word). Checked with Firefox's real translator, also into Arabic: it sets
  `dir="rtl"` on each element it translates, never on the page, so the layout stays as it is.
- **Titles in Filipino** carry `lang="fil"` (`langOf`, `lib/format.ts`, told by their small words), so a screen
  reader says them in a Filipino voice. A new place that shows a title or a description needs it too.
- **A control over a picture** (the quick look's Close) fills the 2px gap inside its focus ring with the panel's
  colour (`focus-visible:ring-surface`): the ring then shows on any picture.
- **The system's "more contrast" and "less transparency"** (`prefers-contrast`, `prefers-reduced-transparency`, one block
  in `index.css`): glass and blur turn solid and no blurred picture lies behind text; more contrast also takes text to
  7:1 and gives every button, chip and field an edge of 3:1. It works on the colour tokens, so a new surface needs
  nothing if it uses them; one with its own `/90` or `rgb(… / 0.8)` background has to be added to the list.
  The same block (`@variant solid`) serves browsers without `color-mix()` (TVs, Chrome before 111, Safari before
  16.2): there a theme colour with `/90` is the light one in both themes, and a `color-mix()` over a `var()` in our
  own CSS leaves no background at all. So the list matters for them too.
- **`land`** (a phone on its side) also asks for `min-width: 30rem`: zoomed to 400%, a laptop window is short and wide too, but too narrow for two columns.

## Printing and sharing (user request: "500 rounds of improvement")

- **On paper** (`@media print`, index.css): no header, player, Up next or card buttons; light colours in both themes; a card stays whole on one sheet, and so do the words beside the featured picture; an open quick look prints alone, without the blurred picture behind it (Chrome left most sheets blank with it); the YouTube link shows its address, the citation has the source page's.
- **An open quick look prints alone, once.** As a fixed layer it came out on every sheet of the page behind it (7 sheets, now 2). Home rows not loaded yet are left out (7 sheets, now 3), and so are pictures nobody scrolled to.
- **No heading alone, no empty sheet.** `SectionHeading` stays with what follows it; a home section stays whole, because that rule does not reach into a row (a size container). The last block of a page has no bottom padding on paper: that space alone started another sheet. Collections prints as a list without its covers (6 of 36 prints ended with an empty sheet, now 0, on half the paper), My List without what was watched.
- **The layout holds while printing:** Chrome counts the sheets first and reports the paper's width after, so `useMediaQuery` ignores changes in print. Collections had swapped its cards for the phone list and left 3 of 6 sheets blank.
- **Share:** a touch screen opens the system's share sheet, a mouse copies the link; each is the other's fallback, then a field with the link selected. The link is the video's own address (`canonicalUrl`), also in the quick look, never the address shown, which may be `/?v=…` or hold what a visitor's own link brought (`?fbclid=…`).
