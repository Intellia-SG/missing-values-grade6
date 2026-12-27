// src/utils/narration.js
//
// Alice-voiced narration segments mapped 1:1 to pre-generated .mp3 assets in public/assets/audio/.

export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

export {
  VOICE_SETTINGS,
  VOICE_ID,
  VOICE_MODEL,
} from '../config/audio.config.js';

function spellUnits(text) {
  return String(text || '')
    .replace(/(\d+(?:\.\d+)?)\s*°F/g, '$1 degrees Fahrenheit')
    .replace(/\$(\d+(?:\.\d+)?)/g, '$1 dollars')
    .replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 percent')
    .replace(/(\d+(?:\.\d+)?)\s*mph\b/g, '$1 miles per hour')
    .replace(/(\d+(?:\.\d+)?)\s*km\b/g, '$1 kilometers')
    .replace(/(\d+(?:\.\d+)?)\s*kg\b/g, '$1 kilograms')
    .replace(/(\d+(?:\.\d+)?)\s*cm\b/g, '$1 centimeters')
    .replace(/(\d+(?:\.\d+)?)\s*ml\b/g, '$1 milliliters')
    .replace(/(\d+(?:\.\d+)?)\s*g\b/g, '$1 grams')
    .replace(/(\d+(?:\.\d+)?)\s*l\b/g, '$1 liters')
    .replace(/(\d+(?:\.\d+)?)\s*s\b/g, '$1 seconds')
    .replace(/(\d+(?:\.\d+)?)\s*h\b/g, '$1 hours')
    .replace(/—\s*and mathematicians\s*—/g, 'and mathematicians')
    .replace(/"missing values"/g, 'missing values')
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Let's join the Mystery Value Squad and crack the case of the missing number!")];
}

// ─── WONDER ───────────────────────────────────────────────────────────────
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${spellUnits(wonder.question)}`),
    think(spellUnits(wonder.subtext)),
  ];
}

// ─── STORY (3 Sections: A, B, C) ──────────────────────────────────────────
export const storyNarrations = {
  missingValues: [
    // Section A: The Torn Receipt & Balance Trick
    [
      say("Maya found a torn receipt on the sidewalk: 3 grocery items add up to 18 dollars in total, but one price is smudged out and unreadable! Zayn thinks it's unsolvable — how can you know a number that isn't even written down?"),
      say("Vex the fox popped out of a mailbox with the squad's first tool: the Balance Trick. Whatever total you're missing a piece of, just subtract the parts you know — what's left over is the missing value! On the receipt, two items cost 5 dollars and 7 dollars, and the total was 18 dollars. So 18 dollars minus 5 dollars minus 7 dollars leaves exactly 6 dollars for the smudged price."),
    ],
    // Section B: Three Missing-Value Mysteries (Shopping, Rocket, Market Stall)
    [
      say("Missing values hide everywhere once you start looking, said Vex. A shopper works out a smudged price by subtracting what they know. A rocket engineer works out a missing flight time using speed and distance. A market-stall owner works out a missing cost using profit and revenue. Every single time, the trick is the same: use what you know to work backwards to what you don't."),
    ],
    // Section C: Case Open — Launch into the 3 Missions
    [
      celebrate("With the smudged price solved, Maya and Zayn grabbed their notebooks and Vex hopped onto Maya's shoulder. Three brand-new missing-value mysteries were waiting. Time to put the Balance Trick to work! Your turn now!"),
    ],
  ],
};

// ─── SIMULATE (3 Stations: A, B, C) ───────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Mission one — Shopping Mission! Fill the cart with items so the total matches the target. Let's go!")],
  [say("Mission two — Space Mission! Choose the speed and flight time so the rocket covers exactly the target distance.")],
  [say("Final mission — Business Mission! Compare two market stalls and spot which one made the bigger profit. You've got this!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

export function simulationCompleteNarration() {
  return [cheer("That's exactly right! Well done!")];
}

// ─── PRACTICE ─────────────────────────────────────────────────────────────
export const CORRECT_NARRATIONS = [
  cheer("Excellent! You found it!"),
  cheer("Brilliant! Keep going!"),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Remember, use what you know to work out what's missing."),
  think("Almost! Double-check your addition, subtraction, or division and try again."),
];

export function playCorrectNarration(idx = 0) {
  return [CORRECT_NARRATIONS[idx % CORRECT_NARRATIONS.length]];
}

export function playWrongNarration(idx = 0) {
  return [WRONG_NARRATIONS[idx % WRONG_NARRATIONS.length]];
}

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Missing Value Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Balance Trophy is yours!")];
}

// ─── REFLECT ──────────────────────────────────────────────────────────────
export function reflectIntroNarration() {
  return [think("From smudged receipts to rocket launches, knowing how to find an unknown is a superpower!")];
}

export function reflectCompleteNarration() {
  return [celebrate("You defeated the boss! The Golden Balance Trophy is yours!")];
}
