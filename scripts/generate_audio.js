// scripts/generate_audio.js
//
// Pre-generates all known narration phrases as .mp3 files into
// public/assets/audio/ and writes src/utils/audioMap.js.
//
// Usage: npm run generate-audio
// Requires: VITE_ELEVENLABS_API_KEY in .env.local

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Load .env.local ────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const [key, ...vals] = line.split('=');
    if (key && !process.env[key.trim()]) {
      process.env[key.trim()] = vals.join('=').trim();
    }
  }
}
loadEnv();

const API_KEY = process.env.VITE_ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error('❌  VITE_ELEVENLABS_API_KEY not set in .env.local');
  process.exit(1);
}

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const VOICE_MODEL = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');
const MAP_PATH  = path.join(__dirname, '..', 'src', 'utils', 'audioMap.js');

const VOICE_SETTINGS = {
  statement:     { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
  question:      { stability: 0.55, similarity_boost: 0.75, style: 0.50 },
  encouragement: { stability: 0.50, similarity_boost: 0.85, style: 0.60 },
  emphasis:      { stability: 0.75, similarity_boost: 0.90, style: 0.20 },
  thinking:      { stability: 0.70, similarity_boost: 0.78, style: 0.40 },
  celebration:   { stability: 0.45, similarity_boost: 0.85, style: 0.80 },
  instruction:   { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
};

// ── Phrases to pre-generate ────────────────────────────────────────────────
// Every string here must exactly match the text passed to playNarration()
// in src/utils/narration.js, so audioMap.js lookups succeed at runtime.
// Generated from the segments actually fired by the app — keep this in
// sync whenever narration.js changes. Units are always spelled out in full
// ("centimeters", "square centimeters", "cubic centimeters") — never "cm",
// "cm²", "cm³", or "g" — so narration reads naturally instead of stumbling
// over symbols or abbreviations.
const phrases = [
  // WONDER — narrated text is built from each WONDER_QUESTIONS entry
  // (question + subtext), with symbols and units spelled out in full for speech.
  { text: "Hmm, I wonder! Maya bought 3 apples for a total of 6 dollars, but the price tag for one apple is smudged. If 2 apples cost 2 dollars and 2 dollars, what did the third apple cost?", style: 'encouragement' },
  { text: "If you know the total and some of the parts, you can always find the part that is missing!", style: 'thinking' },
  { text: "Hmm, I wonder! If n + 5 = 12, what number does n stand for?", style: 'encouragement' },
  { text: "Whatever you do to one side of an equation, you must undo it to find the missing number!", style: 'thinking' },
  { text: "Hmm, I wonder! A rocket travels at 800 miles per hour. If it needs to cover 3200 miles, how many hours will the trip take?", style: 'encouragement' },
  { text: "Missing time, missing speed, or missing distance — the same fact family solves them all!", style: 'thinking' },
  { text: "Hmm, I wonder! A recipe needs 2 cups of flour to make 12 cupcakes. How many cups of flour do you need to make 24 cupcakes?", style: 'encouragement' },
  { text: "Ratio tables scale up (or down) by the same factor on both sides!", style: 'thinking' },
  { text: "Hmm, I wonder! Why do detectives and mathematicians need to find missing values in everyday life?", style: 'encouragement' },
  { text: "From smudged receipts to rocket launches, knowing how to find an unknown is a superpower!", style: 'thinking' },
  // STORY — Maya & Zayn's Mystery Value Squad
  { text: "Maya found a torn receipt on the sidewalk: 3 grocery items add up to 18 dollars in total, but one price is smudged out and unreadable! Zayn thinks it's unsolvable — how can you know a number that isn't even written down?", style: 'statement' },
  { text: "Vex the fox popped out of a mailbox with the squad's first tool: the Balance Trick. Whatever total you're missing a piece of, just subtract the parts you know — what's left over is the missing value! On the receipt, two items cost 5 dollars and 7 dollars, and the total was 18 dollars. So 18 dollars minus 5 dollars minus 7 dollars leaves exactly 6 dollars for the smudged price.", style: 'statement' },
  { text: "Missing values hide everywhere once you start looking, said Vex. A shopper works out a smudged price by subtracting what they know. A rocket engineer works out a missing flight time using speed and distance. A market-stall owner works out a missing cost using profit and revenue. Every single time, the trick is the same: use what you know to work backwards to what you don't.", style: 'statement' },
  { text: "With the smudged price solved, Maya and Zayn grabbed their notebooks and Vex hopped onto Maya's shoulder. Three brand-new missing-value mysteries were waiting. Time to put the Balance Trick to work! Your turn now!", style: 'celebration' },
  // SIMULATE
  { text: "Mission one — Shopping Mission! Fill the cart with items so the total matches the target. Let's go!", style: 'statement' },
  { text: "Mission two — Space Mission! Choose the speed and flight time so the rocket covers exactly the target distance.", style: 'statement' },
  { text: "Final mission — Business Mission! Compare two market stalls and spot which one made the bigger profit. You've got this!", style: 'statement' },
  // PRACTICE — correct / wrong feedback
  { text: "Excellent! You found it!", style: 'encouragement' },
  { text: "Brilliant! Keep going!", style: 'encouragement' },
  { text: "That's exactly right! Well done!", style: 'encouragement' },
  { text: "Not quite, but good try! Remember, use what you know to work out what's missing.", style: 'thinking' },
  { text: "Almost! Double-check your addition, subtraction, or division and try again.", style: 'thinking' },
  // PRACTICE — Boss Battle
  { text: "The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Missing Value Master trophy!", style: 'emphasis' },
  { text: "You defeated the boss! The Golden Balance Trophy is yours!", style: 'celebration' },
  // INTRO / reserved — not currently narrated on-screen, but pre-generated
  // for future use (e.g. if IntroScreen narration is wired in later).
  { text: "Let's join the Mystery Value Squad and crack the case of the missing number!", style: 'encouragement' },
];


// ── Helpers ───────────────────────────────────────────────────────────────
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 55);
}

// ── CLI args ──────────────────────────────────────────────────────────────
// node scripts/generate_audio.js --index 4
// node scripts/generate_audio.js --text "Hello there!" --style celebration
// node scripts/generate_audio.js --list                (show all phrases + indices)
function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--index') out.index = parseInt(args[++i], 10);
    if (args[i] === '--text') out.text = args[++i];
    if (args[i] === '--style') out.style = args[++i];
    if (args[i] === '--list') out.list = true;
  }
  return out;
}

async function generateAudio(text, style) {
  const settings = VOICE_SETTINGS[style] ?? VOICE_SETTINGS.statement;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY },
      body: JSON.stringify({ text, model_id: VOICE_MODEL, voice_settings: settings }),
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs error ${res.status}: ${await res.text()}`);
  const buf = await res.arrayBuffer();
  return Buffer.from(buf);
}

// ── Main ──────────────────────────────────────────────────────────────────
(async () => {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const { index, text: cliText, style: cliStyle, list } = parseArgs();

  if (list) {
    phrases.forEach((p, i) => console.log(`[${i}] (${p.style}) ${p.text.slice(0, 70)}…`));
    return;
  }

  if (cliText) {
    const style = cliStyle || 'statement';
    const filename = `audio_${slugify(cliText)}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating single statement (${style}): "${cliText.slice(0, 60)}…"`);
    const buf = await generateAudio(cliText, style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    return;
  }

  if (Number.isInteger(index)) {
    const phrase = phrases[index];
    if (!phrase) {
      console.error(`❌  No phrase at index ${index}. Run with --list to see valid indices.`);
      return;
    }
    const filename = `audio_${slugify(phrase.text)}_${index}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    console.log(`🎙  Generating [${index}] ${phrase.style}: "${phrase.text.slice(0, 60)}…"`);
    const buf = await generateAudio(phrase.text, phrase.style);
    fs.writeFileSync(filePath, buf);
    console.log(`✅  Saved: public/assets/audio/${filename}`);
    console.log(`ℹ️   This single run does NOT rewrite audioMap.js — run without flags to regenerate the full map.`);
    return;
  }

  // No flags: full batch generation
  const audioMapEntries = [];
  let generated = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const filename = `audio_${slugify(text)}_${i}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const assetPath = `assets/audio/${filename}`;

    audioMapEntries.push([text, assetPath]);

    if (fs.existsSync(filePath)) {
      console.log(`⏭  Skipping (exists): ${filename}`);
      continue;
    }

    try {
      process.stdout.write(`🎙  Generating [${i + 1}/${phrases.length}] ${style}: "${text.slice(0, 48)}…" `);
      const buf = await generateAudio(text, style);
      fs.writeFileSync(filePath, buf);
      console.log(`✓ ${filename}`);
      generated++;
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`\n❌  Failed: ${err.message}`);
    }
  }

  const mapContent = `// src/utils/audioMap.js
// AUTO-GENERATED by scripts/generate_audio.js — do not edit by hand.
// Run \`npm run generate-audio\` to regenerate.

export const audioMap = {
${audioMapEntries.map(([text, p]) => `  ${JSON.stringify(text)}: ${JSON.stringify(p)},`).join('\n')}
};
`;
  fs.writeFileSync(MAP_PATH, mapContent);

  console.log(`\n✅  Done. Generated ${generated} new files. audioMap.js updated (${audioMapEntries.length} entries).`);
})();
