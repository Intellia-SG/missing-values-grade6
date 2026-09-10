// src/features/simulate/simulations/BalanceLab.jsx
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Round configs ─────────────────────────────────────────────────────
   leftWeight  = total weight on the left pan (fixed)
   available   = draggable weight objects in the tray
   Students must place objects on the right pan so their total === leftWeight */
const ROUNDS = [
  {
    label: 'Crystal Balance',
    emoji: '💎',
    leftWeight: 10,
    leftItems: [
      { emoji: '💎', w: 5 },
      { emoji: '💎', w: 5 },
    ],
    available: [
      { id: 'a1', emoji: '🟡', w: 3, label: '3' },
      { id: 'a2', emoji: '🔵', w: 5, label: '5' },
      { id: 'a3', emoji: '🟢', w: 2, label: '2' },
      { id: 'a4', emoji: '🟣', w: 4, label: '4' },
      { id: 'a5', emoji: '🔴', w: 7, label: '7' },
    ],
  },
  {
    label: 'Star Weights',
    emoji: '⭐',
    leftWeight: 12,
    leftItems: [
      { emoji: '⭐', w: 4 },
      { emoji: '⭐', w: 4 },
      { emoji: '⭐', w: 4 },
    ],
    available: [
      { id: 'b1', emoji: '🧊', w: 6, label: '6' },
      { id: 'b2', emoji: '🍎', w: 3, label: '3' },
      { id: 'b3', emoji: '🫐', w: 2, label: '2' },
      { id: 'b4', emoji: '🍊', w: 4, label: '4' },
      { id: 'b5', emoji: '🥝', w: 1, label: '1' },
      { id: 'b6', emoji: '🍋', w: 5, label: '5' },
    ],
  },
  {
    label: 'Gem Scales',
    emoji: '🪨',
    leftWeight: 15,
    leftItems: [
      { emoji: '🪨', w: 8 },
      { emoji: '🪨', w: 7 },
    ],
    available: [
      { id: 'c1', emoji: '🔶', w: 5, label: '5' },
      { id: 'c2', emoji: '🔷', w: 3, label: '3' },
      { id: 'c3', emoji: '🟠', w: 7, label: '7' },
      { id: 'c4', emoji: '🟤', w: 4, label: '4' },
      { id: 'c5', emoji: '⬛', w: 6, label: '6' },
      { id: 'c6', emoji: '🟩', w: 2, label: '2' },
    ],
  },
];

/* ── Sparkle effect ──────────────────────────────────────────────────── */
function Sparkles({ active }) {
  if (!active) return null;
  return (
    <div className="balance-sparkles">
      {Array.from({ length: 12 }, (_, i) => (
        <motion.div
          key={i}
          className="sparkle-dot"
          initial={{ opacity: 1, scale: 0 }}
          animate={{
            opacity: [1, 0],
            scale: [0, 1.5],
            x: (Math.random() - 0.5) * 120,
            y: (Math.random() - 0.5) * 80,
          }}
          transition={{ duration: 0.9, delay: i * 0.06 }}
          style={{
            position: 'absolute',
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: i % 3 === 0 ? '#ffc107' : i % 3 === 1 ? '#66bb6a' : '#42a5f5',
            top: '50%',
            left: '50%',
          }}
        />
      ))}
    </div>
  );
}

export default function BalanceLab({ onComplete }) {
  const [round, setRound] = useState(0);
  const [rightPan, setRightPan] = useState([]);
  const [balanced, setBalanced] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [celebrating, setCelebrating] = useState(false);

  const data = ROUNDS[round];
  const totalRounds = ROUNDS.length;
  const rightWeight = rightPan.reduce((sum, item) => sum + item.w, 0);
  const diff = rightWeight - data.leftWeight;

  // ── Check balance ─────────────────────────────────────────────
  useEffect(() => {
    if (rightWeight === data.leftWeight && rightPan.length > 0 && !balanced) {
      setBalanced(true);
      setCelebrating(true);
      setScore((s) => s + 1);
      setTimeout(() => {
        setCelebrating(false);
        if (round < totalRounds - 1) {
          setRound((r) => r + 1);
        } else {
          onComplete(score + 1);
        }
      }, 1800);
    }
  }, [rightWeight, data.leftWeight, rightPan.length, balanced, round, totalRounds, score, onComplete]);

  // ── Reset per round ───────────────────────────────────────────
  useEffect(() => {
    setRightPan([]);
    setBalanced(false);
    setShowHint(false);
    setCelebrating(false);
  }, [round]);

  // ── Add item to right pan ─────────────────────────────────────
  const addToRight = useCallback((item) => {
    if (balanced) return;
    setRightPan((prev) => [...prev, item]);
  }, [balanced]);

  // ── Remove item from right pan ────────────────────────────────
  const removeFromRight = useCallback((idx) => {
    if (balanced) return;
    setRightPan((prev) => prev.filter((_, i) => i !== idx));
  }, [balanced]);

  // ── Calculate tilt angle ──────────────────────────────────────
  const maxTilt = 18;
  const tiltAngle = balanced ? 0 : Math.max(-maxTilt, Math.min(maxTilt, diff * 3));
  const leftPanY = balanced ? 0 : Math.max(-20, Math.min(20, -diff * 2.5));
  const rightPanY = balanced ? 0 : Math.max(-20, Math.min(20, diff * 2.5));

  // Available items not yet on the pan
  const usedIds = new Set(rightPan.map((r) => r.id));
  const availableItems = data.available.filter((a) => !usedIds.has(a.id));

  return (
    <div className="sim-activity-container">
      {/* Progress */}
      <div className="sim-progress-row">
        <div className="sim-progress-label">{data.emoji} Round {round + 1} / {totalRounds}</div>
        <div className="sim-progress-track">
          <motion.div className="sim-progress-fill" animate={{ width: `${((round + (balanced ? 1 : 0)) / totalRounds) * 100}%` }} />
        </div>
        <div className="sim-stars-row">
          {Array.from({ length: totalRounds }, (_, i) => (
            <span key={i} style={{ fontSize: '1.2rem' }}>{i < score + (balanced ? 1 : 0) ? '⭐' : '☆'}</span>
          ))}
        </div>
      </div>

      <div className="sim-activity-title">{data.emoji} {data.label}</div>

      {/* Balance Scale */}
      <div className="balance-scale-container">
        <Sparkles active={celebrating} />

        {/* Fulcrum */}
        <div className="balance-fulcrum">
          <div className="balance-fulcrum-triangle" />
        </div>

        {/* Beam */}
        <motion.div
          className="balance-beam"
          animate={{ rotate: tiltAngle }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        >
          {/* Left pan */}
          <div className="balance-pan balance-pan-left">
            <motion.div
              className="balance-pan-bowl"
              animate={{ y: leftPanY }}
              transition={{ type: 'spring', stiffness: 100, damping: 12 }}
            >
              <div className="balance-pan-items">
                {data.leftItems.map((item, i) => (
                  <span key={i} className="balance-weight-item">{item.emoji}</span>
                ))}
              </div>
              <div className="balance-pan-plate" />
            </motion.div>
          </div>

          {/* Right pan */}
          <div className="balance-pan balance-pan-right">
            <motion.div
              className="balance-pan-bowl"
              animate={{ y: rightPanY }}
              transition={{ type: 'spring', stiffness: 100, damping: 12 }}
            >
              <div className="balance-pan-items">
                {rightPan.map((item, i) => (
                  <motion.span
                    key={`${item.id}-${i}`}
                    className="balance-weight-item balance-weight-removable"
                    initial={{ scale: 0, y: -20 }}
                    animate={{ scale: 1, y: 0 }}
                    onClick={() => removeFromRight(i)}
                    title="Click to remove"
                  >
                    {item.emoji}
                  </motion.span>
                ))}
                {rightPan.length === 0 && <span className="balance-pan-empty">Drop here</span>}
              </div>
              <div className={`balance-pan-plate ${balanced ? 'balanced' : ''}`} />
            </motion.div>
          </div>
        </motion.div>

        {/* Status indicator */}
        <div className={`balance-status ${balanced ? 'balanced' : diff > 0 ? 'heavy-right' : diff < 0 ? 'heavy-left' : ''}`}>
          {balanced ? '✅ Balanced!' : diff > 0 ? '⬇️ Too heavy!' : diff < 0 ? '⬆️ Too light!' : '⚖️ Add weights!'}
        </div>
      </div>

      {/* Tray of available weights */}
      {!balanced && (
        <div className="balance-tray">
          <div className="balance-tray-label">Tap a weight to add it to the right side:</div>
          <div className="balance-tray-items">
            {availableItems.map((item) => (
              <motion.button
                key={item.id}
                className={`balance-tray-item ${showHint && (data.leftWeight - rightWeight === item.w) ? 'balance-hint' : ''}`}
                whileHover={{ scale: 1.1, y: -4 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => addToRight(item)}
              >
                <span className="balance-tray-emoji">{item.emoji}</span>
                <span className="balance-tray-w">{item.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Hint */}
      {!balanced && (
        <button className="sim-hint-btn" onClick={() => setShowHint(true)} disabled={showHint}>
          {showHint ? '✨ Check the glowing weight!' : '💡 Hint'}
        </button>
      )}

      {/* Celebration */}
      <AnimatePresence>
        {balanced && (
          <motion.div className="sim-celebration" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <span style={{ fontSize: '2rem' }}>⚖️</span>
            <span>Perfectly Balanced!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
