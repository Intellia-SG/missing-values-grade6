# Story Slide Images — `src/assets/story/`

These 4 images are the banner artwork shown at the top of each Story-phase
slide card ("Maya & Zayn's Mystery Value Squad"). They are placeholders —
replace them with real artwork any time; the app hot-reloads automatically.

## Exact spec (matches the reference module 1:1)

| Property | Value |
|---|---|
| Dimensions | **1600 × 420 px** (landscape banner, ~3.8 : 1) |
| Format | PNG (JPG also works) |
| File names | `1.png`, `2.png`, `3.png`, `4.png` |
| Displayed size | Full card width × ~210px tall (desktop), scales down responsively on mobile — `object-fit: cover`, so keep the important subject matter vertically centered |
| Rounded corners | Top corners only (handled automatically by CSS — don't bake rounding into the image) |

If a file is missing or fails to load, the app automatically shows a
graceful "🖼️ Image coming soon" placeholder instead of breaking — see
`SlideImage` in `StoryPhase.jsx`.

## Suggested AI-image prompts

**1.png — Maya & Zayn find the torn receipt**
> A bright, friendly cartoon illustration for a Grade 6 math app: two kids
> (a girl and a boy, ages ~11) kneeling on a sidewalk, examining a torn
> grocery receipt together, one looking puzzled and one looking curious,
> flat vector illustration style, vibrant purple-blue palette, wide
> landscape composition.

**2.png — Vex the fox reveals the Balance Trick**
> A friendly cartoon fox character, clever and bright-eyed, pointing at a
> chalkboard showing "18 − 5 − 7 = 6" with sparkle effects around the
> equals sign, flat vector illustration style, teal-blue palette, wide
> landscape composition.

**3.png — Three missing-value investigations side by side**
> A clean flat-vector infographic-style illustration showing three
> friendly icons side by side: a glowing shopping cart (Shopping
> Mission), a rocket ship (Space Mission), and a market stall with a
> price tag (Business Mission), each glowing softly in a different
> accent colour, playful and educational, warm orange palette, wide
> landscape composition.

**4.png — Maya & Zayn racing off to investigate**
> A joyful cartoon illustration of two kids cheering and running with
> notebooks and a magnifying glass, a small fox mascot bounding beside
> them, confetti in the air, sunset colours, flat vector illustration
> style, green palette, wide landscape composition, no visible text.

## Replacing an image

Just overwrite `1.png` / `2.png` / `3.png` / `4.png` in this folder with
your new artwork at the same 1600×420px size — `StoryPhase.jsx` imports
them directly, so no other code changes are needed.
