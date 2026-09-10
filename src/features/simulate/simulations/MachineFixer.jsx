// src/features/simulate/simulations/MachineFixer.jsx
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Round data ──────────────────────────────────────────────────────────
   Each round is a "machine" with slots that need to be filled.
   slots  = positions in the machine that need parts (shown as glowing gaps)
   parts  = draggable pieces in the parts tray                              */
const ROUNDS = [
  {
    label: 'Candy Factory',
    emoji: '🍬',
    bg: 'linear-gradient(135deg, rgba(233,30,99,0.12), rgba(156,39,176,0.1))',
    machine: [
      { id: 's1', type: 'gear', emoji: '⚙️', x: 15, y: 20, filled: false },
      { id: 's2', type: 'pipe', emoji: '🔧', x: 50, y: 15, filled: false },
      { id: 's3', type: 'lever', emoji: '🎚️', x: 80, y: 25, filled: false },
    ],
    decorations: [
      { emoji: '🍭', x: 10, y: 65 },
      { emoji: '🍫', x: 35, y: 72 },
      { emoji: '🍬', x: 60, y: 68 },
      { emoji: '🏭', x: 45, y: 42 },
    ],
    conveyor: true,
    parts: [
      { id: 'p1', type: 'lever', emoji: '🎚️', label: 'Lever' },
      { id: 'p2', type: 'gear', emoji: '⚙️', label: 'Gear' },
      { id: 'p3', type: 'spring', emoji: '🔩', label: 'Spring' },
      { id: 'p4', type: 'pipe', emoji: '🔧', label: 'Wrench' },
      { id: 'p5', type: 'bolt', emoji: '🪛', label: 'Driver' },
    ],
  },
  {
    label: 'Rocket Launchpad',
    emoji: '🚀',
    bg: 'linear-gradient(135deg, rgba(33,150,243,0.12), rgba(0,150,136,0.1))',
    machine: [
      { id: 's1', type: 'fuel', emoji: '⛽', x: 25, y: 18, filled: false },
      { id: 's2', type: 'engine', emoji: '🔥', x: 50, y: 60, filled: false },
      { id: 's3', type: 'antenna', emoji: '📡', x: 75, y: 12, filled: false },
    ],
    decorations: [
      { emoji: '🚀', x: 48, y: 30 },
      { emoji: '🌟', x: 20, y: 55 },
      { emoji: '🌟', x: 80, y: 50 },
      { emoji: '☁️', x: 15, y: 75 },
      { emoji: '☁️', x: 70, y: 80 },
    ],
    conveyor: false,
    parts: [
      { id: 'p1', type: 'antenna', emoji: '📡', label: 'Antenna' },
      { id: 'p2', type: 'wings', emoji: '🪽', label: 'Wings' },
      { id: 'p3', type: 'fuel', emoji: '⛽', label: 'Fuel' },
      { id: 'p4', type: 'engine', emoji: '🔥', label: 'Engine' },
      { id: 'p5', type: 'shield', emoji: '🛡️', label: 'Shield' },
    ],
  },
  {
    label: 'Treasure Machine',
    emoji: '💰',
    bg: 'linear-gradient(135deg, rgba(255,193,7,0.15), rgba(255,152,0,0.1))',
    machine: [
      { id: 's1', type: 'key', emoji: '🔑', x: 20, y: 30, filled: false },
      { id: 's2', type: 'crystal', emoji: '💎', x: 55, y: 20, filled: false },
      { id: 's3', type: 'map', emoji: '🗺️', x: 78, y: 35, filled: false },
    ],
    decorations: [
      { emoji: '📦', x: 45, y: 50 },
      { emoji: '🪙', x: 25, y: 68 },
      { emoji: '🪙', x: 65, y: 72 },
      { emoji: '👑', x: 48, y: 75 },
    ],
    conveyor: false,
    parts: [
      { id: 'p1', type: 'crystal', emoji: '💎', label: 'Crystal' },
      { id: 'p2', type: 'compass', emoji: '🧭', label: 'Compass' },
      { id: 'p3', type: 'key', emoji: '🔑', label: 'Key' },
      { id: 'p4', type: 'map', emoji: '🗺️', label: 'Map' },
      { id: 'p5', type: 'torch', emoji: '🔦', label: 'Torch' },
    ],
  },
];

/* ── Confetti/Celebration ─────────────────────────────────────────── */
function MachineConfetti({ active }) {
  if (!active) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 30, overflow: 'hidden' }}>
      {Array.from({ length: 24 }, (_, i) => {
        const colors = ['#ffc107', '#ff7043', '#66bb6a', '#42a5f5', '#ab47bc', '#ff4081', '#00e5ff'];
        return (
          <motion.div
            key={i}
            initial={{ opacity: 1, y: -10, x: `${(i / 24) * 100}%` }}
            animate={{
              opacity: [1, 1, 0],
              y: ['0%', '100%'],
              rotate: [0, 360 * (i % 2 === 0 ? 1 : -1)],
            }}
            transition={{ duration: 1.5 + Math.random(), delay: i * 0.04, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: 8 + Math.random() * 6,
              height: 8 + Math.random() * 6,
              borderRadius: i % 3 === 0 ? '50%' : '2px',
              background: colors[i % colors.length],
              left: `${Math.random() * 100}%`,
            }}
          />
        );
      })}
    </div>
  );
}

export default function MachineFixer({ onComplete }) {
  const [round, setRound] = useState(0);
  const [filledSlots, setFilledSlots] = useState({});
  const [wrong, setWrong] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [allFixed, setAllFixed] = useState(false);
  const [machineRunning, setMachineRunning] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const slotRefs = useRef({});

  const data = ROUNDS[round];
  const totalRounds = ROUNDS.length;

  // ── Reset per round ───────────────────────────────────────────
  useEffect(() => {
    setFilledSlots({});
    setWrong(null);
    setShowHint(false);
    setAllFixed(false);
    setMachineRunning(false);
    setSelectedPart(null);
  }, [round]);

  // ── Check if all slots are filled ─────────────────────────────
  useEffect(() => {
    const allDone = data.machine.every((s) => filledSlots[s.id]);
    if (allDone && !allFixed) {
      setAllFixed(true);
      setScore((s) => s + 1);
      setTimeout(() => setMachineRunning(true), 400);
      setTimeout(() => {
        if (round < totalRounds - 1) {
          setRound((r) => r + 1);
        } else {
          onComplete(score + 1);
        }
      }, 2400);
    }
  }, [filledSlots, data.machine, allFixed, round, totalRounds, score, onComplete]);

  // ── Handle slot click (place selected part) ───────────────────
  const handleSlotClick = useCallback(
    (slot) => {
      if (filledSlots[slot.id] || !selectedPart) return;

      if (selectedPart.type === slot.type) {
        setFilledSlots((prev) => ({ ...prev, [slot.id]: selectedPart }));
        setSelectedPart(null);
        setWrong(null);
      } else {
        setWrong(slot.id);
        setTimeout(() => setWrong(null), 600);
      }
    },
    [selectedPart, filledSlots]
  );

  // ── Handle part selection ─────────────────────────────────────
  const handlePartClick = useCallback(
    (part) => {
      if (allFixed) return;
      // Check if part type is already used
      const usedTypes = Object.values(filledSlots).map((f) => f.type);
      if (usedTypes.includes(part.type)) return;
      setSelectedPart(part);
    },
    [allFixed, filledSlots]
  );

  // Used part types
  const usedTypes = new Set(Object.values(filledSlots).map((f) => f.type));

  // Find next unfilled slot for hint
  const nextSlot = data.machine.find((s) => !filledSlots[s.id]);

  return (
    <div className="sim-activity-container">
      {/* Progress */}
      <div className="sim-progress-row">
        <div className="sim-progress-label">{data.emoji} Round {round + 1} / {totalRounds}</div>
        <div className="sim-progress-track">
          <motion.div className="sim-progress-fill" animate={{ width: `${((round + (allFixed ? 1 : 0)) / totalRounds) * 100}%` }} />
        </div>
        <div className="sim-stars-row">
          {Array.from({ length: totalRounds }, (_, i) => (
            <span key={i} style={{ fontSize: '1.2rem' }}>{i < score + (allFixed ? 1 : 0) ? '⭐' : '☆'}</span>
          ))}
        </div>
      </div>

      <div className="sim-activity-title">{data.emoji} {data.label}</div>

      {/* Machine display */}
      <div className="machine-display" style={{ background: data.bg }}>
        <MachineConfetti active={machineRunning} />

        {/* Decorations */}
        {data.decorations.map((d, i) => (
          <motion.div
            key={i}
            className="machine-decoration"
            style={{ left: `${d.x}%`, top: `${d.y}%` }}
            animate={machineRunning ? { y: [0, -5, 0], rotate: [0, 5, -5, 0] } : {}}
            transition={machineRunning ? { duration: 0.8, repeat: Infinity, delay: i * 0.15 } : {}}
          >
            {d.emoji}
          </motion.div>
        ))}

        {/* Slots */}
        {data.machine.map((slot) => {
          const isFilled = !!filledSlots[slot.id];
          const isWrong = wrong === slot.id;
          const isHinted = showHint && !isFilled && nextSlot?.id === slot.id;
          return (
            <motion.div
              key={slot.id}
              ref={(el) => { slotRefs.current[slot.id] = el; }}
              className={`machine-slot ${isFilled ? 'machine-slot-filled' : ''} ${isWrong ? 'machine-slot-wrong' : ''} ${isHinted ? 'machine-slot-hint' : ''} ${!isFilled && selectedPart ? 'machine-slot-ready' : ''}`}
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              onClick={() => handleSlotClick(slot)}
              animate={isFilled && machineRunning ? {
                rotate: slot.type === 'gear' ? [0, 360] : [0, 0],
                scale: [1, 1.1, 1],
              } : {}}
              transition={machineRunning ? { duration: 1.2, repeat: Infinity, ease: 'linear' } : {}}
              whileHover={!isFilled ? { scale: 1.15 } : {}}
            >
              {isFilled ? (
                <motion.span
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className="machine-slot-emoji"
                >
                  {filledSlots[slot.id].emoji}
                </motion.span>
              ) : (
                <span className="machine-slot-empty">{slot.emoji}</span>
              )}
            </motion.div>
          );
        })}

        {/* Conveyor belt animation */}
        {data.conveyor && machineRunning && (
          <motion.div
            className="machine-conveyor"
            animate={{ x: [0, -40] }}
            transition={{ duration: 0.5, repeat: Infinity, ease: 'linear' }}
          >
            <span>📦</span><span>📦</span><span>📦</span><span>📦</span><span>📦</span>
          </motion.div>
        )}
      </div>

      {/* Instruction */}
      {!allFixed && (
        <div className="sim-drag-instruction">
          {selectedPart
            ? `Now tap a slot to place the ${selectedPart.label}!`
            : 'Tap a part below, then tap a slot above!'}
        </div>
      )}

      {/* Parts tray */}
      {!allFixed && (
        <div className="machine-parts-tray">
          {data.parts.map((part) => {
            const isUsed = usedTypes.has(part.type);
            const isSelected = selectedPart?.id === part.id;
            return (
              <motion.button
                key={part.id}
                className={`machine-part ${isUsed ? 'machine-part-used' : ''} ${isSelected ? 'machine-part-selected' : ''} ${showHint && nextSlot && part.type === nextSlot.type && !isUsed ? 'machine-part-hint' : ''}`}
                whileHover={!isUsed ? { scale: 1.1, y: -4 } : {}}
                whileTap={!isUsed ? { scale: 0.92 } : {}}
                onClick={() => !isUsed && handlePartClick(part)}
                disabled={isUsed}
              >
                <span className="machine-part-emoji">{part.emoji}</span>
                <span className="machine-part-label">{part.label}</span>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Hint */}
      {!allFixed && (
        <button className="sim-hint-btn" onClick={() => setShowHint(true)} disabled={showHint}>
          {showHint ? '✨ Look for the glow!' : '💡 Hint'}
        </button>
      )}

      {/* Celebration */}
      <AnimatePresence>
        {machineRunning && (
          <motion.div className="sim-celebration" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <span style={{ fontSize: '2rem' }}>{data.emoji}</span>
            <span>Machine Running!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
