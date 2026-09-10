// src/features/simulate/simulations/SpaceMission.jsx
// 🚀 Section B — Travel Simulator
// Kids use + / − buttons to adjust speed and time, watching a vehicle
// animate along a road toward a destination. The live equation and
// a visual progress track update in real-time. Fully interactive.
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../../components/Button.jsx';
import { sounds } from '../../../utils/audio.js';

const SCENARIOS = [
  {
    title: "Bicycle Ride to the Park",
    story: "Ravi wants to ride his bike to the park, which is 20 miles away. Adjust his speed and riding time so he covers exactly 20 miles!",
    target: 20,
    emoji: '🚲',
    unit: 'miles',
    speedRange: [1, 15],
    timeRange: [1, 10],
    speedUnit: 'mph',
    timeUnit: 'hrs',
    bgColor: 'rgba(0,229,255,0.08)',
    borderColor: 'rgba(0,229,255,0.25)',
    accentColor: '#00e5ff',
  },
  {
    title: "Family Road Trip",
    story: "Aisha's family is driving to Grandma's house, which is 180 miles away. Set the car speed and trip time so they arrive exactly on time!",
    target: 180,
    emoji: '🚗',
    unit: 'miles',
    speedRange: [10, 100],
    timeRange: [1, 10],
    speedUnit: 'mph',
    timeUnit: 'hrs',
    bgColor: 'rgba(255,193,7,0.08)',
    borderColor: 'rgba(255,193,7,0.25)',
    accentColor: '#ffc107',
  },
  {
    title: "Train to the Science Fair",
    story: "The class is taking a train to the Science Fair, 240 miles away. Adjust the train speed and travel time to arrive right on target!",
    target: 240,
    emoji: '🚂',
    unit: 'miles',
    speedRange: [20, 120],
    timeRange: [1, 10],
    speedUnit: 'mph',
    timeUnit: 'hrs',
    bgColor: 'rgba(179,136,255,0.08)',
    borderColor: 'rgba(179,136,255,0.25)',
    accentColor: '#b388ff',
  },
];

function StepperControl({ label, value, min, max, unit, onChange, disabled, color }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 14px', borderRadius: 14,
      background: 'rgba(255,255,255,0.05)', border: '1.5px solid rgba(255,255,255,0.12)',
    }}>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem', minWidth: 80, color: 'rgba(255,255,255,0.85)' }}>
        {label}
      </span>
      <button
        onClick={() => onChange(Math.max(min, value - (max > 50 ? 10 : 1)))}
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
        {value} <span style={{ fontSize: '0.9rem', fontWeight: 700, opacity: 0.7 }}>{unit}</span>
      </div>
      <button
        onClick={() => onChange(Math.min(max, value + (max > 50 ? 10 : 1)))}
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

export default function SpaceMission({ onComplete }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [speed, setSpeed] = useState(5);
  const [time, setTime] = useState(2);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const scene = SCENARIOS[sceneIdx];
  const distance = speed * time;
  const progress = Math.min(100, (distance / scene.target) * 100);
  const isExact = distance === scene.target;
  const isOver = distance > scene.target;

  const initScene = (idx) => {
    const s = SCENARIOS[idx];
    setSpeed(s.speedRange[0]);
    setTime(s.timeRange[0]);
    setLocked(false);
    setShowResult(false);
  };

  useEffect(() => { initScene(0); }, []);

  const changeSpeed = (val) => { if (!locked) { sounds.click(); setSpeed(val); } };
  const changeTime = (val) => { if (!locked) { sounds.click(); setTime(val); } };

  const launch = () => {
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
          <span>🚀 {sceneIdx + 1}/{SCENARIOS.length}</span>
          <span>⭐ {score}</span>
        </div>
      </div>

      {/* Visual road/track */}
      <div style={{
        padding: '10px 16px', borderRadius: 12,
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', color: 'rgba(255,255,255,0.6)' }}>
          <span>Start 🏁</span>
          <span style={{ color: isExact ? '#00e676' : isOver ? '#ff5252' : '#fff', fontSize: '1.05rem' }}>
            Current: {distance} / Target: {scene.target} {scene.unit} {isExact ? '✓ Goal Reached!' : isOver ? '(overshot!)' : ''}
          </span>
          <span>🎯 {scene.target} {scene.unit}</span>
        </div>
        <div style={{ position: 'relative', height: 26, borderRadius: 99, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            style={{
              height: '100%', borderRadius: 99,
              background: isExact
                ? 'linear-gradient(90deg, #00e676, #69f0ae)'
                : isOver
                  ? 'linear-gradient(90deg, #ff5252, #ff8a80)'
                  : `linear-gradient(90deg, ${scene.accentColor}, rgba(255,255,255,0.3))`,
            }}
          />
          {/* Vehicle icon */}
          <motion.div
            animate={{ left: `${Math.min(95, progress)}%` }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            style={{
              position: 'absolute', top: -7,
              fontSize: '1.8rem', transform: 'translateX(-50%)',
            }}
          >
            {scene.emoji}
          </motion.div>
        </div>
      </div>

      {/* Controls: 2 side-by-side Steppers */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <StepperControl
          label="⚡ Speed" value={speed}
          min={scene.speedRange[0]} max={scene.speedRange[1]}
          unit={scene.speedUnit} onChange={changeSpeed}
          disabled={locked} color={scene.accentColor}
        />
        <StepperControl
          label="⏱️ Time" value={time}
          min={scene.timeRange[0]} max={scene.timeRange[1]}
          unit={scene.timeUnit} onChange={changeTime}
          disabled={locked} color={scene.accentColor}
        />
      </div>

      {/* Live equation */}
      <div style={{
        padding: '10px 16px', borderRadius: 12, textAlign: 'center',
        background: isExact && locked ? 'rgba(0,230,118,0.14)' : 'rgba(255,255,255,0.04)',
        border: `1.5px solid ${isExact && locked ? 'rgba(0,230,118,0.5)' : 'rgba(255,255,255,0.1)'}`,
        fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)',
      }}>
        Distance = Speed × Time → {speed} {scene.speedUnit} × {time} {scene.timeUnit} ={' '}
        <span style={{ color: isExact ? '#00e676' : isOver ? '#ff5252' : scene.accentColor, fontWeight: 900, fontSize: '1.35rem' }}>
          {distance} {scene.unit}
        </span>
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
            {isOver
              ? `🔴 ${distance} ${scene.unit} is too far! Try lowering the speed or time.`
              : `🟡 ${distance} ${scene.unit} isn't enough! Try increasing the speed or time.`}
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
            🎉 Arrived! {speed} {scene.speedUnit} × {time} {scene.timeUnit} = {scene.target} {scene.unit}!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Buttons */}
      <div style={{ marginTop: 'auto', paddingTop: 4, flexShrink: 0, display: 'flex', gap: 8 }}>
        {!locked ? (
          <Button variant="primary" size="md" onClick={launch} style={{ flex: 1, fontSize: '1.1rem', fontWeight: 800 }}>
            {isExact ? `${scene.emoji} Go — Perfect!` : `${scene.emoji} Try This Journey`}
          </Button>
        ) : (
          <Button variant="primary" size="md" onClick={nextScene} style={{ flex: 1, fontSize: '1.1rem', fontWeight: 800 }}>
            {sceneIdx + 1 >= SCENARIOS.length ? 'Finish Mission ⭐' : 'Next Journey →'}
          </Button>
        )}
      </div>
    </div>
  );
}
