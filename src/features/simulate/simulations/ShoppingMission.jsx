// src/features/simulate/simulations/ShoppingMission.jsx
// Station A — Torn Receipt & Illustrated Store Shelf (Grade 6 Missing Values)
import React, { useState } from 'react';
import { playClickSound, playCorrectChime, narrate, sounds } from '../../../utils/audio.js';
import { playCorrectNarration, playWrongNarration, simulationCompleteNarration } from '../../../utils/narration.js';

// High-quality generated 3D product illustrations + matching radial-shaded vector art
function StoreItemGraphic({ item }) {
  if (item.img) {
    return (
      <img
        src={item.img}
        alt={item.name}
        className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-xl border border-amber-300/30 shadow-md shrink-0"
      />
    );
  }

  // Matching deep-indigo studio-lit SVG artwork for additional shelf items
  const art = {
    grapes: (
      <g>
        <path d="M32 13 C34 9, 41 10, 42 14 C37 15, 34 15, 32 13 Z" fill="#4ade80" />
        <rect x="30" y="9" width="3" height="8" rx="1.5" fill="#78350f" />
        {[
          [24, 23], [32, 22], [40, 23],
          [21, 31], [29, 31], [37, 31], [43, 31],
          [25, 39], [33, 39], [39, 39],
          [29, 47], [35, 47],
          [32, 53]
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="5.5" fill="url(#grapeGrad)" stroke="#4c1d95" strokeWidth="0.8" />
            <circle cx={cx - 1.5} cy={cy - 1.5} r="1.4" fill="#f5d0fe" opacity="0.65" />
          </g>
        ))}
      </g>
    ),
    honey: (
      <g>
        <rect x="21" y="13" width="22" height="7" rx="3" fill="#b45309" stroke="#fde68a" strokeWidth="1" />
        <rect x="18" y="20" width="28" height="32" rx="8" fill="url(#honeyGrad)" stroke="#fef08a" strokeWidth="1.2" />
        <rect x="22" y="28" width="20" height="14" rx="3" fill="#fef3c7" opacity="0.92" />
        <circle cx="32" cy="35" r="3.5" fill="#f59e0b" />
        <path d="M23 24 Q26 22 29 24" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
      </g>
    ),
    notebook: (
      <g>
        <rect x="17" y="12" width="28" height="40" rx="4" fill="url(#bookGrad)" stroke="#93c5fd" strokeWidth="1.2" />
        <rect x="24" y="20" width="16" height="8" rx="2" fill="#f8fafc" />
        {[17, 23, 29, 35, 41, 47].map((y) => (
          <circle key={y} cx="17" cy={y} r="2" fill="#e2e8f0" />
        ))}
        <rect x="46" y="16" width="5" height="30" rx="1.5" fill="#facc15" />
        <polygon points="46,46 51,46 48.5,52" fill="#fde68a" />
      </g>
    ),
    paint: (
      <g>
        <path d="M32 14 C46 14, 52 24, 48 37 C46 45, 36 50, 26 48 C15 46, 12 34, 16 24 C19 17, 25 14, 32 14 Z" fill="#e2c799" stroke="#fef3c7" strokeWidth="1.2" />
        <circle cx="24" cy="24" r="3.6" fill="#ef4444" />
        <circle cx="34" cy="21" r="3.6" fill="#facc15" />
        <circle cx="42" cy="28" r="3.6" fill="#38bdf8" />
        <circle cx="38" cy="39" r="3.6" fill="#4ade80" />
        <circle cx="24" cy="37" r="3.6" fill="#c084fc" />
        <circle cx="28" cy="44" r="2.6" fill="#160b38" />
      </g>
    ),
    cupcakes: (
      <g>
        <rect x="13" y="34" width="38" height="17" rx="3" fill="#ec4899" stroke="#fbcfe8" strokeWidth="1.2" />
        <path d="M18 34 C18 22, 27 21, 27 34 Z" fill="#fbcfe8" />
        <path d="M27 34 C27 19, 37 19, 37 34 Z" fill="#fde047" />
        <path d="M37 34 C37 22, 46 21, 46 34 Z" fill="#93c5fd" />
        <circle cx="22.5" cy="24" r="2" fill="#ef4444" />
        <circle cx="32" cy="21" r="2" fill="#ef4444" />
        <circle cx="41.5" cy="24" r="2" fill="#ef4444" />
      </g>
    ),
    ruler: (
      <g>
        <rect x="14" y="22" width="36" height="18" rx="3" transform="rotate(-18 32 32)" fill="url(#rulerGrad)" stroke="#fef08a" strokeWidth="1.2" />
        <line x1="20" y1="29" x2="22" y2="34" stroke="#78350f" strokeWidth="1.6" />
        <line x1="27" y1="27" x2="29" y2="32" stroke="#78350f" strokeWidth="1.6" />
        <line x1="34" y1="25" x2="36" y2="30" stroke="#78350f" strokeWidth="1.6" />
        <line x1="41" y1="23" x2="43" y2="28" stroke="#78350f" strokeWidth="1.6" />
      </g>
    )
  };

  return (
    <svg
      viewBox="0 0 64 64"
      className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-amber-300/30 shadow-md shrink-0 bg-[#160b38]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="grapeGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#d8b4fe" />
          <stop offset="60%" stopColor="#9333ea" />
          <stop offset="100%" stopColor="#581c87" />
        </radialGradient>
        <linearGradient id="honeyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="bookGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="rulerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      {art[item.artKey]}
    </svg>
  );
}

const SCENARIOS = [
  {
    receiptNo: '#1042',
    storeName: "Maya's Fresh Market",
    clerk: 'Maya',
    total: 18,
    knownItems: [
      { name: 'Red Apples (1 basket)', price: 5 },
      { name: 'Golden Mangoes (2-pack)', price: 7 }
    ],
    prompt: 'One price on the receipt is smudged! Subtract the known items ($5 + $7) from $18, then select the matching item(s) from the shelf.',
    shelf: [
      { id: 'juice', name: 'Orange Juice', detail: '1L Carton', price: 6, img: '/assets/simulate/item_juice.jpg' },
      { id: 'bread', name: 'Artisan Bread', detail: 'Fresh Loaf', price: 4, img: '/assets/simulate/item_bread.jpg' },
      { id: 'apples', name: 'Red Apples', detail: '1 Basket', price: 5, img: '/assets/simulate/item_apples.jpg' },
      { id: 'mango', name: 'Golden Mangoes', detail: '2-Pack', price: 7, img: '/assets/simulate/item_mango.jpg' },
      { id: 'grapes', name: 'Purple Grapes', detail: '500g Bunch', price: 8, artKey: 'grapes' },
      { id: 'honey', name: 'Honey Jar', detail: '250g Jar', price: 3, artKey: 'honey' }
    ]
  },
  {
    receiptNo: '#2087',
    storeName: 'Sunbird School Supply',
    clerk: 'Zayn',
    total: 24,
    knownItems: [
      { name: 'Spiral Notebook', price: 6 },
      { name: 'Artisan Lunch Loaf', price: 4 }
    ],
    prompt: 'Two items were torn off this $24 school supply & lunch receipt! Find the missing balance ($24 − $6 − $4 = $14) and pick items totaling $14.',
    shelf: [
      { id: 'paint', name: 'Paint Set', detail: '12 Colors', price: 9, artKey: 'paint' },
      { id: 'notebook', name: 'Math Notebook', detail: 'Spiral + Pen', price: 6, img: null, artKey: 'notebook' },
      { id: 'apples', name: 'Apple Basket', detail: 'Class Snack', price: 5, img: '/assets/simulate/item_apples.jpg' },
      { id: 'ruler', name: 'Wood Ruler', detail: '30 cm', price: 3, artKey: 'ruler' },
      { id: 'juice', name: 'Orange Juice', detail: '1L Carton', price: 6, img: '/assets/simulate/item_juice.jpg' },
      { id: 'honey', name: 'Honey Dipper', detail: 'Snack Pack', price: 2, artKey: 'honey' }
    ]
  },
  {
    receiptNo: '#3115',
    storeName: 'Grade 6 Party Bakery',
    clerk: 'Vex',
    total: 30,
    knownItems: [
      { name: 'Cupcake Box (3-pack)', price: 9 },
      { name: 'Golden Mangoes (2-pack)', price: 7 }
    ],
    prompt: 'Final receipt check! The class spent $30 total. Known items cost $9 and $7. Select items from the bakery shelf to match the exact missing amount!',
    shelf: [
      { id: 'grapes', name: 'Purple Grapes', detail: 'Party Tray', price: 8, artKey: 'grapes' },
      { id: 'juice', name: 'Orange Juice', detail: '1L Carton', price: 6, img: '/assets/simulate/item_juice.jpg' },
      { id: 'bread', name: 'Artisan Bread', detail: 'Fresh Loaf', price: 4, img: '/assets/simulate/item_bread.jpg' },
      { id: 'cupcakes', name: 'Cupcake Box', detail: '3 Frosted', price: 9, artKey: 'cupcakes' },
      { id: 'apples', name: 'Red Apples', detail: '1 Basket', price: 5, img: '/assets/simulate/item_apples.jpg' },
      { id: 'honey', name: 'Honey Jar', detail: '250g Jar', price: 3, artKey: 'honey' }
    ]
  }
];

export default function ShoppingMission({ onComplete, onNextStation, audioEnabled = true }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [cart, setCart] = useState({});
  const [solved, setSolved] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [score, setScore] = useState(0);

  const scene = SCENARIOS[sceneIdx];
  const knownSum = scene.knownItems.reduce((s, it) => s + it.price, 0);
  const missingTarget = scene.total - knownSum;

  const selectedSum = Object.entries(cart).reduce((sum, [id, qty]) => {
    const found = scene.shelf.find((s) => s.id === id);
    return sum + (found ? found.price * qty : 0);
  }, 0);

  const grandTotal = knownSum + selectedSum;
  const isExact = selectedSum === missingTarget;
  const isOver = selectedSum > missingTarget;
  const remaining = missingTarget - selectedSum;
  const progressPct = Math.min(100, Math.round((grandTotal / scene.total) * 100));

  const addItem = (item) => {
    if (solved || selectedSum + item.price > missingTarget) return;
    playClickSound();
    setFeedbackMsg(null);
    setCart((prev) => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }));
  };

  const removeItem = (id) => {
    if (solved) return;
    playClickSound();
    setFeedbackMsg(null);
    setCart((prev) => {
      const next = { ...prev };
      if (next[id] > 1) next[id] -= 1;
      else delete next[id];
      return next;
    });
  };

  const handleVerify = () => {
    if (solved) return;
    if (isExact) {
      playCorrectChime();
      setSolved(true);
      setScore((s) => s + 1);
      setFeedbackMsg({ ok: true, text: `Receipt repaired! $${knownSum} + $${selectedSum} = $${scene.total} ✓` });
      if (audioEnabled) {
        if (sceneIdx === SCENARIOS.length - 1) {
          narrate(simulationCompleteNarration(0), true);
        } else {
          narrate(playCorrectNarration(sceneIdx), true);
        }
      }
    } else {
      sounds.wrong();
      setFeedbackMsg({
        ok: false,
        text: isOver
          ? `Too high! Remove $${selectedSum - missingTarget} to hit $${missingTarget}.`
          : `You need $${remaining} more to match the missing $${missingTarget}!`
      });
      if (audioEnabled) {
        narrate(playWrongNarration(sceneIdx), true);
      }
    }
  };

  const handleNextRound = () => {
    playClickSound();
    if (sceneIdx < SCENARIOS.length - 1) {
      setSceneIdx((i) => i + 1);
      setCart({});
      setSolved(false);
      setFeedbackMsg(null);
    } else {
      onComplete?.(score);
      onNextStation?.();
    }
  };

  const allRoundsDone = solved && sceneIdx === SCENARIOS.length - 1;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* Top Scenario Clue */}
      <div className="bg-[#120728]/95 border border-amber-400/35 rounded-2xl px-3 py-2 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <span className="font-display font-black text-xs sm:text-sm text-amber-300 mr-2">
            🧾 {scene.storeName} ({scene.receiptNo})
          </span>
          <span className="text-[11px] sm:text-xs text-slate-200 font-semibold">
            {scene.prompt}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0 font-display font-black text-xs bg-amber-400/15 border border-amber-400/40 px-2.5 py-1 rounded-full text-amber-300">
          <span>Receipt {sceneIdx + 1}/{SCENARIOS.length}</span>
          <span>⭐ {score}</span>
        </div>
      </div>

      {/* Main 2-Column Interactive Workbench */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0 overflow-hidden">
        {/* Left: Torn Paper Receipt + Balance Equation (5 cols) */}
        <div className="md:col-span-5 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between gap-2 min-h-0 overflow-hidden">
          {/* Paper Receipt Card */}
          <div className="bg-[#fefce8] text-slate-900 rounded-xl p-2.5 border-2 border-dashed border-amber-500/70 shadow-lg flex flex-col gap-1 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-300 pb-1">
              <span className="font-black uppercase tracking-wider text-[11px]">{scene.storeName}</span>
              <span className="text-[10px] text-slate-600">Clerk: {scene.clerk}</span>
            </div>

            {scene.knownItems.map((it, i) => (
              <div key={i} className="flex items-center justify-between text-[11px] font-bold">
                <span className="truncate pr-2">✓ {it.name}</span>
                <span>${it.price}.00</span>
              </div>
            ))}

            {/* Smudged / Selected Missing Spot */}
            <div
              className={`flex items-center justify-between rounded-lg px-2 py-1 mt-0.5 border ${
                isExact
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                  : 'bg-amber-100 border-amber-500 text-amber-950'
              }`}
            >
              <span className="font-black text-[11px]">
                {Object.keys(cart).length === 0
                  ? '❓ [SMUDGED PRICE]'
                  : `+ Selected (${Object.values(cart).reduce((a, b) => a + b, 0)})`}
              </span>
              <span className="font-black text-xs">
                {Object.keys(cart).length === 0 ? '$?' : `$${selectedSum}.00`}
              </span>
            </div>

            <div className="flex items-center justify-between border-t-2 border-slate-800 pt-1 mt-0.5 font-black text-xs">
              <span>RECEIPT TOTAL</span>
              <span>${scene.total}.00</span>
            </div>
          </div>

          {/* Selected Cart Chips */}
          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2 flex flex-col gap-1.5 flex-1 min-h-0 overflow-y-auto">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-cyan-300">
                Balance: ${scene.total} − ${knownSum} = <strong className="text-amber-300">${missingTarget} needed</strong>
              </span>
              <span className={isExact ? 'text-emerald-400 font-black' : 'text-amber-300 font-black'}>
                {isExact ? '✓ Matched!' : `$${remaining} left`}
              </span>
            </div>

            <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div
                style={{ width: `${progressPct}%` }}
                className={`h-full transition-all duration-300 rounded-full ${
                  isExact ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 mt-0.5">
              {Object.keys(cart).length === 0 ? (
                <span className="text-[11px] text-slate-400 italic">
                  Tap item images on the shelf →
                </span>
              ) : (
                Object.entries(cart).map(([id, qty]) => {
                  const item = scene.shelf.find((s) => s.id === id);
                  if (!item) return null;
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 bg-amber-400/15 border border-amber-400/40 px-2 py-0.5 rounded-full text-[11px] font-bold text-amber-200"
                    >
                      <span>{item.name}{qty > 1 ? ` ×${qty}` : ''} (${item.price * qty})</span>
                      {!solved && (
                        <button
                          onClick={() => removeItem(id)}
                          className="w-4 h-4 rounded-full bg-rose-500/70 hover:bg-rose-500 text-white text-[10px] flex items-center justify-center cursor-pointer"
                          title="Remove one"
                        >
                          ✕
                        </button>
                      )}
                    </span>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right: Illustrated Shelf — Select Items from Image Cards (7 cols) */}
        <div className="md:col-span-7 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between gap-2 min-h-0 overflow-hidden">
          <div className="flex items-center justify-between shrink-0">
            <span className="font-display font-black text-xs text-cyan-300 uppercase tracking-wide">
              🏪 Tap Store Items to Fill the Missing Value (${missingTarget})
            </span>
            {!solved && Object.keys(cart).length > 0 && (
              <button
                onClick={() => {
                  playClickSound();
                  setCart({});
                  setFeedbackMsg(null);
                }}
                className="text-[11px] font-bold text-rose-300 hover:text-rose-200 cursor-pointer"
              >
                🗑️ Clear Tray
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 flex-1 min-h-0">
            {scene.shelf.map((item) => {
              const qty = cart[item.id] || 0;
              const disabled = solved || selectedSum + item.price > missingTarget;
              return (
                <button
                  key={item.id}
                  onClick={() => addItem(item)}
                  disabled={disabled}
                  className={`relative rounded-2xl border-2 p-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    qty > 0
                      ? 'border-amber-400 bg-amber-400/15 shadow-[0_0_14px_rgba(250,204,21,0.3)]'
                      : disabled
                      ? 'border-white/10 bg-white/5 opacity-40 cursor-not-allowed'
                      : 'border-purple-400/30 bg-[#1c0f3d] hover:border-amber-400/70 hover:scale-[1.02]'
                  }`}
                >
                  <StoreItemGraphic item={item} />
                  <span className="font-display font-black text-xs text-white leading-tight text-center truncate w-full">
                    {item.name}
                  </span>
                  <div className="flex items-center justify-between w-full px-1 text-[10px]">
                    <span className="text-slate-300 font-semibold">{item.detail}</span>
                    <span className="font-mono font-black text-amber-300 text-xs bg-amber-400/15 px-1.5 py-0.2 rounded">
                      ${item.price}
                    </span>
                  </div>
                  {qty > 0 && (
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-md">
                      {qty}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Action & Feedback Bar */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl px-3 py-2 flex items-center justify-between gap-3 shrink-0">
        <span className={`text-xs font-extrabold ${feedbackMsg ? (feedbackMsg.ok ? 'text-emerald-300' : 'text-rose-300') : 'text-slate-300'}`}>
          {feedbackMsg
            ? feedbackMsg.text
            : `Receipt Equation: $${knownSum} (known) + $${selectedSum} (selected) = $${grandTotal} / $${scene.total}`}
        </span>

        {!solved ? (
          <button
            onClick={handleVerify}
            disabled={Object.keys(cart).length === 0}
            className="btn-gold font-display font-black text-xs sm:text-sm py-1.5 px-5 rounded-full cursor-pointer disabled:opacity-40 shrink-0"
          >
            {isExact ? '✓ Repair Receipt!' : `Check ($${selectedSum} / $${missingTarget})`}
          </button>
        ) : (
          <button
            onClick={handleNextRound}
            className="btn-gold font-display font-black text-xs sm:text-sm py-1.5 px-5 rounded-full cursor-pointer shrink-0"
          >
            {allRoundsDone ? 'Complete Station A ✓' : 'Next Receipt →'}
          </button>
        )}
      </div>
    </div>
  );
}
