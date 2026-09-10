// src/utils/narration.js
//
// Semantic helper functions wrap narration text with an ElevenLabs
// "style" tag. Every string here MUST exactly match the on-screen
// text shown in UI components (1:1 parity) and the `phrases` array
// in scripts/generate_audio.js, so audioMap.js lookups succeed.
//
// Units and symbols are always spelled out in full in narrated text —
// "degrees Fahrenheit" never "°F", "percent" never "%", "grams" never
// "g", "miles per hour" never "mph" — so text-to-speech reads them
// naturally instead of stumbling over symbols or abbreviations.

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

// ─── INTRO ────────────────────────────────────────────────────────────────
export function introNarration() {
  return [cheer("Let's join the Mystery Value Squad and crack the case of the missing number!")];
}

// wonder.constants.js and other on-screen text keep compact, standard
// math notation ("60 mph", "n + 5 = 12") since it reads naturally on
// screen. This helper spells every symbol and unit out in full —
// "60 miles per hour" — right before the text reaches text-to-speech.
function spellUnits(text) {
  return text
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
    .replace(/\bn\b/g, 'n');
}

// ─── WONDER ──────────────────────────────────────────────────────────────
// Narrates the EXACT question + subtext shown on screen (built from the
// WONDER_QUESTIONS entry itself) so audio/visual text can never drift apart.
export function wonderHookNarration(wonder) {
  if (!wonder) return [];
  return [
    cheer(`Hmm, I wonder! ${spellUnits(wonder.question)}`),
    think(spellUnits(wonder.subtext)),
  ];
}

// ─── STORY — "Maya & Zayn's Mystery Value Squad" ──────────────────────────
export const storyNarrations = {
  missingValues: [
    say("Maya found a torn receipt on the sidewalk: 3 grocery items add up to 18 dollars in total, but one price is smudged out and unreadable! Zayn thinks it's unsolvable — how can you know a number that isn't even written down?"),
    say("Vex the fox popped out of a mailbox with the squad's first tool: the Balance Trick. Whatever total you're missing a piece of, just subtract the parts you know — what's left over is the missing value! On the receipt, two items cost 5 dollars and 7 dollars, and the total was 18 dollars. So 18 dollars minus 5 dollars minus 7 dollars leaves exactly 6 dollars for the smudged price."),
    say("Missing values hide everywhere once you start looking, said Vex. A shopper works out a smudged price by subtracting what they know. A rocket engineer works out a missing flight time using speed and distance. A market-stall owner works out a missing cost using profit and revenue. Every single time, the trick is the same: use what you know to work backwards to what you don't."),
    celebrate("With the smudged price solved, Maya and Zayn grabbed their notebooks and Vex hopped onto Maya's shoulder. Three brand-new missing-value mysteries were waiting. Time to put the Balance Trick to work! Your turn now!"),
  ],
};

// ─── SIMULATE ────────────────────────────────────────────────────────────
const SIMULATION_NARRATIONS = [
  [say("Activity one — Pattern Builder! Discover the hidden pattern and drag the missing piece into the right spot. Let's go!")],
  [say("Activity two — Balance Lab! Add weights to the scale until both sides are perfectly balanced. Experiment away!")],
  [say("Final activity — Machine Fixer! The machine is broken — find the missing parts and fix it to get it running again. You've got this!")],
];

export function simulationStationNarration(stationIndex) {
  return SIMULATION_NARRATIONS[stationIndex] ?? [];
}

// ─── PRACTICE ───────────────────────────────────────────────────────────────
export const CORRECT_NARRATIONS = [
  cheer("Excellent! You found it!"),
  cheer("Brilliant! Keep going!"),
  cheer("That's exactly right! Well done!"),
];

export const WRONG_NARRATIONS = [
  think("Not quite, but good try! Remember, use what you know to work out what's missing."),
  think("Almost! Double-check your addition, subtraction, or division and try again."),
];

export function bossBattleNarration() {
  return [emphasize("The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Missing Value Master trophy!")];
}

export function bossWinNarration() {
  return [celebrate("You defeated the boss! The Golden Balance Trophy is yours!")];
}
