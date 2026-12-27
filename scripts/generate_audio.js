// scripts/generate_audio.js
//
// Pre-generates all narration phrases using Alice's ElevenLabs voice (Xb7hH8MSUJpSbSDYk0k2)
// into public/assets/audio/ and writes src/utils/audioMap.js.
//
// Usage: npm run generate-audio
// Requires: VITE_ELEVENLABS_API_KEY in environment or .env.local

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const VOICE_MODEL = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'audio');
const MAP_PATH = path.join(__dirname, '..', 'src', 'utils', 'audioMap.js');

const VOICE_SETTINGS = {
  statement:     { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
  question:      { stability: 0.55, similarity_boost: 0.75, style: 0.50 },
  encouragement: { stability: 0.50, similarity_boost: 0.85, style: 0.60 },
  emphasis:      { stability: 0.75, similarity_boost: 0.90, style: 0.20 },
  thinking:      { stability: 0.70, similarity_boost: 0.78, style: 0.40 },
  celebration:   { stability: 0.45, similarity_boost: 0.85, style: 0.80 },
  instruction:   { stability: 0.65, similarity_boost: 0.80, style: 0.30 },
};

const phrases = [
  // INTRO
  { text: "Let's join the Mystery Value Squad and crack the case of the missing number!", style: 'encouragement' },

  // WONDER
  { text: "Hmm, I wonder! Maya bought 3 apples for a total of 6 dollars, but the price tag for one apple is smudged. If 2 apples cost 2 dollars and 2 dollars, what did the third apple cost?", style: 'encouragement' },
  { text: "If you know the total and some of the parts, you can always find the part that is missing!", style: 'thinking' },
  { text: "Hmm, I wonder! If n + 5 = 12, what number does n stand for?", style: 'encouragement' },
  { text: "Whatever you do to one side of an equation, you must undo it to find the missing number!", style: 'thinking' },
  { text: "Hmm, I wonder! A rocket travels at 800 miles per hour. If it needs to cover 3200 miles, how many hours will the trip take?", style: 'encouragement' },
  { text: "Missing time, missing speed, or missing distance — the same fact family solves them all!", style: 'thinking' },
  { text: "Hmm, I wonder! A recipe needs 2 cups of flour to make 12 cupcakes. How many cups of flour do you need to make 24 cupcakes?", style: 'encouragement' },
  { text: "Ratio tables scale up (or down) by the same factor on both sides!", style: 'thinking' },
  { text: "Hmm, I wonder! Why do detectives — and mathematicians — need to find \"missing values\" in everyday life?", style: 'encouragement' },
  { text: "From smudged receipts to rocket launches, knowing how to find an unknown is a superpower!", style: 'thinking' },

  // STORY (3 Sections: A, B, C)
  { text: "Section A: The Torn Receipt Mystery. Maya found a torn receipt on the sidewalk: 3 grocery items add up to 18 dollars in total, and two prices, 5 dollars and 7 dollars, are clear, while the third price is smudged out!", style: 'statement' },
  { text: "Use Vex's Balance Trick: subtract the parts you know from the total. 18 dollars minus 5 dollars minus 7 dollars leaves 6 dollars!", style: 'emphasis' },
  { text: "Section B: Rocket Speed, Time, and Distance. At Space Mission Control, engineers use the fact family: Distance equals Speed times Time. A rocket flying at 600 miles per hour needs to cover 2400 miles.", style: 'statement' },
  { text: "Work backwards with division: 2400 divided by 600 equals 4 hours!", style: 'emphasis' },
  { text: "Section C: Market Stall Profit and Costs. At the School Market Bazaar, stall owners track Profit equals Revenue minus Cost. A lemonade stand sells 10 cups at 3 dollars each for 30 dollars revenue, and wants 18 dollars profit.", style: 'statement' },
  { text: "Subtract backwards to find the missing supply cost: 30 dollars minus 18 dollars equals 12 dollars! Now you are ready for the Simulation Lab!", style: 'celebration' },

  // SIMULATE (3 Stations: A, B, C)
  { text: "Welcome to Station A: Shopping Mission! Check the torn receipt, subtract what you know from the total, and select the matching items from the store shelf.", style: 'statement' },
  { text: "Station A complete! Subtracting what you know from the total always reveals the missing price.", style: 'celebration' },
  { text: "Welcome to Station B: Space Mission! Use the Distance, Speed, and Time fact family to set the missing flight value and launch the rocket.", style: 'statement' },
  { text: "Station B complete! Division undoes multiplication to find missing speed or flight time.", style: 'celebration' },
  { text: "Welcome to Station C: Business Mission! Balance price, items sold, and supply cost at the market stall to hit the target profit.", style: 'statement' },
  { text: "Station C complete! You balanced revenue, cost, and profit like a real market stall owner.", style: 'celebration' },

  // PRACTICE
  { text: "Excellent! You found it!", style: 'encouragement' },
  { text: "Brilliant! Keep going!", style: 'encouragement' },
  { text: "That's exactly right! Well done!", style: 'encouragement' },
  { text: "Not quite, but good try! Remember, use what you know to work out what's missing.", style: 'thinking' },
  { text: "Almost! Double-check your addition, subtraction, or division and try again.", style: 'thinking' },
  { text: "The Boss Battle begins! Answer the questions correctly to defeat the boss and claim your Missing Value Master trophy!", style: 'emphasis' },
  { text: "You defeated the boss! The Golden Balance Trophy is yours!", style: 'celebration' },

  // REFLECT
  { text: "Reflect Phase! Answer the three debrief questions and share your thinking with Vex the Fox.", style: 'statement' },
  { text: "Congratulations! You completed the Missing Values adventure and mastered equations, fact families, and ratio tables!", style: 'celebration' },
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 55);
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

(async () => {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });

  // Load existing audioMap so already-generated files (like Wonder/Practice) are preserved
  let existingMap = {};
  if (fs.existsSync(MAP_PATH)) {
    try {
      const content = fs.readFileSync(MAP_PATH, 'utf-8');
      const m = content.match(/export const audioMap = (\{[\s\S]*?\});/);
      if (m) existingMap = eval(`(${m[1]})`);
    } catch {
      existingMap = {};
    }
  }

  const audioMapEntries = [];
  let generated = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const existingRel = existingMap[text];
    if (existingRel && fs.existsSync(path.join(__dirname, '..', 'public', existingRel))) {
      audioMapEntries.push([text, existingRel]);
      continue;
    }

    const filename = `audio_${slugify(text)}_${i}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const assetPath = `assets/audio/${filename}`;

    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 500) {
      audioMapEntries.push([text, assetPath]);
      continue;
    }

    if (!API_KEY) {
      console.warn(`⚠️  Missing VITE_ELEVENLABS_API_KEY — skipping generation for: "${text.slice(0, 48)}..."`);
      continue;
    }

    try {
      process.stdout.write(`🎙  Generating [${i + 1}/${phrases.length}] ${style}: "${text.slice(0, 48)}…" `);
      const buf = await generateAudio(text, style);
      fs.writeFileSync(filePath, buf);
      audioMapEntries.push([text, assetPath]);
      console.log(`✓ ${filename}`);
      generated++;
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`\n❌  Failed: ${err.message}`);
    }
  }

  // Keep any extra existing mappings that are still present on disk
  const seen = new Set(audioMapEntries.map(([t]) => t));
  for (const [t, p] of Object.entries(existingMap)) {
    if (!seen.has(t) && fs.existsSync(path.join(__dirname, '..', 'public', p))) {
      audioMapEntries.push([t, p]);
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
