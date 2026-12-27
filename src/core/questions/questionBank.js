// src/core/questions/questionBank.js
// Procedural question generator — 100 questions, 10 types, 10 worlds
// Topic: Missing Values — solving for an unknown number using inverse
// operations, fact families, and ratio-table reasoning (Grade 6,
// CCSS 6.EE.B.5, 6.EE.B.6, 6.EE.B.7, 6.RP.A.3).
import { WORLDS, BADGES } from '../../config/worlds.config.js';

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function joinList(arr) {
  if (arr.length <= 1) return `${arr[0]}`;
  if (arr.length === 2) return arr.join(' and ');
  return arr.slice(0, -1).join(', ') + `, and ${arr[arr.length - 1]}`;
}

// Format a raw number as a display string — money ("$5") or a suffixed
// unit ("3 hours", "40 miles") — used everywhere so every world's numbers
// read naturally instead of needing type-specific unit logic downstream.
function fmtVal(n, isMoney, suffix = '') {
  if (isMoney) return `$${n}`;
  return suffix ? `${n}${suffix}` : `${n}`;
}

function fmtUnitOpts(nums, correct, isMoney, suffix = '') {
  return {
    options: nums.map((n) => fmtVal(n, isMoney, suffix)),
    correctAnswer: fmtVal(correct, isMoney, suffix),
  };
}
function fmtPlainOpts(nums, correct) {
  return { options: nums.map((n) => `${n}`), correctAnswer: `${correct}` };
}

// Distractor spread scales with both difficulty AND the size of the
// correct answer, so a $4 apple price gets nearby distractors like $3/$5,
// while an 800-mile distance gets distractors spread by dozens of miles
// instead of pointlessly close (and easily-guessed) values.
function numOptsAround(correct, diff) {
  const base = diff === 1 ? 1 : diff === 2 ? 2 : 3;
  const step = Math.max(base, Math.round(Math.abs(correct) * 0.06)) || base;
  const opts = new Set([correct]);
  const offsets = shuffleArray([step, -step, 2 * step, -2 * step, 3 * step, -3 * step]);
  for (const off of offsets) {
    if (opts.size >= 4) break;
    const c = correct + off;
    if (c >= 0) opts.add(c);
  }
  let guard = 0;
  while (opts.size < 4 && guard < 30) {
    const c = correct + randInt(1, 4) * step * (Math.random() < 0.5 ? 1 : -1);
    if (c >= 0) opts.add(c);
    guard++;
  }
  return shuffleArray([...opts]).slice(0, 4);
}

const NAMES = ['Maya', 'Zayn', 'Priya', 'Dev', 'Aisha', 'Sam', 'Ivy', 'Omar', 'Nora', 'Kai'];

// ── Per-world flavour: every world's practice questions are dressed in
// that world's own data, so Grocery Aisle is always about prices, Road
// Trip is always about speed/distance/time, and so on. ────────────────────
const WORLD_CONTEXTS = [
  { // 0 Grocery Aisle 🛒
    emoji: '🛒',
    rateLabel: 'Price per Apple', rateIsMoney: true, rateSuffix: '', rateBase: [2, 3, 4, 5, 6],
    qtyLabel: 'Apples Bought', qtyUnitName: 'apple', qtyUnitNamePlural: 'apples', qtySuffix: '', qtyBase: [2, 3, 4, 5, 6, 7],
    totalLabel: 'Total Cost', totalIsMoney: true, totalSuffix: '',
    addLabel: 'item', addLabelPlural: 'items', addTotalLabel: 'Total Bill', addIsMoney: true, addSuffix: '', addBase: [3, 4, 5, 6, 7, 8, 9],
    ratio: { xLabel: 'Apples', yLabel: 'Cost', xIsMoney: false, yIsMoney: true, yQuantifier: 'much', baseX: 3, baseY: 6 },
    compareA: "Maya's Cart", compareB: "Zayn's Cart",
    wordGoalNoun: 'a new board game',
  },
  { // 1 Sports Arena 🏀
    emoji: '🏀',
    rateLabel: 'Price per Ticket', rateIsMoney: true, rateSuffix: '', rateBase: [8, 10, 12, 15],
    qtyLabel: 'Tickets Bought', qtyUnitName: 'ticket', qtyUnitNamePlural: 'tickets', qtySuffix: '', qtyBase: [2, 3, 4, 5],
    totalLabel: 'Total Ticket Cost', totalIsMoney: true, totalSuffix: '',
    addLabel: 'expense', addLabelPlural: 'expenses', addTotalLabel: 'Total Game-Day Spending', addIsMoney: true, addSuffix: '', addBase: [10, 15, 18, 20, 22, 25],
    ratio: { xLabel: 'Tickets', yLabel: 'Cost', xIsMoney: false, yIsMoney: true, yQuantifier: 'much', baseX: 2, baseY: 20 },
    compareA: 'the Home Team Fans', compareB: 'the Away Team Fans',
    wordGoalNoun: 'a team jersey',
  },
  { // 2 Bake Shop 🧁
    emoji: '🧁',
    rateLabel: 'Cups of Flour per Batch', rateIsMoney: false, rateSuffix: ' cups', rateBase: [1, 2, 3],
    qtyLabel: 'Batches Made', qtyUnitName: 'batch', qtyUnitNamePlural: 'batches', qtySuffix: ' batches', qtyBase: [2, 3, 4, 5],
    totalLabel: 'Total Cups of Flour', totalIsMoney: false, totalSuffix: ' cups',
    addLabel: 'ingredient', addLabelPlural: 'ingredients', addTotalLabel: 'Total Ingredient Cost', addIsMoney: true, addSuffix: '', addBase: [4, 5, 6, 7, 8],
    ratio: { xLabel: 'Cupcakes', yLabel: 'Cups of Flour', xIsMoney: false, yIsMoney: false, yQuantifier: 'many', baseX: 4, baseY: 2 },
    compareA: 'the Chocolate Batch', compareB: 'the Vanilla Batch',
    wordGoalNoun: 'a new mixing bowl',
  },
  { // 3 Road Trip 🚗
    emoji: '🚗',
    rateLabel: 'Speed', rateIsMoney: false, rateSuffix: ' mph', rateBase: [40, 50, 55, 60, 65],
    qtyLabel: 'Driving Time', qtyUnitName: 'hour', qtyUnitNamePlural: 'hours', qtySuffix: ' hours', qtyBase: [2, 3, 4, 5],
    totalLabel: 'Total Distance', totalIsMoney: false, totalSuffix: ' miles',
    addLabel: 'leg', addLabelPlural: 'legs', addTotalLabel: 'Total Trip Distance', addIsMoney: false, addSuffix: ' miles', addBase: [40, 60, 80, 100, 120],
    ratio: { xLabel: 'Hours', yLabel: 'Miles', xIsMoney: false, yIsMoney: false, yQuantifier: 'many', baseX: 2, baseY: 120 },
    compareA: 'the Highway Route', compareB: 'the Scenic Route',
    wordGoalNoun: 'the next rest stop',
  },
  { // 4 Theme Park 🎢
    emoji: '🎢',
    rateLabel: 'Price per Ride Ticket', rateIsMoney: true, rateSuffix: '', rateBase: [3, 4, 5, 6],
    qtyLabel: 'Ride Tickets Bought', qtyUnitName: 'ride ticket', qtyUnitNamePlural: 'ride tickets', qtySuffix: '', qtyBase: [4, 5, 6, 8, 10],
    totalLabel: 'Total Ticket Cost', totalIsMoney: true, totalSuffix: '',
    addLabel: 'expense', addLabelPlural: 'expenses', addTotalLabel: 'Total Spent at the Park', addIsMoney: true, addSuffix: '', addBase: [10, 15, 18, 20, 22],
    ratio: { xLabel: 'Ride Tickets', yLabel: 'Cost', xIsMoney: false, yIsMoney: true, yQuantifier: 'much', baseX: 5, baseY: 20 },
    compareA: 'the Morning Group', compareB: 'the Afternoon Group',
    wordGoalNoun: 'a season pass',
  },
  { // 5 Movie Night 🎬
    emoji: '🎬',
    rateLabel: 'Price per Movie Ticket', rateIsMoney: true, rateSuffix: '', rateBase: [8, 9, 10, 12],
    qtyLabel: 'Tickets Bought', qtyUnitName: 'ticket', qtyUnitNamePlural: 'tickets', qtySuffix: '', qtyBase: [2, 3, 4, 5],
    totalLabel: 'Total Ticket Cost', totalIsMoney: true, totalSuffix: '',
    addLabel: 'item', addLabelPlural: 'items', addTotalLabel: 'Total Spent at the Movies', addIsMoney: true, addSuffix: '', addBase: [8, 10, 12, 14, 16],
    ratio: { xLabel: 'Tickets', yLabel: 'Cost', xIsMoney: false, yIsMoney: true, yQuantifier: 'much', baseX: 2, baseY: 18 },
    compareA: 'the Friday Showing', compareB: 'the Saturday Showing',
    wordGoalNoun: 'a movie marathon pass',
  },
  { // 6 Pet Store 🐾
    emoji: '🐾',
    rateLabel: 'Cups of Food per Pet', rateIsMoney: false, rateSuffix: ' cups', rateBase: [1, 2, 3],
    qtyLabel: 'Number of Pets', qtyUnitName: 'pet', qtyUnitNamePlural: 'pets', qtySuffix: '', qtyBase: [2, 3, 4, 5, 6],
    totalLabel: 'Total Cups of Food', totalIsMoney: false, totalSuffix: ' cups',
    addLabel: 'item', addLabelPlural: 'items', addTotalLabel: 'Total Adoption Bundle Cost', addIsMoney: true, addSuffix: '', addBase: [6, 8, 10, 12, 15],
    ratio: { xLabel: 'Pets', yLabel: 'Cups of Food', xIsMoney: false, yIsMoney: false, yQuantifier: 'many', baseX: 3, baseY: 6 },
    compareA: 'the Puppy Pack', compareB: 'the Kitten Litter',
    wordGoalNoun: 'a puppy adoption kit',
  },
  { // 7 Music Fest 🎸
    emoji: '🎸',
    rateLabel: 'Price per Merch Item', rateIsMoney: true, rateSuffix: '', rateBase: [12, 15, 18, 20],
    qtyLabel: 'Merch Items Bought', qtyUnitName: 'merch item', qtyUnitNamePlural: 'merch items', qtySuffix: '', qtyBase: [2, 3, 4],
    totalLabel: 'Total Merch Cost', totalIsMoney: true, totalSuffix: '',
    addLabel: 'expense', addLabelPlural: 'expenses', addTotalLabel: 'Total Spent at the Festival', addIsMoney: true, addSuffix: '', addBase: [15, 20, 25, 30, 35],
    ratio: { xLabel: 'Merch Items', yLabel: 'Cost', xIsMoney: false, yIsMoney: true, yQuantifier: 'much', baseX: 2, baseY: 30 },
    compareA: 'the Main Stage Crew', compareB: 'the Side Stage Crew',
    wordGoalNoun: 'a festival wristband',
  },
  { // 8 Business Bazaar 💰
    emoji: '💰',
    rateLabel: 'Price per Item Sold', rateIsMoney: true, rateSuffix: '', rateBase: [4, 5, 6, 8],
    qtyLabel: 'Items Sold', qtyUnitName: 'item sold', qtyUnitNamePlural: 'items sold', qtySuffix: '', qtyBase: [5, 6, 8, 10, 12],
    totalLabel: 'Total Revenue', totalIsMoney: true, totalSuffix: '',
    addLabel: 'cost', addLabelPlural: 'costs', addTotalLabel: 'Total Cost to Run the Stall', addIsMoney: true, addSuffix: '', addBase: [10, 12, 15, 18, 20],
    ratio: { xLabel: 'Items Sold', yLabel: 'Revenue', xIsMoney: false, yIsMoney: true, yQuantifier: 'much', baseX: 4, baseY: 20 },
    compareA: 'Stall A', compareB: 'Stall B',
    wordGoalNoun: 'a bigger stall banner',
  },
  { // 9 Space Center 🚀
    emoji: '🚀',
    rateLabel: 'Speed', rateIsMoney: false, rateSuffix: ' mph', rateBase: [500, 600, 700, 800],
    qtyLabel: 'Flight Time', qtyUnitName: 'hour', qtyUnitNamePlural: 'hours', qtySuffix: ' hours', qtyBase: [2, 3, 4, 5],
    totalLabel: 'Total Distance', totalIsMoney: false, totalSuffix: ' miles',
    addLabel: 'stage', addLabelPlural: 'stages', addTotalLabel: 'Total Fuel Needed', addIsMoney: false, addSuffix: ' gallons', addBase: [200, 300, 400, 500],
    ratio: { xLabel: 'Hours', yLabel: 'Miles', xIsMoney: false, yIsMoney: false, yQuantifier: 'many', baseX: 2, baseY: 1400 },
    compareA: 'Rocket Alpha', compareB: 'Rocket Beta',
    wordGoalNoun: 'the space station',
  },
];

// ═══════════════════════════════════════════════════════════════════
// Q1: Solve the One-Step Equation (n + a = b / n − a = b / a·n = b / n ÷ a = b)
// ═══════════════════════════════════════════════════════════════════
function genQ1(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const op = pick(['add', 'sub', 'mul', 'div']);
  const cap1 = diff === 1 ? 9 : diff === 2 ? 16 : 24;
  const cap2 = diff === 1 ? 12 : diff === 2 ? 25 : 40;

  let n, a, b, eqStr, topLabel, legs, missing, hint1, hint2, explanation;

  if (op === 'add') {
    a = randInt(2, cap1); n = randInt(2, cap2); b = a + n;
    eqStr = `n + ${a} = ${b}`;
    topLabel = 'Sum (Total)';
    legs = [
      { slot: 'a', label: 'Known Addend', value: `${a}` },
      { slot: 'n', label: 'n (unknown)', value: `${n}` },
    ];
    missing = 'n';
    hint1 = 'To undo adding, subtract from both sides.';
    hint2 = `n = ${b} − ${a}`;
    explanation = `n + ${a} = ${b}, so n = ${b} − ${a} = ${n}.`;
  } else if (op === 'sub') {
    a = randInt(2, cap1); n = randInt(a + 1, a + cap2); b = n - a;
    eqStr = `n − ${a} = ${b}`;
    topLabel = 'n (unknown)';
    legs = [
      { slot: 'a', label: 'Amount Subtracted', value: `${a}` },
      { slot: 'b', label: 'Result', value: `${b}` },
    ];
    missing = 'top';
    hint1 = 'To undo subtracting, add to both sides.';
    hint2 = `n = ${b} + ${a}`;
    explanation = `n − ${a} = ${b}, so n = ${b} + ${a} = ${n}.`;
  } else if (op === 'mul') {
    a = randInt(2, diff === 1 ? 6 : diff === 2 ? 9 : 12);
    n = randInt(2, diff === 1 ? 6 : diff === 2 ? 9 : 12);
    b = a * n;
    eqStr = `${a} × n = ${b}`;
    topLabel = 'Product (Total)';
    legs = [
      { slot: 'a', label: 'Known Factor', value: `${a}` },
      { slot: 'n', label: 'n (unknown)', value: `${n}` },
    ];
    missing = 'n';
    hint1 = 'To undo multiplying, divide both sides.';
    hint2 = `n = ${b} ÷ ${a}`;
    explanation = `${a} × n = ${b}, so n = ${b} ÷ ${a} = ${n}.`;
  } else {
    a = randInt(2, diff === 1 ? 6 : diff === 2 ? 9 : 12);
    b = randInt(2, diff === 1 ? 6 : diff === 2 ? 9 : 12);
    n = a * b;
    eqStr = `n ÷ ${a} = ${b}`;
    topLabel = 'n (unknown)';
    legs = [
      { slot: 'a', label: 'Divisor', value: `${a}` },
      { slot: 'b', label: 'Quotient', value: `${b}` },
    ];
    missing = 'top';
    hint1 = 'To undo dividing, multiply both sides.';
    hint2 = `n = ${a} × ${b}`;
    explanation = `n ÷ ${a} = ${b}, so n = ${a} × ${b} = ${n}.`;
  }

  const bond = {
    topLabel, topValue: missing === 'top' ? '' : `${b}`, topUnit: '',
    legs, missing,
  };

  return {
    id, type: 'solve_one_step_equation', world: worldId, difficulty: diff,
    n, a, b, op,
    questionText: `${ctx.emoji} ${world.name} Challenge: Solve for n → ${eqStr}`,
    visual: 'value_bond', bond,
    hint1, hint2, explanation,
    ...fmtPlainOpts(numOptsAround(n, diff), n),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q2: Find the Missing Part (Total = Part 1 + Part 2 + Part 3)
// ═══════════════════════════════════════════════════════════════════
function genQ2(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const vals = [pick(ctx.addBase), pick(ctx.addBase), pick(ctx.addBase)];
  const total = vals.reduce((a, b) => a + b, 0);
  const missingIdx = randInt(0, 2);
  const correct = vals[missingIdx];
  const known = vals.filter((_, i) => i !== missingIdx);

  const legs = vals.map((v, i) => ({
    slot: `v${i}`, label: `${cap(ctx.addLabel)} ${i + 1}`,
    value: fmtVal(v, ctx.addIsMoney, ctx.addSuffix),
  }));
  const bond = {
    topLabel: ctx.addTotalLabel, topValue: fmtVal(total, ctx.addIsMoney, ctx.addSuffix), topUnit: '',
    legs, missing: `v${missingIdx}`,
  };

  return {
    id, type: 'missing_addend_subtrahend', world: worldId, difficulty: diff,
    vals, total, missingIdx,
    questionText: `Over 3 ${ctx.addLabelPlural} at the ${world.name} ${ctx.emoji}, the ${ctx.addTotalLabel.toLowerCase()} was ${fmtVal(total, ctx.addIsMoney, ctx.addSuffix)}. Two of the ${ctx.addLabelPlural} were ${joinList(known.map((v) => fmtVal(v, ctx.addIsMoney, ctx.addSuffix)))}. What was the missing ${ctx.addLabel}?`,
    visual: 'value_bond', bond,
    hint1: `${ctx.addTotalLabel} = sum of all 3 ${ctx.addLabelPlural}.`,
    hint2: `${fmtVal(total, ctx.addIsMoney, ctx.addSuffix)} − ${fmtVal(known[0], ctx.addIsMoney, ctx.addSuffix)} − ${fmtVal(known[1], ctx.addIsMoney, ctx.addSuffix)} = ?`,
    explanation: `${fmtVal(total, ctx.addIsMoney, ctx.addSuffix)} − ${fmtVal(known[0], ctx.addIsMoney, ctx.addSuffix)} − ${fmtVal(known[1], ctx.addIsMoney, ctx.addSuffix)} = ${fmtVal(correct, ctx.addIsMoney, ctx.addSuffix)}.`,
    ...fmtUnitOpts(numOptsAround(correct, diff), correct, ctx.addIsMoney, ctx.addSuffix),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q3: Rate × Quantity = Total fact family — find any of the three
// ═══════════════════════════════════════════════════════════════════
function genQ3(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const rate = pick(ctx.rateBase);
  const qty = pick(ctx.qtyBase);
  const total = rate * qty;
  const missingSlot = pick(['top', 'rate', 'qty']);
  const correct = missingSlot === 'top' ? total : missingSlot === 'rate' ? rate : qty;

  const rateStr = fmtVal(rate, ctx.rateIsMoney, ctx.rateSuffix);
  const qtyStr = fmtVal(qty, false, ctx.qtySuffix);
  const totalStr = fmtVal(total, ctx.totalIsMoney, ctx.totalSuffix);

  let questionText, hint1, hint2, explanation;
  if (missingSlot === 'top') {
    questionText = `At the ${world.name} ${ctx.emoji}, the ${ctx.rateLabel} is ${rateStr} and the ${ctx.qtyLabel} is ${qtyStr}. What is the ${ctx.totalLabel}?`;
    hint1 = `${ctx.totalLabel} = ${ctx.rateLabel} × ${ctx.qtyLabel}.`;
    hint2 = `${rate} × ${qty} = ?`;
    explanation = `${ctx.totalLabel} = ${ctx.rateLabel} × ${ctx.qtyLabel} = ${rate} × ${qty} = ${totalStr}.`;
  } else if (missingSlot === 'rate') {
    questionText = `At the ${world.name} ${ctx.emoji}, the ${ctx.totalLabel} is ${totalStr} and the ${ctx.qtyLabel} is ${qtyStr}. What is the ${ctx.rateLabel}?`;
    hint1 = `${ctx.rateLabel} = ${ctx.totalLabel} ÷ ${ctx.qtyLabel}.`;
    hint2 = `${total} ÷ ${qty} = ?`;
    explanation = `${ctx.rateLabel} = ${ctx.totalLabel} ÷ ${ctx.qtyLabel} = ${total} ÷ ${qty} = ${rateStr}.`;
  } else {
    questionText = `At the ${world.name} ${ctx.emoji}, the ${ctx.totalLabel} is ${totalStr} and the ${ctx.rateLabel} is ${rateStr}. What is the ${ctx.qtyLabel}?`;
    hint1 = `${ctx.qtyLabel} = ${ctx.totalLabel} ÷ ${ctx.rateLabel}.`;
    hint2 = `${total} ÷ ${rate} = ?`;
    explanation = `${ctx.qtyLabel} = ${ctx.totalLabel} ÷ ${ctx.rateLabel} = ${total} ÷ ${rate} = ${qtyStr}.`;
  }

  const bond = {
    topLabel: ctx.totalLabel, topValue: totalStr, topUnit: '',
    legs: [
      { slot: 'rate', label: ctx.rateLabel, value: rateStr },
      { slot: 'qty', label: ctx.qtyLabel, value: qtyStr },
    ],
    missing: missingSlot,
  };

  const isMoney = missingSlot === 'top' ? ctx.totalIsMoney : missingSlot === 'rate' ? ctx.rateIsMoney : false;
  const suffix = missingSlot === 'top' ? ctx.totalSuffix : missingSlot === 'rate' ? ctx.rateSuffix : ctx.qtySuffix;

  return {
    id, type: 'rate_quantity_total', world: worldId, difficulty: diff,
    rate, qty, total, missingSlot,
    questionText, visual: 'value_bond', bond,
    hint1, hint2, explanation,
    ...fmtUnitOpts(numOptsAround(correct, diff), correct, isMoney, suffix),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q4: Missing Value in a Ratio Table (scale a known ratio up)
// ═══════════════════════════════════════════════════════════════════
function genQ4(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const r = ctx.ratio;
  const k = diff === 1 ? pick([2, 3]) : diff === 2 ? pick([2, 3, 4]) : pick([3, 4, 5, 6]);
  const x2 = r.baseX * k;
  const y2 = r.baseY * k;
  const missingSide = pick(['left', 'right']);
  const correct = missingSide === 'left' ? x2 : y2;

  // Every value is made fully self-descriptive ("$6", "2 cups of flour",
  // "120 miles") so sentences never need to re-append a label after a
  // number that already carries its own unit — avoids duplicated units
  // like "2 cups cups of flour".
  const xPhrase = (v) => (r.xIsMoney ? `$${v}` : `${v} ${r.xLabel.toLowerCase()}`);
  const yPhrase = (v) => (r.yIsMoney ? `$${v}` : `${v} ${r.yLabel.toLowerCase()}`);
  const x1Str = xPhrase(r.baseX);
  const y1Str = yPhrase(r.baseY);
  const x2Str = xPhrase(x2);
  const y2Str = yPhrase(y2);

  let questionText, hint1, hint2, explanation;
  if (missingSide === 'right') {
    if (r.yIsMoney) {
      questionText = `At the ${world.name} ${ctx.emoji}, ${x1Str} cost ${y1Str}. Using the same rate, what is the ${r.yLabel.toLowerCase()} for ${x2Str}?`;
    } else {
      questionText = `At the ${world.name} ${ctx.emoji}, ${x1Str} pair with ${y1Str}. Using the same rate, how many ${r.yLabel.toLowerCase()} pair with ${x2Str}?`;
    }
    hint1 = `Find the scale factor between the two rows of ${r.xLabel.toLowerCase()} first.`;
    hint2 = `${r.baseX} × ${k} = ${x2}, so multiply ${r.yLabel.toLowerCase()} by ${k} too: ${r.baseY} × ${k} = ?`;
    explanation = `The scale factor is ${k} (since ${r.baseX} × ${k} = ${x2}). So ${r.yLabel.toLowerCase()} scales the same way: ${r.baseY} × ${k} = ${y2Str}.`;
  } else {
    if (r.yIsMoney) {
      questionText = `At the ${world.name} ${ctx.emoji}, ${x1Str} cost ${y1Str}. Using the same rate, how many ${r.xLabel.toLowerCase()} go with ${y2Str}?`;
    } else {
      questionText = `At the ${world.name} ${ctx.emoji}, ${x1Str} pair with ${y1Str}. Using the same rate, how many ${r.xLabel.toLowerCase()} go with ${y2Str}?`;
    }
    hint1 = `Find the scale factor between the two rows of ${r.yLabel.toLowerCase()} first.`;
    hint2 = `${r.baseY} × ${k} = ${y2}, so multiply ${r.xLabel.toLowerCase()} by ${k} too: ${r.baseX} × ${k} = ?`;
    explanation = `The scale factor is ${k} (since ${r.baseY} × ${k} = ${y2}). So ${r.xLabel.toLowerCase()} scales the same way: ${r.baseX} × ${k} = ${x2Str}.`;
  }

  const rows = [
    { left: r.baseX, right: r.baseY, missing: 'none' },
    { left: x2, right: y2, missing: missingSide },
  ];

  const optSuffix = missingSide === 'left'
    ? (r.xIsMoney ? '' : ` ${r.xLabel.toLowerCase()}`)
    : (r.yIsMoney ? '' : ` ${r.yLabel.toLowerCase()}`);
  const optIsMoney = missingSide === 'left' ? r.xIsMoney : r.yIsMoney;

  return {
    id, type: 'missing_value_ratio_table', world: worldId, difficulty: diff,
    baseX: r.baseX, baseY: r.baseY, x2, y2, k, missingSide,
    questionText, visual: 'ratio_table',
    ratioTable: { leftLabel: r.xLabel, rightLabel: r.yLabel, rows },
    hint1, hint2, explanation,
    ...fmtUnitOpts(numOptsAround(correct, diff), correct, optIsMoney, optSuffix),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q5: Missing Value After a Change (one more part joins the total)
// ═══════════════════════════════════════════════════════════════════
function genQ5(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const name = pick(NAMES);
  const oldA = pick(ctx.addBase), oldB = pick(ctx.addBase);
  const oldTotal = oldA + oldB;
  const newPart = pick(ctx.addBase);
  const newTotal = oldTotal + newPart;
  const askNewTotal = Math.random() < 0.5;

  const oldTotalStr = fmtVal(oldTotal, ctx.addIsMoney, ctx.addSuffix);
  const newPartStr = fmtVal(newPart, ctx.addIsMoney, ctx.addSuffix);
  const newTotalStr = fmtVal(newTotal, ctx.addIsMoney, ctx.addSuffix);

  let questionText, hint1, hint2, explanation, missing, correct;
  if (askNewTotal) {
    correct = newTotal; missing = 'top';
    questionText = `${name} already has a ${ctx.addTotalLabel.toLowerCase()} of ${oldTotalStr} at the ${world.name} ${ctx.emoji}. Then one more ${ctx.addLabel} worth ${newPartStr} is added. What is the new ${ctx.addTotalLabel.toLowerCase()}?`;
    hint1 = `New Total = Old Total + New Part.`;
    hint2 = `${oldTotal} + ${newPart} = ?`;
    explanation = `New Total = ${oldTotalStr} + ${newPartStr} = ${newTotalStr}.`;
  } else {
    correct = newPart; missing = 'new';
    questionText = `${name}'s ${ctx.addTotalLabel.toLowerCase()} at the ${world.name} ${ctx.emoji} started at ${oldTotalStr}. After one more ${ctx.addLabel} was added, the new total became ${newTotalStr}. How much was the new ${ctx.addLabel}?`;
    hint1 = `New Part = New Total − Old Total.`;
    hint2 = `${newTotal} − ${oldTotal} = ?`;
    explanation = `New Part = ${newTotalStr} − ${oldTotalStr} = ${newPartStr}.`;
  }

  const bond = {
    topLabel: 'New Total',
    topValue: missing === 'top' ? '' : newTotalStr,
    topUnit: '',
    legs: [
      { slot: 'old', label: 'Old Total', value: oldTotalStr },
      { slot: 'new', label: 'New Part', value: missing === 'new' ? '' : newPartStr },
    ],
    missing: missing === 'top' ? 'top' : 'new',
  };

  return {
    id, type: 'missing_value_after_change', world: worldId, difficulty: diff,
    oldTotal, newPart, newTotal, missing,
    questionText, visual: 'value_bond', bond,
    hint1, hint2, explanation,
    ...fmtUnitOpts(numOptsAround(correct, diff), correct, ctx.addIsMoney, ctx.addSuffix),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q6: Compare Missing Values across two scenarios
// ═══════════════════════════════════════════════════════════════════
function genQ6(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const knownA = [pick(ctx.addBase), pick(ctx.addBase)];
  const knownB = [pick(ctx.addBase), pick(ctx.addBase)];
  let missingA = pick(ctx.addBase);
  let missingB = pick(ctx.addBase);
  let guard = 0;
  while (missingA === missingB && guard < 15) { missingB = pick(ctx.addBase); guard++; }
  const totalA = knownA[0] + knownA[1] + missingA;
  const totalB = knownB[0] + knownB[1] + missingB;
  const winner = missingA > missingB ? ctx.compareA : ctx.compareB;
  const askDiff = Math.random() < 0.4;

  const fmt = (v) => fmtVal(v, ctx.addIsMoney, ctx.addSuffix);
  const compareMeans = {
    labelA: ctx.compareA, valuesA: knownA.map(fmt), totalA: fmt(totalA),
    labelB: ctx.compareB, valuesB: knownB.map(fmt), totalB: fmt(totalB),
    unit: '',
  };

  if (askDiff) {
    const diffVal = Math.abs(missingA - missingB);
    return {
      id, type: 'compare_missing_values', world: worldId, difficulty: diff,
      knownA, knownB, missingA, missingB,
      questionText: `At the ${world.name} ${ctx.emoji}: ${ctx.compareA}'s ${ctx.addTotalLabel.toLowerCase()} is ${fmt(totalA)}, made up of ${joinList(knownA.map(fmt))} plus one missing ${ctx.addLabel}. ${ctx.compareB}'s ${ctx.addTotalLabel.toLowerCase()} is ${fmt(totalB)}, made up of ${joinList(knownB.map(fmt))} plus one missing ${ctx.addLabel}. By how much does the bigger missing ${ctx.addLabel} beat the smaller one?`,
      visual: 'compare_means', compareMeans,
      hint1: `Work out each missing ${ctx.addLabel} first: Total − known parts.`,
      hint2: `${ctx.compareA}'s missing ${ctx.addLabel}: ${fmt(totalA)} − ${fmt(knownA[0])} − ${fmt(knownA[1])} = ${fmt(missingA)}. ${ctx.compareB}'s: ${fmt(totalB)} − ${fmt(knownB[0])} − ${fmt(knownB[1])} = ${fmt(missingB)}.`,
      explanation: `${ctx.compareA}'s missing ${ctx.addLabel} is ${fmt(missingA)}, ${ctx.compareB}'s is ${fmt(missingB)}. The difference is ${fmt(diffVal)}.`,
      ...fmtUnitOpts(numOptsAround(diffVal, diff), diffVal, ctx.addIsMoney, ctx.addSuffix),
    };
  }

  return {
    id, type: 'compare_missing_values', world: worldId, difficulty: diff,
    knownA, knownB, missingA, missingB,
    questionText: `At the ${world.name} ${ctx.emoji}: ${ctx.compareA}'s ${ctx.addTotalLabel.toLowerCase()} is ${fmt(totalA)}, made up of ${joinList(knownA.map(fmt))} plus one missing ${ctx.addLabel}. ${ctx.compareB}'s ${ctx.addTotalLabel.toLowerCase()} is ${fmt(totalB)}, made up of ${joinList(knownB.map(fmt))} plus one missing ${ctx.addLabel}. Which missing ${ctx.addLabel} is bigger?`,
    visual: 'compare_means', compareMeans,
    hint1: `Work out each missing ${ctx.addLabel} first: Total − known parts.`,
    hint2: `${ctx.compareA}'s missing ${ctx.addLabel}: ${fmt(totalA)} − ${fmt(knownA[0])} − ${fmt(knownA[1])} = ${fmt(missingA)}. ${ctx.compareB}'s: ${fmt(totalB)} − ${fmt(knownB[0])} − ${fmt(knownB[1])} = ${fmt(missingB)}.`,
    explanation: `${ctx.compareA}'s missing ${ctx.addLabel} is ${fmt(missingA)} and ${ctx.compareB}'s is ${fmt(missingB)}, so ${winner} has the bigger missing ${ctx.addLabel}.`,
    options: [ctx.compareA, ctx.compareB],
    correctAnswer: winner,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q7: Effect on the Missing Value (balance/inverse-relationship concept)
// ═══════════════════════════════════════════════════════════════════
function genQ7(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const total = pick(ctx.addBase) + pick(ctx.addBase);
  const roll = Math.random();
  let questionText, effect;

  if (roll < 0.25) {
    effect = 'Decrease';
    questionText = `At the ${world.name} ${ctx.emoji}, ${cap(ctx.addLabel)} 1 plus the missing ${ctx.addLabel} 2 always add up to a fixed ${ctx.addTotalLabel.toLowerCase()} of ${fmtVal(total, ctx.addIsMoney, ctx.addSuffix)}. If ${ctx.addLabel} 1 increases, what happens to the missing ${ctx.addLabel} 2?`;
  } else if (roll < 0.5) {
    effect = 'Increase';
    questionText = `At the ${world.name} ${ctx.emoji}, ${cap(ctx.addLabel)} 1 plus the missing ${ctx.addLabel} 2 always add up to a fixed ${ctx.addTotalLabel.toLowerCase()} of ${fmtVal(total, ctx.addIsMoney, ctx.addSuffix)}. If ${ctx.addLabel} 1 decreases, what happens to the missing ${ctx.addLabel} 2?`;
  } else if (roll < 0.75) {
    effect = 'Increase';
    questionText = `At the ${world.name} ${ctx.emoji}, ${cap(ctx.addLabel)} 1 stays exactly the same, but the ${ctx.addTotalLabel.toLowerCase()} increases. What happens to the missing ${ctx.addLabel} 2?`;
  } else {
    effect = 'Decrease';
    questionText = `At the ${world.name} ${ctx.emoji}, ${cap(ctx.addLabel)} 1 stays exactly the same, but the ${ctx.addTotalLabel.toLowerCase()} decreases. What happens to the missing ${ctx.addLabel} 2?`;
  }

  return {
    id, type: 'effect_on_missing_value', world: worldId, difficulty: diff,
    total, effect,
    questionText, visual: 'sentence',
    hint1: `Think about keeping both sides of Total = Part 1 + Part 2 balanced.`,
    hint2: `If one side of the balance changes, the missing part must ${effect === 'Increase' ? 'grow' : 'shrink'} to keep the total sentence true.`,
    explanation: `To keep Total = ${ctx.addLabel} 1 + ${ctx.addLabel} 2 balanced, the missing ${ctx.addLabel} 2 will ${effect.toLowerCase()}.`,
    options: ['Increase', 'Decrease', 'Stay the Same'],
    correctAnswer: effect,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q8: True / False — missing value & equation concept statements
// ═══════════════════════════════════════════════════════════════════
const CONCEPT_STATEMENTS = [
  { text: 'To find a missing addend, you subtract the known parts from the total.', answer: 'True',
    explanation: 'Total = Part + Part, so a missing part = Total − the known part(s).' },
  { text: 'To find a missing factor, you divide the total by the known factor.', answer: 'True',
    explanation: 'Total = Factor × Factor, so a missing factor = Total ÷ the known factor.' },
  { text: 'An equation stays balanced only if you do the same operation to both sides.', answer: 'True',
    explanation: 'Whatever you add, subtract, multiply, or divide on one side, you must do to the other side too.' },
  { text: 'If you know the total and one part, you find the missing part by adding them together.', answer: 'False',
    explanation: 'You subtract the known part from the total to find what is missing — adding would go the wrong direction.' },
  { text: 'The missing value in a ratio table can be found using a common scale factor.', answer: 'True',
    explanation: 'Multiplying (or dividing) both quantities in a ratio by the same scale factor keeps the ratio equivalent.' },
  { text: 'In the equation 4 × n = 20, n equals 20 − 4.', answer: 'False',
    explanation: 'Multiplication is undone by division: n = 20 ÷ 4 = 5, not 20 − 4.' },
  { text: 'In the equation n − 6 = 9, n equals 9 + 6.', answer: 'True',
    explanation: 'Subtraction is undone by addition: n = 9 + 6 = 15.' },
  { text: 'A missing value can only ever be found if every other number in the problem is already known.', answer: 'False',
    explanation: 'You just need enough known information — like a total and a scale factor — to work backwards to the unknown.' },
];

function genQ8(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const useNumeric = Math.random() < 0.5;

  if (useNumeric) {
    const vals = [pick(ctx.addBase), pick(ctx.addBase), pick(ctx.addBase)];
    const total = vals.reduce((a, b) => a + b, 0);
    const missingIdx = randInt(0, 2);
    const correctMissing = vals[missingIdx];
    const known = vals.filter((_, i) => i !== missingIdx);
    const isTrue = Math.random() < 0.5;
    const validOffsets = [2, -2, 3, -3, 4].filter((o) => correctMissing + o >= 1);
    const claimed = isTrue ? correctMissing : correctMissing + pick(validOffsets);
    const fmt = (v) => fmtVal(v, ctx.addIsMoney, ctx.addSuffix);
    return {
      id, type: 'true_false_missing_value', world: worldId, difficulty: diff,
      missingSlot: 'none',
      questionText: `At the ${world.name} ${ctx.emoji}, the ${ctx.addTotalLabel.toLowerCase()} is ${fmt(total)}, made of 3 ${ctx.addLabelPlural}: two are ${joinList(known.map(fmt))}, plus a missing ${ctx.addLabel}. Someone says the missing ${ctx.addLabel} is ${fmt(claimed)}. True or False?`,
      visual: 'sentence',
      hint1: `Subtract the two known parts from the total.`,
      hint2: `${fmt(total)} − ${fmt(known[0])} − ${fmt(known[1])} = ?`,
      explanation: `${fmt(total)} − ${fmt(known[0])} − ${fmt(known[1])} = ${fmt(correctMissing)}, so the statement is ${isTrue ? 'True ✓' : 'False ✗'}.`,
      options: ['True', 'False'],
      correctAnswer: isTrue ? 'True' : 'False',
    };
  }

  const s = pick(CONCEPT_STATEMENTS);
  return {
    id, type: 'true_false_missing_value', world: worldId, difficulty: diff,
    missingSlot: 'none',
    questionText: `In ${world.name} ${ctx.emoji}, Vex the fox says: "${s.text}" True or False?`,
    visual: 'sentence',
    hint1: `Think carefully about which operation undoes which.`,
    hint2: `Try testing the statement with a quick example.`,
    explanation: s.explanation,
    options: ['True', 'False'],
    correctAnswer: s.answer,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q9: Word Problem — a real-life "how many more" missing-value goal
// ═══════════════════════════════════════════════════════════════════
function genQ9(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const name = pick(NAMES);
  const rate = pick(ctx.rateBase);
  const neededQty = diff === 1 ? randInt(2, 4) : diff === 2 ? randInt(3, 6) : randInt(4, 8);
  const requiredFromRate = rate * neededQty;
  const startingAmount = pick(ctx.addBase);
  const totalGoal = startingAmount + requiredFromRate;

  const rateStr = fmtVal(rate, ctx.rateIsMoney, ctx.rateSuffix);
  const rateGainStr = fmtVal(rate, ctx.totalIsMoney, ctx.totalSuffix);
  const startStr = fmtVal(startingAmount, ctx.totalIsMoney, ctx.totalSuffix);
  const goalStr = fmtVal(totalGoal, ctx.totalIsMoney, ctx.totalSuffix);

  return {
    id, type: 'word_problem_missing_value', world: worldId, difficulty: diff,
    rate, neededQty, startingAmount, totalGoal,
    missingSlot: 'neededQty',
    questionText: `${ctx.emoji} ${name} wants to reach ${ctx.wordGoalNoun} in ${world.name} — a ${ctx.totalLabel.toLowerCase()} of ${goalStr}. So far, ${name} has ${startStr}, and gains ${rateGainStr} for every extra ${ctx.qtyUnitName}. How many more ${ctx.qtyUnitNamePlural} does ${name} need?`,
    visual: 'sentence',
    hint1: `First find how much more is needed in total, then divide by the rate (${rateStr}).`,
    hint2: `${goalStr} − ${startStr} = ${fmtVal(requiredFromRate, ctx.totalIsMoney, ctx.totalSuffix)}. ${fmtVal(requiredFromRate, ctx.totalIsMoney, ctx.totalSuffix)} ÷ ${rate} = ?`,
    explanation: `Still needed = ${goalStr} − ${startStr} = ${fmtVal(requiredFromRate, ctx.totalIsMoney, ctx.totalSuffix)}. Dividing by ${rate} gives ${neededQty} more ${ctx.qtyUnitNamePlural}.`,
    ...fmtPlainOpts(numOptsAround(neededQty, diff), neededQty),
  };
}

// ═══════════════════════════════════════════════════════════════════
// Q10: Interpret the Missing Value
// ═══════════════════════════════════════════════════════════════════
const INTERPRET_BANK = [
  { correct: 'It tells us the exact unknown number that makes the number sentence true.',
    distractors: [
      'It tells us the biggest number anywhere in the problem.',
      'It tells us how many parts the problem has.',
      'It tells us which operation was used first.',
    ] },
  { correct: 'It lets us use the parts and totals we already know to work out the one we don\u2019t.',
    distractors: [
      'It means every value in the problem must be identical.',
      'It only works when every number is already known.',
      'It changes the total every single time you solve for it.',
    ] },
];

function genQ10(id, worldId, diff) {
  const ctx = WORLD_CONTEXTS[worldId];
  const world = WORLDS[worldId];
  const vals = [pick(ctx.addBase), pick(ctx.addBase), pick(ctx.addBase)];
  const total = vals.reduce((a, b) => a + b, 0);
  const missingIdx = randInt(0, 2);
  const correct = vals[missingIdx];
  const bankItem = pick(INTERPRET_BANK);
  const options = shuffleArray([bankItem.correct, ...shuffleArray(bankItem.distractors).slice(0, 3)]);
  const fmt = (v) => fmtVal(v, ctx.addIsMoney, ctx.addSuffix);

  return {
    id, type: 'interpret_missing_value', world: worldId, difficulty: diff,
    vals, total, missingIdx,
    missingSlot: 'none',
    questionText: `${world.name} ${ctx.emoji}: the ${ctx.addTotalLabel.toLowerCase()} is ${fmt(total)}, and you work out that the missing ${ctx.addLabel} is ${fmt(correct)}. What does finding this missing value actually tell us?`,
    visual: 'sentence',
    hint1: `Think about why solving for an unknown is useful.`,
    hint2: `It reveals the one piece of information that wasn't written down.`,
    explanation: `Finding the missing ${ctx.addLabel}, ${fmt(correct)}, lets us complete the picture using only the parts and totals we already know.`,
    options,
    correctAnswer: bankItem.correct,
  };
}

const TYPES = [
  ['solve_one_step_equation',   genQ1],
  ['missing_addend_subtrahend', genQ2],
  ['rate_quantity_total',       genQ3],
  ['missing_value_ratio_table', genQ4],
  ['missing_value_after_change', genQ5],
  ['compare_missing_values',    genQ6],
  ['effect_on_missing_value',   genQ7],
  ['true_false_missing_value',  genQ8],
  ['word_problem_missing_value', genQ9],
  ['interpret_missing_value',   genQ10],
];

// Every world gets exactly one of each of the 10 question types, so a
// world's practice pool is always fully themed to that world's title
// (Grocery Aisle → prices, Road Trip → speed/distance/time, etc.) — 10
// worlds × 10 types = 100 questions total.
export function generateSessionQuestions() {
  const all = [];
  let counter = 1;
  for (let w = 0; w < 10; w++) {
    for (let t = 0; t < TYPES.length; t++) {
      const [type, genFn] = TYPES[t];
      const diff = ((w + t) % 3) + 1;
      all.push(genFn(`${type}_${counter++}`, w, diff));
    }
  }
  return shuffleArray(all);
}

export const BADGE_TESTS = {
  first_solve:    (s) => s.totalScore > 0,
  hot_streak:     (s) => s.maxStreak >= 5,
  mission_star:   (s) => s.simulateDone,
  math_master:    (s) => s.totalQuestions > 0 && s.totalScore / s.totalQuestions >= 0.8,
  perfect_score:  (s) => s.worldResults.some((w) => w && w.correct === w.total),
  boss_slayer:    (s) => s.bossWon,
  full_journey:   (s) => s.reflectDone,
};

export function checkBadges(sessionState) {
  return BADGES.filter((b) => (BADGE_TESTS[b.id] ? BADGE_TESTS[b.id](sessionState) : false));
}

export function scoreAnswer({ isCorrect, isFirstTry, streak }) {
  if (!isCorrect) return { xp: 0, newStreak: 0 };
  let xp = isFirstTry ? 10 : 5;
  const newStreak = streak + 1;
  if (newStreak >= 5 && newStreak % 5 === 0) xp += 5;
  return { xp, newStreak };
}

export function calcStars(correctCount, totalCount = 10) {
  const pct = totalCount > 0 ? correctCount / totalCount : 0;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function isWorldUnlocked() {
  return true; // direct phase/world switching is allowed throughout
}
