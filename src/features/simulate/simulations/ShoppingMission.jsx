// src/features/simulate/simulations/ShoppingMission.jsx
// 🛒 Section A — Grocery Store Simulator
// Kids drag items off shelves into a shopping cart. A running total
// updates live. The goal is to fill the cart to EXACTLY the budget.
// Fully interactive — tap items to add/remove, watch the cart fill up.
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';

const SCENARIOS = [
  {
    title: "Maya's Fruit Market",
    story: "Maya has $15 to spend at the fruit market. Help her fill the cart by tapping items on the shelf. Try to spend exactly $15!",
    budget: 15,
    shelf: [
      { id: 'apple',  emoji: '🍎', name: 'Apple',      price: 3 },
      { id: 'banana', emoji: '🍌', name: 'Banana',     price: 2 },
      { id: 'orange', emoji: '🍊', name: 'Orange',     price: 4 },
      { id: 'grape',  emoji: '🍇', name: 'Grapes',     price: 5 },
      { id: 'mango',  emoji: '🥭', name: 'Mango',      price: 6 },
      { id: 'straw',  emoji: '🍓', name: 'Strawberry', price: 3 },
    ],
  },
  {
    title: "School Supply Store",
    story: "Zayn has $20 for school supplies. Tap items to add them to his bag. Spend exactly $20!",
    budget: 20,
    shelf: [
      { id: 'notebook', emoji: '📓', name: 'Notebook', price: 5 },
      { id: 'pencil',   emoji: '✏️', name: 'Pencils',  price: 3 },
      { id: 'ruler',    emoji: '📏', name: 'Ruler',    price: 2 },
      { id: 'eraser',   emoji: '🧹', name: 'Eraser',   price: 1 },
      { id: 'colors',   emoji: '🎨', name: 'Colors',   price: 7 },
      { id: 'glue',     emoji: '🧴', name: 'Glue',     price: 4 },
    ],
  },
  {
    title: "Party Snack Shop",
    story: "The class has $18 for party snacks. Tap items to add them to the tray. Hit exactly $18!",
    budget: 18,
    shelf: [
      { id: 'cupcake', emoji: '🧁', name: 'Cupcakes', price: 4 },
      { id: 'cookie',  emoji: '🍪', name: 'Cookies',  price: 3 },
      { id: 'juice',   emoji: '🧃', name: 'Juice',    price: 2 },
      { id: 'chips',   emoji: '🍿', name: 'Popcorn',  price: 5 },
      { id: 'candy',   emoji: '🍬', name: 'Candy',    price: 1 },
      { id: 'cake',    emoji: '🎂', name: 'Cake',     price: 6 },
    ],
  },
];

export default function ShoppingMission({ onComplete }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [cart, setCart] = useState({});
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);

  const scene = SCENARIOS[sceneIdx];
  const cartTotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = scene.shelf.find(s => s.id === id);
    return sum + (item ? item.price * qty : 0);
  }, 0);
  const cartCount = Object.values(cart).reduce((s, q) => s + q, 0);
  const isExact = cartTotal === scene.budget;
  const isOver = cartTotal > scene.budget;
  const remaining = scene.budget - cartTotal;
  const fillPercent = Math.min(100, (cartTotal / scene.budget) * 100);

  const addItem = (id) => {
    if (locked || isOver) return;
    sounds.click();
    setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeItem = (id) => {
    if (locked) return;
    sounds.click();
    setCart(prev => {
      const next = { ...prev };
      if (next[id] > 1) next[id]--;
      else delete next[id];
      return next;
    });
  };

  const checkout = () => {
    if (locked) return;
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
    setCart({});
    setLocked(false);
  };

  const clearCart = () => {
    if (locked) return;
    setCart({});
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', flex: 1, minHeight: 0, gap: 8, overflow: 'hidden' }}>
      {/* Header & Story */}
      <div style={{
        padding: '10px 16px', borderRadius: 14, fontSize: '1.05rem', lineHeight: 1.45,
        background: 'rgba(124,92,191,0.14)', border: '1px solid rgba(124,92,191,0.35)', color: 'rgba(255,255,255,0.9)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
      }}>
        <div>
          <strong style={{ color: 'var(--gold)', fontSize: '1.2rem', marginRight: 8 }}>{scene.title}</strong>
          <span>— {scene.story}</span>
        </div>
        <div style={{ display: 'flex', gap: 12, flexShrink: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem', color: 'var(--gold)' }}>
          <span>🛒 {sceneIdx + 1}/{SCENARIOS.length}</span>
          <span>⭐ {score}</span>
        </div>
      </div>

      {/* Budget bar */}
      <div style={{ padding: '10px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem' }}>
          <span>💰 Budget: ${scene.budget}</span>
          <span style={{ color: isExact ? '#00e676' : isOver ? '#ff5252' : '#FFD54F' }}>
            Spent: ${cartTotal} {isExact ? '✓ Perfect Match!' : isOver ? '(over budget!)' : `($${remaining} left)`}
          </span>
        </div>
        <div style={{ height: 10, borderRadius: 99, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
          <motion.div
            animate={{ width: `${fillPercent}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            style={{
              height: '100%', borderRadius: 99,
              background: isExact
                ? 'linear-gradient(90deg, #00e676, #69f0ae)'
                : isOver
                  ? 'linear-gradient(90deg, #ff5252, #ff8a80)'
                  : 'linear-gradient(90deg, var(--gold), #ff9800)',
            }}
          />
        </div>
      </div>

      {/* Shelf — tap to add */}
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem', marginBottom: 6, color: 'rgba(255,255,255,0.85)' }}>
          🏪 Tap items on the shelf to add them:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
          {scene.shelf.map(item => {
            const qty = cart[item.id] || 0;
            const canAfford = cartTotal + item.price <= scene.budget;
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.93 }}
                onClick={() => addItem(item.id)}
                disabled={locked || !canAfford}
                style={{
                  position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: 2, padding: '8px 4px', borderRadius: 14, border: '1.5px solid rgba(255,255,255,0.12)',
                  background: qty > 0 ? 'rgba(255,193,7,0.12)' : 'rgba(255,255,255,0.04)',
                  cursor: locked || !canAfford ? 'not-allowed' : 'pointer', color: '#fff',
                  opacity: locked || !canAfford ? 0.4 : 1, fontFamily: 'var(--font-display)',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontSize: '1.8rem', lineHeight: 1.1 }}>{item.emoji}</span>
                <span style={{ fontWeight: 800, fontSize: '0.9rem', whiteSpace: 'nowrap' }}>{item.name}</span>
                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--gold)' }}>${item.price}</span>
                {qty > 0 && (
                  <motion.span
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    style={{
                      position: 'absolute', top: -6, right: -6,
                      background: 'var(--gold)', color: '#111', fontWeight: 900,
                      fontSize: '0.8rem', width: 22, height: 22, borderRadius: 99,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {qty}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Cart contents */}
      <div style={{
        padding: '8px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)', minHeight: 48, display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', color: 'rgba(255,255,255,0.7)', flexShrink: 0 }}>
          🛒 Cart ({cartCount}):
        </div>
        {cartCount === 0 ? (
          <span style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>
            Click items above to start filling your cart
          </span>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1 }}>
            {Object.entries(cart).map(([id, qty]) => {
              const item = scene.shelf.find(s => s.id === id);
              if (!item) return null;
              return (
                <motion.div
                  key={id} initial={{ scale: 0 }} animate={{ scale: 1 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '4px 10px', borderRadius: 99,
                    background: 'rgba(255,193,7,0.14)', border: '1px solid rgba(255,193,7,0.35)',
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.9rem',
                  }}
                >
                  <span>{item.emoji} {qty > 1 ? `×${qty}` : ''} ${item.price * qty}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeItem(id); }}
                    disabled={locked}
                    style={{
                      background: 'rgba(255,82,82,0.35)', border: 'none', color: '#fff',
                      borderRadius: 99, width: 18, height: 18, fontSize: '0.75rem',
                      cursor: locked ? 'not-allowed' : 'pointer', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', padding: 0,
                    }}
                  >✕</button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Success celebration */}
      <AnimatePresence>
        {locked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            style={{
              padding: '8px 14px', borderRadius: 12, textAlign: 'center',
              background: 'rgba(0,230,118,0.14)', border: '1.5px solid rgba(0,230,118,0.4)',
              fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem', color: '#00e676',
            }}
          >
            🎉 Perfect shopping! You spent exactly ${scene.budget}!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Buttons */}
      <div style={{ marginTop: 'auto', paddingTop: 4, flexShrink: 0, display: 'flex', gap: 8 }}>
        {!locked && cartCount > 0 && (
          <Button variant="outline" size="md" onClick={clearCart} style={{ fontSize: '1rem' }}>
            🗑️ Clear
          </Button>
        )}
        {!locked ? (
          <Button variant="primary" size="md" onClick={checkout} disabled={cartCount === 0} style={{ flex: 1, fontSize: '1.1rem', fontWeight: 800 }}>
            {isExact ? '🛒 Checkout — Perfect!' : isOver ? '💸 Over Budget!' : `🛒 Checkout ($${cartTotal} / $${scene.budget})`}
          </Button>
        ) : (
          <Button variant="primary" size="md" onClick={nextScene} style={{ flex: 1, fontSize: '1.1rem', fontWeight: 800 }}>
            {sceneIdx + 1 >= SCENARIOS.length ? 'Finish Mission ⭐' : 'Next Store →'}
          </Button>
        )}
      </div>
    </div>
  );
}
