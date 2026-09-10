# Missing Values — Mystery Value Squad

Interactive Grade 6 Math module teaching students to **find a missing
number** using inverse operations, fact-family reasoning, and ratio-table
scaling — one-step equations, missing addends and factors, and real-life
"what's missing" word problems across shopping, road trips, recipes,
rocket launches, market stalls, and more (CCSS 6.EE.B.5, 6.EE.B.6,
6.EE.B.7, 6.RP.A.3).

Built with the same architecture, styling, and 5-phase learning flow as
the reference module: **Wonder → Story → Simulate → Practice → Reflect**.

## Quick start

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
```

## What's inside

- **Wonder** — 5 curiosity-hook questions about missing values in
  everyday life (a smudged price tag, a simple equation, a rocket's
  flight time, scaling a recipe, and why "finding the unknown" matters),
  plus an "I Wonder! / I Think I Know! / Wow!" reaction row before
  revealing the CTA.
- **Story** — "Maya & Zayn's Mystery Value Squad", a 4-slide story
  introducing the **Balance Trick** (subtract what you know from the
  total to find what's missing) — narrated by Vex the fox — and it
  feeds directly into the 3 Simulate missions below.
- **Simulate** — 3 hands-on, low-pressure, story-connected **quest
  missions** (build-and-check gameplay with a hint toggle, not plain
  multiple choice):
  1. **🛒 Shopping Mission** — pick 3 item prices (one button choice per
     item) so the cart total lands exactly on the target, with a live
     equation that turns green the moment it balances. Multiple
     combinations can work, so it stays exploratory rather than a single
     "guess the right answer" puzzle.
  2. **🚀 Space Mission** — pick a speed AND a flight time from two
     option pools so Distance = Speed × Time hits the target distance
     exactly, with a live equation.
  3. **💰 Business Mission** — two market stalls' revenue and costs are
     fully revealed; tap the stall with the bigger profit, with a "Show
     Hint" toggle available before answering.
- **Practice** — 100 procedurally-generated questions (10 types × 10
  themed worlds) across 4 modes (Guided, Independent, Timed, Boss
  Battle). Every world's questions are dressed in that world's own data
  — Grocery Aisle is always about prices, Road Trip is always about
  speed/distance/time, Bake Shop is always about scaling recipes, and so
  on — so the theme actually matches the world title throughout.
- **Reflect** — recap quiz, key takeaways, and a confidence check-in.

## The 10 practice question types

1. Solve the One-Step Equation — n + a = b, n − a = b, a × n = b, n ÷ a = b
2. Find the Missing Part — Total = Part 1 + Part 2 + Part 3, solve for
   the missing part
3. Missing Value: Rate × Quantity — the fact family Total = Rate ×
   Quantity, solved for any of the three (price/quantity/total,
   speed/time/distance, etc.)
4. Missing Value in a Ratio Table — scale a known ratio up (or down) by
   a common factor to find the missing partner value
5. Missing Value After a Change — recompute a total (or a new part)
   once one more part joins it
6. Compare Missing Values — which of two scenarios has the bigger
   missing value, or by how much
7. Effect on the Missing Value — if a known part changes (total held
   fixed), does the missing part increase, decrease, or stay the same?
8. True / False — missing-value and equation concept statements
   (numeric and conceptual)
9. Word Problem — a real-life "how many more do I need" goal scenario
10. Interpret the Missing Value — what does solving for an unknown
    actually tell us?

## Story artwork

Slide images live in `src/assets/story/1.png` … `4.png` and are currently
**placeholders** — replace them with your own generated artwork at the
same file names.

**Recommended size: 1600 × 420 px, landscape** (this is the exact spec the
reference module itself documents in the same folder — the image frame,
rounded top corners, and `object-fit: cover` treatment are all unchanged
from the reference). Anything close to this ~3.8:1 landscape ratio will
crop cleanly; keep the main subject centered.

Suggested scenes (see `src/assets/story/README.md` for full AI-image
prompts):
1. Maya & Zayn kneeling over a torn grocery receipt with a smudged price
2. Vex the fox revealing the Balance Trick on a chalkboard (18 − 5 − 7 = 6)
3. Three missing-value investigations side by side — shopping cart, rocket, market stall
4. Maya & Zayn racing off with notebooks and a magnifying glass, confetti in the air

If an image file is missing, the app gracefully shows an "Image coming
soon" placeholder instead of crashing.

## Narration & units

`src/utils/narration.js` holds every spoken (text-to-speech) string.
Symbols and units are always **spelled out in full words** there —
"miles per hour" never "mph", "dollars" never "$", "percent" never "%",
"grams" never "g" — so narration reads naturally instead of stumbling
over symbols or abbreviations. On-screen-only text that is never spoken
(story highlights, mascot speech bubbles, question option labels) can
still use compact notation like "60 mph" or "n + 5 = 12" for visual
punch, since it's read, not heard.

No pre-generated audio is bundled with this module (`src/utils/audioMap.js`
is empty). Narration calls simply no-op silently until you generate audio.

To generate narration audio:
1. Add `VITE_ELEVENLABS_API_KEY=...` to a `.env.local` file.
2. Run `npm run generate-audio`.
3. Run `npm run clean-audio` any time to remove orphaned audio files.

## Large-text / accessibility notes

Font sizes and tap targets are enlarged throughout the module for
readability:
- A **module-wide base scale** (`html { font-size: 113%; }` in
  `globals.css`) increases every rem-based text size across all 5
  phases, without changing fixed-pixel layout sizes (icons, cards keep
  their proportions).
- Question text, option buttons, story text, wonder-phase text, buttons,
  badges, HUD chips, and diagram labels were **also individually
  increased** beyond the reference defaults.
- The **Simulate** and **Practice** (games) phases go further still via
  a `.game-scale` marker class (see the "LARGE-FONT / EASY-NAVIGATION
  OVERRIDES" section at the bottom of `src/styles/globals.css`) — adjust
  the sizes there if you want to tune it further. All new diagram and
  mission components are wired into this same system.

The **Home** and **Audio** controls are combined with the phase-navigation
pill into one continuous header cluster (`AppHeader.jsx` composing
`TopBar.jsx` + `PhaseNav.jsx`), fixed to the top-center of the screen —
circular gold-ring buttons flank the pill on either side, rather than
sitting in separate screen corners (matches the reference screenshot).

The whole layout is responsive (see the `@media` blocks throughout
`globals.css`), matching the reference module's tablet/mobile breakpoints,
and every practice/simulate screen scrolls internally so nothing is ever
cut off or unreachable on a small screen.

## Architecture

Same structure as the reference module:

```
src/
  config/          — characters, worlds/badges/modes, audio settings
  core/
    questions/      — procedural question bank + session/scoring helpers
    audio/          — narration hook
    hooks/          — keyboard & viewport helpers
  components/       — shared UI (buttons, diagrams, HUD, number pad, ...)
  features/
    wonder/  story/  simulate/  practice/  reflect/
  styles/          — design tokens + global CSS (theme-able)
```

Key differences vs. the reference module:
- `TopBar.jsx` + `PhaseNav.jsx` are still composed by `AppHeader.jsx`
  into one fixed, centered cluster (see "Large-text / accessibility notes"
  above) instead of three separately-positioned screen-corner elements.
- The **Play** phase is labelled **Practice** everywhere in the UI
  (nav pill, screen headings, mode names) — internal file/class names
  (`PracticePhase.jsx`, `.play-screen`) are unchanged, purely a naming
  detail with no effect on behaviour.
- Topic-specific diagrams: the generic **`ValueBondDiagram.jsx`** (any
  "total ↔ parts" fact family) is reused for 3 of the 10 question types,
  plus a new **`RatioTableDiagram.jsx`** for the ratio-table type and the
  existing **`CompareMeansDiagram.jsx`** for the compare-two-scenarios
  type. `AverageDiagram.jsx` was removed since averages aren't part of
  this topic.
- `features/simulate/simulations/*` → `ShoppingMission.jsx`,
  `SpaceMission.jsx`, `BusinessMission.jsx` — all build-and-check or
  compare-and-confirm activities with a "Show Hint" toggle, rather than
  type-the-missing-number puzzles.
- `WonderPhase.jsx` keeps the "I Wonder! / I Think I Know! / Wow!"
  reaction row inside the question card.
