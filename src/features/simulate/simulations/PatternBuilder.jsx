// src/features/simulate/simulations/PatternBuilder.jsx
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Round data ──────────────────────────────────────────────────────────
   Each round defines a visual pattern with a gap and draggable choices.
   "items" are the visible pattern; the one with `blank:true` is the slot.
   "choices" are the draggable tiles; one has `correct:true`.              */
const ROUNDS = [
  {
    label: 'Number Train',
    emoji: '🚂',
    items: [
      { id: 'a', display: '2', color: '#ff7043' },
      { id: 'b', display: '4', color: '#ffc107' },
      { id: 'c', display: '6', color: '#66bb6a' },
      { id: 'd', display: '?', color: '#29b6f6', blank: true },
      { id: 'e', display: '10', color: '#ab47bc' },
    ],
    choices: [
      { id: 'c1', display: '7', color: '#ef5350' },
      { id: 'c2', display: '8', color: '#42a5f5', correct: true },
      { id: 'c3', display: '9', color: '#ff9800' },
      { id: 'c4', display: '5', color: '#8d6e63' },
    ],
    answer: '8',
  },
  {
    label: 'Growing Towers',
    emoji: '🧱',
    items: [
      { id: 'a', display: '▪', color: '#42a5f5', height: 1 },
      { id: 'b', display: '▪▪', color: '#42a5f5', height: 2 },
      { id: 'c', display: '?', color: '#42a5f5', height: 3, blank: true },
      { id: 'd', display: '▪▪▪▪', color: '#42a5f5', height: 4 },
    ],
    choices: [
      { id: 'c1', display: '▪▪', color: '#ef5350', blocks: 2 },
      { id: 'c2', display: '▪▪▪▪▪', color: '#ff9800', blocks: 5 },
      { id: 'c3', display: '▪▪▪', color: '#66bb6a', blocks: 3, correct: true },
      { id: 'c4', display: '▪', color: '#ab47bc', blocks: 1 },
    ],
    answer: '▪▪▪',
  },
  {
    label: 'Color Sequence',
    emoji: '🎨',
    items: [
      { id: 'a', display: '🔴', color: '#ef5350' },
      { id: 'b', display: '🔵', color: '#42a5f5' },
      { id: 'c', display: '🟡', color: '#ffc107' },
      { id: 'd', display: '🔴', color: '#ef5350' },
      { id: 'e', display: '🔵', color: '#42a5f5' },
      { id: 'f', display: '?', color: '#ffc107', blank: true },
    ],
    choices: [
      { id: 'c1', display: '🔴', color: '#ef5350' },
      { id: 'c2', display: '🟢', color: '#66bb6a' },
      { id: 'c3', display: '🟡', color: '#ffc107', correct: true },
      { id: 'c4', display: '🔵', color: '#42a5f5' },
    ],
    answer: '🟡',
  },
];

/* ── Confetti burst particles ───────────────────────────────────────── */
function ConfettiBurst({ active }) {
  if (!active) return null;
  const particles = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * 360;
    const dist = 60 + Math.random() * 50;
    const colors = ['#ffc107', '#ff7043', '#66bb6a', '#42a5f5', '#ab47bc', '#ff4081'];
    const c = colors[i % colors.length];
    return (
      <motion.div
        key={i}
        initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
        animate={{
          opacity: 0,
          scale: 0.3,
          x: Math.cos((angle * Math.PI) / 180) * dist,
          y: Math.sin((angle * Math.PI) / 180) * dist,
        }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{
          position: 'absolute',
          width: 8,
          height: 8,
          borderRadius: i % 2 === 0 ? '50%' : '2px',
          background: c,
          top: '50%',
          left: '50%',
          pointerEvents: 'none',
          zIndex: 20,
        }}
      />
    );
  });
  return <>{particles}</>;
}

export default function PatternBuilder({ onComplete }) {
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [dragging, setDragging] = useState(null);
  const [celebrating, setCelebrating] = useState(false);
  const slotRef = useRef(null);
  const touchOffsetRef = useRef({ x: 0, y: 0 });
  const dragElRef = useRef(null);

  const data = ROUNDS[round];
  const totalRounds = ROUNDS.length;

  // ── Reset state per round ───────────────────────────────────────
  useEffect(() => {
    setSolved(false);
    setWrong(false);
    setShowHint(false);
    setCelebrating(false);
  }, [round]);

  // ── Check if a dragged tile overlaps the slot ───────────────────
  const checkDrop = useCallback(
    (choiceId, clientX, clientY) => {
      if (!slotRef.current) return;
      const rect = slotRef.current.getBoundingClientRect();
      const inside =
        clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
      if (!inside) return;

      const choice = data.choices.find((c) => c.id === choiceId);
      if (choice?.correct) {
        setSolved(true);
        setCelebrating(true);
        setScore((s) => s + 1);
        setTimeout(() => {
          setCelebrating(false);
          if (round < totalRounds - 1) {
            setRound((r) => r + 1);
          } else {
            onComplete(score + 1);
          }
        }, 1400);
      } else {
        setWrong(true);
        setTimeout(() => setWrong(false), 600);
      }
    },
    [data, round, totalRounds, score, onComplete]
  );

  // ── Pointer handlers for drag (mouse + touch) ──────────────────
  const handlePointerDown = useCallback((e, choiceId) => {
    e.preventDefault();
    setDragging(choiceId);
    const el = e.currentTarget;
    dragElRef.current = el;
    const rect = el.getBoundingClientRect();
    touchOffsetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = 100;
    el.style.position = 'relative';
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!dragElRef.current) return;
    const el = dragElRef.current;
    const startRect = el.parentElement.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const dx = e.clientX - touchOffsetRef.current.x - startRect.left - (elRect.width / 2 - touchOffsetRef.current.x);
    const dy = e.clientY - touchOffsetRef.current.y - startRect.top - (elRect.height / 2 - touchOffsetRef.current.y);
    el.style.transform = `translate(${dx - el.offsetLeft}px, ${dy - el.offsetTop}px) scale(1.12)`;
  }, []);

  const handlePointerUp = useCallback(
    (e, choiceId) => {
      if (!dragElRef.current) return;
      const el = dragElRef.current;
      el.style.transform = '';
      el.style.zIndex = '';
      el.style.position = '';
      dragElRef.current = null;
      setDragging(null);
      checkDrop(choiceId, e.clientX, e.clientY);
    },
    [checkDrop]
  );

  return (
    <div className="sim-activity-container">
      {/* Progress */}
      <div className="sim-progress-row">
        <div className="sim-progress-label">{data.emoji} Round {round + 1} / {totalRounds}</div>
        <div className="sim-progress-track">
          <motion.div
            className="sim-progress-fill"
            animate={{ width: `${((round + (solved ? 1 : 0)) / totalRounds) * 100}%` }}
          />
        </div>
        <div className="sim-stars-row">
          {Array.from({ length: totalRounds }, (_, i) => (
            <span key={i} style={{ fontSize: '1.2rem' }}>{i < score + (solved ? 1 : 0) ? '⭐' : '☆'}</span>
          ))}
        </div>
      </div>

      {/* Pattern label */}
      <div className="sim-activity-title">{data.emoji} {data.label}</div>

      {/* Pattern row */}
      <div className="pattern-row">
        {data.items.map((item) => (
          <div
            key={item.id}
            ref={item.blank ? slotRef : undefined}
            className={`pattern-tile ${item.blank ? 'pattern-blank' : ''} ${item.blank && solved ? 'pattern-solved' : ''} ${item.blank && wrong ? 'pattern-wrong' : ''}`}
          >
            <AnimatePresence mode="wait">
              {item.blank && solved ? (
                <motion.span
                  key="solved"
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className="pattern-tile-text"
                >
                  {data.answer}
                </motion.span>
              ) : (
                <motion.span key="display" className="pattern-tile-text">
                  {item.blank ? '?' : item.display}
                </motion.span>
              )}
            </AnimatePresence>
            {item.blank && celebrating && <ConfettiBurst active />}
          </div>
        ))}
      </div>

      {/* Instruction */}
      {!solved && (
        <motion.div
          className="sim-drag-instruction"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Drag the correct piece into the empty spot!
        </motion.div>
      )}

      {/* Choices */}
      {!solved && (
        <div className="pattern-choices">
          {data.choices.map((choice) => (
            <motion.div
              key={choice.id}
              className={`pattern-choice ${showHint && choice.correct ? 'pattern-hint' : ''} ${dragging === choice.id ? 'dragging' : ''}`}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onPointerDown={(e) => handlePointerDown(e, choice.id)}
              onPointerMove={handlePointerMove}
              onPointerUp={(e) => handlePointerUp(e, choice.id)}
              style={{ touchAction: 'none', cursor: 'grab' }}
            >
              <span className="pattern-choice-text">{choice.display}</span>
            </motion.div>
          ))}
        </div>
      )}

      {/* Hint button */}
      {!solved && (
        <button
          className="sim-hint-btn"
          onClick={() => setShowHint(true)}
          disabled={showHint}
        >
          {showHint ? '✨ Look for the glow!' : '💡 Hint'}
        </button>
      )}

      {/* Celebration message */}
      <AnimatePresence>
        {solved && (
          <motion.div
            className="sim-celebration"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <span style={{ fontSize: '2rem' }}>🎉</span>
            <span>Pattern Complete!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
