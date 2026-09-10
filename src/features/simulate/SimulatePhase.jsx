// src/features/simulate/SimulatePhase.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ShoppingMission from './simulations/ShoppingMission.jsx';
import SpaceMission from './simulations/SpaceMission.jsx';
import BusinessMission from './simulations/BusinessMission.jsx';
import Button from '../../components/Button.jsx';
import { simulationStationNarration } from '../../utils/narration.js';

const STATIONS = [
  {
    id: 0,
    icon: '🛒',
    title: 'Shopping Mission',
    subtitle: 'Fill the Cart',
    tag: 'Station A',
    tagColor: '#ffc107',
    Component: ShoppingMission,
  },
  {
    id: 1,
    icon: '🚀',
    title: 'Space Mission',
    subtitle: 'Fly the Rocket',
    tag: 'Station B',
    tagColor: '#00e5ff',
    Component: SpaceMission,
  },
  {
    id: 2,
    icon: '💰',
    title: 'Business Mission',
    subtitle: 'Compare Profits',
    tag: 'Station C',
    tagColor: '#b388ff',
    Component: BusinessMission,
  },
];

function StarRow({ score }) {
  const stars = score >= 3 ? 3 : score >= 2 ? 2 : score >= 1 ? 1 : 0;
  return (
    <div className="star-rating" style={{ fontSize: '1.4rem', margin: '4px 0' }}>
      {[0, 1, 2].map(i => (
        <span key={i} className={i < stars ? 'star-filled' : 'star-empty'}>⭐</span>
      ))}
    </div>
  );
}

export default function SimulatePhase({ onComplete, playNarration }) {
  const [activeStation, setActiveStation] = useState(0);
  const [stationScores, setStationScores] = useState({});
  const [completed, setCompleted] = useState(new Set());
  const [showDone, setShowDone] = useState(false);
  const narrationFiredRef = React.useRef(new Set());

  useEffect(() => {
    if (!narrationFiredRef.current.has(activeStation)) {
      narrationFiredRef.current.add(activeStation);
      const segs = simulationStationNarration(activeStation);
      if (segs.length) playNarration?.(segs);
    }
  }, [activeStation, playNarration]);

  const handleStationComplete = (score) => {
    const next = new Set(completed).add(activeStation);
    setStationScores(prev => ({ ...prev, [activeStation]: score }));
    setCompleted(next);
    if (next.size >= STATIONS.length) { setShowDone(true); return; }
    const nextStation = STATIONS.find(s => !next.has(s.id));
    if (nextStation) setActiveStation(nextStation.id);
  };

  /* ── ALL-DONE SCREEN ── */
  if (showDone) {
    const totalScore = Object.values(stationScores).reduce((a, b) => a + b, 0);
    return (
      <div className="simulate-screen game-scale">
        <motion.div
          className="sim-done-card glass-card"
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div style={{ fontSize: '3rem', marginBottom: 8, textAlign: 'center' }}>🏆</div>
          <h2 className="sim-done-title">All Missions Complete!</h2>
          <p className="sim-done-subtitle">Total Score: {totalScore} / 9</p>
          <div className="sim-done-list">
            {STATIONS.map(s => (
              <div key={s.id} className="sim-done-row">
                <span className="sim-done-row-label">{s.icon} {s.title}</span>
                <StarRow score={stationScores[s.id] ?? 0} />
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center' }}>
            <Button variant="primary" size="lg" onClick={onComplete}>
              Practice Phase! 🎯
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  const station = STATIONS[activeStation];
  const StationComponent = station.Component;
  const allDone = completed.size >= STATIONS.length;

  return (
    <div className="simulate-screen game-scale">
      {/* ── MAIN LAYOUT: sidebar + workspace ── */}
      <div className="sim-main-card glass-card">
        {/* LEFT SIDEBAR */}
        <aside className="sim-sidebar">
          {STATIONS.map(s => {
            const isDone = completed.has(s.id);
            const isActive = activeStation === s.id;
            return (
              <button
                key={s.id}
                className={`sim-sidebar-btn${isActive ? ' active' : ''}${isDone ? ' done' : ''}`}
                onClick={() => setActiveStation(s.id)}
              >
                <span className="sim-sb-icon">{s.icon}</span>
                <span className="sim-sb-info">
                  <span style={{
                    fontSize: '0.78rem', fontWeight: 800, color: isDone ? '#00e676' : s.tagColor,
                    textTransform: 'uppercase', letterSpacing: '0.04em', lineHeight: 1.1,
                  }}>
                    {isDone ? '✓ Done' : s.tag}
                  </span>
                  <span className="sim-sb-title">{s.title}</span>
                  <span className="sim-sb-sub">{s.subtitle}</span>
                </span>
              </button>
            );
          })}

          {/* Go to Practice button */}
          <div style={{ marginTop: 'auto', paddingTop: 16 }}>
            <Button
              variant="primary"
              size="lg"
              onClick={onComplete}
              style={{ width: '100%', fontSize: '1.1rem' }}
              disabled={!allDone}
            >
              Go to Practice Phase! →
            </Button>
          </div>
        </aside>

        {/* RIGHT WORKSPACE */}
        <div className="sim-workspace">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStation}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="sim-workspace-inner"
            >
              {/* Station header */}
              <div className="sim-ws-header">
                <div>
                  <h3 className="sim-ws-title">
                    {station.icon} {station.title}
                  </h3>
                  <p className="sim-ws-sub">{station.subtitle}</p>
                </div>
                <span
                  className="sim-ws-tag"
                  style={{ background: station.tagColor, color: '#111' }}
                >
                  {completed.has(activeStation) ? '✓ Complete' : station.tag}
                </span>
              </div>

              {/* Workspace body */}
              {completed.has(activeStation) ? (
                <div className="sim-ws-done">
                  <StarRow score={stationScores[activeStation] ?? 0} />
                  <p className="sim-ws-done-text">Mission Complete!</p>
                  <Button variant="outline" size="sm" onClick={() => {
                    setCompleted(prev => { const s = new Set(prev); s.delete(activeStation); return s; });
                  }}>
                    🔁 Retry Mission
                  </Button>
                </div>
              ) : (
                <div className="sim-ws-body">
                  <StationComponent onComplete={handleStationComplete} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
