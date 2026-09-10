// src/features/simulate/simulations/BusinessMission.jsx
// 💰 Section C — Kid Business Simulator
// Kids run their own business! They set the selling price per item and
// number of items sold using stepper controls. Costs are fixed.
// A visual dashboard shows Revenue, Cost, and Profit updating live.
// Goal: reach a target profit. Fully interactive — no Q&A.
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';

const SCENARIOS = [
  {
    title: "Lemonade Stand",
    story: "Emma and Leo are running a lemonade stand! Supplies cost $12. Set the price per cup and how many cups to sell. Try to make exactly $18 profit!",
    emoji: '🍋',
    fixedCost: 12,
    targetProfit: 18,
    priceRange: [1, 10],
    qtyRange: [1, 20],
    priceLabel: 'Price per Cup',
    qtyLabel: 'Cups Sold',
    itemEmoji: '🥤',
    accentColor: '#ffc107',
    bgColor: 'rgba(255,193,7,0.08)',
    borderColor: 'rgba(255,193,7,0.25)',
  },
  {
    title: "Bake Sale",
    story: "The class is holding a bake sale! Ingredients cost $20. Set the price per cookie and how many to sell. Target profit: $25!",
    emoji: '🍪',
    fixedCost: 20,
    targetProfit: 25,
    priceRange: [1, 10],
    qtyRange: [1, 25],
    priceLabel: 'Price per Cookie',
    qtyLabel: 'Cookies Sold',
    itemEmoji: '🍪',
    accentColor: '#ff9800',
    bgColor: 'rgba(255,152,0,0.08)',
    borderColor: 'rgba(255,152,0,0.25)',
  },
  {
    title: "Car Wash Day",
    story: "The soccer team is washing cars to raise money! Supplies cost $15. Set the price per car wash and how many cars to wash. Target profit: $35!",
    emoji: '🚗',
    fixedCost: 15,
    targetProfit: 35,
    priceRange: [2, 15],
    qtyRange: [1, 20],
    priceLabel: 'Price per Wash',
    qtyLabel: 'Cars Washed',
    itemEmoji: '🚗',
    accentColor: '#00e5ff',
    bgColor: 'rgba(0,229,255,0.08)',
    borderColor: 'rgba(0,229,255,0.25)',
  },
];

function Stepper({ label, value, min, max, unit, onChange, disabled, color, emoji }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 14px', borderRadius: 14,
      background: 'rgba(255,255,255,0.05)', border: '1.5px solid rgba(255,255,255,0.12)',
    }}>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem', minWidth: 95, color: 'rgba(255,255,255,0.85)' }}>
        {emoji} {label}
      </span>
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        style={{
          width: 38, height: 38, borderRadius: 99, border: '1.5px solid rgba(255,255,255,0.2)',
          background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: '1.3rem', fontWeight: 800,
          cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >−</button>
      <div style={{
        flex: 1, textAlign: 'center', fontFamily: 'var(--font-display)',
        fontWeight: 900, fontSize: '1.55rem', color: color || '#fff',
      }}>
        {unit === '$' ? `$${value}` : value}
        {unit !== '$' && <span style={{ fontSize: '0.85rem', fontWeight: 700, opacity: 0.65 }}> {unit}</span>}
      </div>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        style={{
          width: 38, height: 38, borderRadius: 99, border: '1.5px solid rgba(255,255,255,0.2)',
          background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: '1.3rem', fontWeight: 800,
          cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >+</button>
    </div>
  );
}

export default function BusinessMission({ onComplete }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [price, setPrice] = useState(1);
  const [qty, setQty] = useState(1);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const scene = SCENARIOS[sceneIdx];
  const revenue = price * qty;
  const profit = revenue - scene.fixedCost;
  const isExact = profit === scene.targetProfit;
  const isOver = profit > scene.targetProfit;
  const profitPercent = Math.min(100, Math.max(0, (profit / scene.targetProfit) * 100));

  const initScene = (idx) => {
    const s = SCENARIOS[idx];
    setPrice(s.priceRange[0]);
    setQty(s.qtyRange[0]);
    setLocked(false);
    setShowResult(false);
  };

  useEffect(() => { initScene(0); }, []);

  const changePrice = (val) => { if (!locked) { sounds.click(); setPrice(val); } };
  const changeQty = (val) => { if (!locked) { sounds.click(); setQty(val); } };

  const tryIt = () => {
    if (locked) return;
    setShowResult(true);
    if (isExact) {
      sounds.correct();
      setLocked(true);
      setScore(s => s + 1);
    } else {
      sounds.wrong();
    }
  };

  const nextScene = () => {
    const next = sceneIdx + 1;
    if (next >= SCENARIOS.length) { onComplete?.(score); return; }
    setSceneIdx(next);
    initScene(next);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0, gap: 8, overflow: 'hidden' }}>
      {/* Header & Story */}
      <div style={{
        padding: '10px 16px', borderRadius: 14, fontSize: '1.05rem', lineHeight: 1.45,
        background: scene.bgColor, border: `1px solid ${scene.borderColor}`, color: 'rgba(255,255,255,0.9)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
      }}>
        <div>
          <strong style={{ color: scene.accentColor, fontSize: '1.2rem', marginRight: 8 }}>{scene.emoji} {scene.title}</strong>
          <span>— {scene.story}</span>
        </div>
        <div style={{ display: 'flex', gap: 12, flexShrink: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem', color: scene.accentColor }}>
          <span>💰 {sceneIdx + 1}/{SCENARIOS.length}</span>
          <span>⭐ {score}</span>
        </div>
      </div>

      {/* Live dashboard — 3 value cards */}
      <div style={{
        display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center',
        padding: '8px 14px', borderRadius: 12,
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
      }}>
        {/* Revenue */}
        <div style={{
          flex: '1 1 120px', maxWidth: 190, padding: '8px 12px', borderRadius: 12, textAlign: 'center',
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>💵 Revenue (${price}×{qty})</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.35rem', color: '#fff' }}>${revenue}</div>
        </div>
        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'rgba(255,255,255,0.4)' }}>−</div>
        {/* Cost */}
        <div style={{
          flex: '1 1 120px', maxWidth: 190, padding: '8px 12px', borderRadius: 12, textAlign: 'center',
          background: 'rgba(255,82,82,0.08)', border: '1px solid rgba(255,82,82,0.2)',
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>🧾 Fixed Cost</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.35rem', color: '#ff8a80' }}>${scene.fixedCost}</div>
        </div>
        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'rgba(255,255,255,0.4)' }}>=</div>
        {/* Profit */}
        <div style={{
          flex: '1 1 120px', maxWidth: 190, padding: '8px 12px', borderRadius: 12, textAlign: 'center',
          background: isExact && locked ? 'rgba(0,230,118,0.14)' : 'rgba(255,255,255,0.05)',
          border: `1.5px solid ${isExact && locked ? 'rgba(0,230,118,0.5)' : scene.accentColor}`,
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>🏆 Profit (Goal: ${scene.targetProfit})</div>
          <div style={{
            fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.35rem',
            color: isExact ? '#00e676' : profit < 0 ? '#ff5252' : scene.accentColor,
          }}>
            ${profit} {isExact ? '✓' : ''}
          </div>
        </div>
      </div>

      {/* Profit target bar */}
      <div style={{ padding: '6px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', color: 'rgba(255,255,255,0.6)' }}>
          <span>Profit Progress</span>
          <span style={{ color: isExact ? '#00e676' : scene.accentColor, fontSize: '1rem' }}>
            ${profit} / ${scene.targetProfit} target {isExact ? '✓ Goal Reached!' : ''}
          </span>
        </div>
        <div style={{ height: 10, borderRadius: 99, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
          <motion.div
            animate={{ width: `${profitPercent}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            style={{
              height: '100%', borderRadius: 99,
              background: isExact
                ? 'linear-gradient(90deg, #00e676, #69f0ae)'
                : isOver
                  ? 'linear-gradient(90deg, #ff5252, #ff8a80)'
                  : `linear-gradient(90deg, ${scene.accentColor}, rgba(255,255,255,0.3))`,
            }}
          />
        </div>
      </div>

      {/* Controls: 2 side-by-side Steppers */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Stepper
          label={scene.priceLabel} value={price}
          min={scene.priceRange[0]} max={scene.priceRange[1]}
          unit="$" onChange={changePrice}
          disabled={locked} color={scene.accentColor} emoji="💲"
        />
        <Stepper
          label={scene.qtyLabel} value={qty}
          min={scene.qtyRange[0]} max={scene.qtyRange[1]}
          unit="" onChange={changeQty}
          disabled={locked} color={scene.accentColor} emoji={scene.itemEmoji}
        />
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {showResult && !isExact && !locked && (
          <motion.div
            initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{
              padding: '8px 12px', borderRadius: 10, textAlign: 'center',
              background: 'rgba(255,152,0,0.12)', border: '1px solid rgba(255,152,0,0.3)',
              fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem',
            }}
          >
            {profit < 0
              ? `🔴 You're losing $${Math.abs(profit)}! Raise the price or sell more.`
              : isOver
                ? `🟡 Profit is $${profit} — too high! Try lowering the price or selling fewer.`
                : `🟡 Profit is $${profit} — need $${scene.targetProfit}. Try adjusting!`}
          </motion.div>
        )}
        {locked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            style={{
              padding: '8px 14px', borderRadius: 12, textAlign: 'center',
              background: 'rgba(0,230,118,0.14)', border: '1.5px solid rgba(0,230,118,0.4)',
              fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem', color: '#00e676',
            }}
          >
            🎉 Business success! ${price} × {qty} − ${scene.fixedCost} = ${scene.targetProfit} profit!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Buttons */}
      <div style={{ marginTop: 'auto', paddingTop: 4, flexShrink: 0, display: 'flex', gap: 8 }}>
        {!locked ? (
          <Button variant="primary" size="md" onClick={tryIt} style={{ flex: 1, fontSize: '1.1rem', fontWeight: 800 }}>
            {isExact ? '💰 Open for Business — Perfect!' : '💰 Try This Plan'}
          </Button>
        ) : (
          <Button variant="primary" size="md" onClick={nextScene} style={{ flex: 1, fontSize: '1.1rem', fontWeight: 800 }}>
            {sceneIdx + 1 >= SCENARIOS.length ? 'Finish Mission ⭐' : 'Next Business →'}
          </Button>
        )}
      </div>
    </div>
  );
}
