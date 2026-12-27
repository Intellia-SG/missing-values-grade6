// src/data/storyContent.js — 3 Sections (A, B, C) for Story Phase (Grade 6 Missing Values)

export const STORY_PANELS = [
  {
    panel: 1,
    section: 'A',
    title: 'Section A: The Torn Receipt Mystery',
    text: "Maya found a torn grocery receipt on the sidewalk: 3 items add up to $18 in total, and two prices ($5 and $7) are visible, but the third price is smudged out! Zayn thinks it's impossible — until Vex the fox shows them the Balance Trick: subtract the parts you DO know from the total. $18 − $5 − $7 leaves exactly $6 for the smudged price!",
    highlight: '🛒 Balance Trick: $18 − $5 − $7 = $6 — subtract what you know to uncover what is missing!',
    character: 'Vex the Fox',
    characterEmoji: '🦊',
    image: '/assets/story/story_a.png',
    imageAlt: 'Maya and Zayn holding a torn grocery receipt showing $5, $7, and a glowing smudged question mark',
    imageBg: '#2d1b6b',
    imageEmoji: '🧾',
    bubble: 'Whenever you know the total and some parts, subtract the known parts to find the missing piece!'
  },
  {
    panel: 2,
    section: 'B',
    title: 'Section B: Three Missing-Value Mysteries',
    text: "Missing values hide everywhere once you start looking! A shopper works out a smudged price by subtracting what they know. A rocket engineer works out a missing flight time using speed and distance (Distance = Speed × Time). A market-stall owner works out a missing cost using profit and revenue. Every single time, the trick is the same: use what you know to work backwards to what you don't!",
    highlight: '🛒 Shopping Mission  ·  🚀 Space Mission (Distance ÷ Speed)  ·  💰 Business Mission (Revenue − Cost)',
    character: 'Zayn',
    characterEmoji: '🧑‍🔧',
    image: '/assets/story/story_b_fallback.png',
    imageAlt: 'Three glowing mission panels: shopping cart, rocket speed and time, and market stalls comparing profit',
    imageBg: '#1a0f4e',
    imageEmoji: '🚀',
    bubble: 'Working backwards with the opposite operation unlocks shopping totals, rocket flights, and stall profits!'
  },
  {
    panel: 3,
    section: 'C',
    title: 'Section C: Case Open — Let’s Investigate!',
    text: "With the smudged receipt solved, Maya and Zayn grabbed their detective notebooks and Vex hopped onto Maya's shoulder! Three brand-new missing-value mysteries are waiting in the Simulation Lab: filling Maya's shopping cart to match the receipt, piloting a rocket across space, and comparing two market stalls to see which earned the bigger profit!",
    highlight: '🎯 Section A: Shopping  ·  Section B: Space  ·  Section C: Business — Your turn now!',
    character: 'Maya',
    characterEmoji: '🕵️‍♀️',
    image: '/assets/story/story_c.jpg',
    imageAlt: 'Maya, Zayn, and Vex at the market stall chalkboard showing $30 - ? = $18',
    imageBg: '#160b36',
    imageEmoji: '🍋',
    bubble: 'Let’s put the Balance Trick and Fact Families to work across all 3 real-world missions!'
  }
];
