// src/features/simulate/simulations/SpaceMission.jsx
// Station B — Rocket Flight Control (Distance = Speed × Time fact family)
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { playClickSound, playCorrectChime, narrate, sounds } from '../../../utils/audio.js';
import { playCorrectNarration, playWrongNarration, simulationCompleteNarration } from '../../../utils/narration.js';

const MISSIONS = [
  {
    code: 'ORB-01',
    title: 'Orbital Supply Drop',
    destination: 'Orbital Station',
    story: 'Mission Control needs a supply rocket to cover exactly 2,400 miles. Set the rocket speed and flight time so Speed × Time = 2,400 miles!',
    target: 2400,
    speedMin: 200,
    speedMax: 1200,
    speedStep: 100,
    defaultSpeed: 400,
    timeMin: 1,
    timeMax: 10,
    defaultTime: 3,
    clue: 'Tip: 2,400 ÷ 600 = 4 hours (or 800 × 3 = 2,400)!',
    accent: '#38bdf8'
  },
  {
    code: 'LUN-02',
    title: 'Lunar Relay Flight',
    destination: 'Lunar Relay',
    story: 'A satellite relay sits 3,500 miles out. Adjust Speed and Time so your rocket reaches exactly 3,500 miles without overshooting!',
    target: 3500,
    speedMin: 300,
    speedMax: 1200,
    speedStep: 100,
    defaultSpeed: 500,
    timeMin: 1,
    timeMax: 10,
    defaultTime: 4,
    clue: 'Tip: 3,500 ÷ 5 = 700 mph (or 500 × 7 = 3,500)!',
    accent: '#facc15'
  },
  {
    code: 'MRS-03',
    title: 'Mars Cargo Express',
    destination: 'Mars Colony',
    story: 'Final launch! Deep-space cargo must travel exactly 4,800 miles. Balance Speed and Flight Time to land right on target!',
    target: 4800,
    speedMin: 400,
    speedMax: 1200,
    speedStep: 100,
    defaultSpeed: 600,
    timeMin: 1,
    timeMax: 12,
    defaultTime: 5,
    clue: 'Tip: 4,800 ÷ 6 = 800 mph (or 600 × 8 = 4,800)!',
    accent: '#c084fc'
  }
];

function FlightStepper({ label, icon, value, min, max, step, unit, onChange, disabled, accent }) {
  return (
    <div className="bg-[#0b041c]/90 border border-white/15 rounded-2xl p-2 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="text-lg">{icon}</span>
        <span className="font-display font-black text-xs text-slate-200 truncate">{label}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={disabled || value <= min}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-base flex items-center justify-center cursor-pointer disabled:opacity-35"
        >
          −
        </button>

        <div className="min-w-[78px] text-center font-mono font-black text-sm sm:text-base" style={{ color: accent }}>
          {value} <span className="text-[11px] text-slate-300 font-bold">{unit}</span>
        </div>

        <button
          onClick={() => onChange(Math.min(max, value + step))}
          disabled={disabled || value >= max}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-base flex items-center justify-center cursor-pointer disabled:opacity-35"
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function SpaceMission({ onComplete, onNextStation, audioEnabled = true }) {
  const [missionIdx, setMissionIdx] = useState(0);
  const [speed, setSpeed] = useState(MISSIONS[0].defaultSpeed);
  const [time, setTime] = useState(MISSIONS[0].defaultTime);
  const [launched, setLaunched] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [score, setScore] = useState(0);

  const mission = MISSIONS[missionIdx];
  const distance = speed * time;
  const isExact = distance === mission.target;
  const isOver = distance > mission.target;
  const ratio = Math.min(1.08, distance / mission.target);
  const rocketLeftPct = Math.max(8, Math.min(89, 8 + ratio * 79));

  useEffect(() => {
    setSpeed(mission.defaultSpeed);
    setTime(mission.defaultTime);
    setLaunched(false);
    setShowClue(false);
    setFeedbackMsg(null);
  }, [missionIdx, mission]);

  const handleLaunch = () => {
    if (launched) return;
    if (isExact) {
      playCorrectChime();
      setLaunched(true);
      setScore((s) => s + 1);
      setFeedbackMsg({
        ok: true,
        text: `Touchdown at ${mission.destination}! ${speed} mph × ${time} hrs = ${mission.target.toLocaleString()} miles ✓`
      });
      if (audioEnabled) {
        if (missionIdx === MISSIONS.length - 1) {
          narrate(simulationCompleteNarration(1), true);
        } else {
          narrate(playCorrectNarration(missionIdx), true);
        }
      }
    } else {
      sounds.wrong();
      setFeedbackMsg({
        ok: false,
        text: isOver
          ? `Overshot by ${(distance - mission.target).toLocaleString()} miles! Lower speed or flight time.`
          : `Short by ${(mission.target - distance).toLocaleString()} miles! Increase speed or flight time.`
      });
      if (audioEnabled) {
        narrate(playWrongNarration(missionIdx), true);
      }
    }
  };

  const handleNext = () => {
    playClickSound();
    if (missionIdx < MISSIONS.length - 1) {
      setMissionIdx((i) => i + 1);
    } else {
      onComplete?.(score);
      onNextStation?.();
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* Top Briefing */}
      <div className="bg-[#120728]/95 border border-cyan-400/35 rounded-2xl px-3 py-2 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <span className="font-display font-black text-xs sm:text-sm text-cyan-300 mr-2">
            🚀 {mission.code}: {mission.title}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-200 font-semibold">
            {mission.story}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0 font-display font-black text-xs bg-cyan-400/15 border border-cyan-400/40 px-2.5 py-1 rounded-full text-cyan-300">
          <span>Mission {missionIdx + 1}/{MISSIONS.length}</span>
          <span>⭐ {score}</span>
        </div>
      </div>

      {/* High-Quality Cosmic Trajectory Viewport */}
      <div className="relative w-full h-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-xl shrink-0 bg-[#080520]">
        <img
          src="/assets/simulate/space_backdrop.jpg"
          alt="Cosmic flight corridor from Earth to Orbital Station"
          className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080520]/85 via-transparent to-[#080520]/60 pointer-events-none" />

        {/* Telemetry Top Overlay */}
        <div className="absolute top-2 left-3 right-3 flex items-center justify-between text-[11px] font-mono font-black">
          <span className="bg-black/65 border border-white/20 px-2.5 py-0.5 rounded-full text-cyan-200">
            🌍 Earth Pad (0 mi)
          </span>
          <span
            className={`px-3 py-0.5 rounded-full border ${
              isExact
                ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300'
                : isOver
                ? 'bg-rose-950/90 border-rose-400 text-rose-300'
                : 'bg-black/75 border-amber-400/50 text-amber-300'
            }`}
          >
            Flight: {distance.toLocaleString()} / {mission.target.toLocaleString()} mi
          </span>
          <span className="bg-black/65 border border-white/20 px-2.5 py-0.5 rounded-full text-amber-300">
            🛰️ {mission.destination}
          </span>
        </div>

        {/* Trajectory Track & Animated Rocket */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-white/15 border border-white/20">
          <motion.div
            animate={{ width: `${Math.min(100, (distance / mission.target) * 100)}%` }}
            transition={{ type: 'spring', stiffness: 140, damping: 18 }}
            className={`h-full rounded-full ${
              isExact ? 'bg-emerald-400 shadow-[0_0_12px_#4ade80]' : isOver ? 'bg-rose-500' : 'bg-cyan-400'
            }`}
          />
        </div>

        {/* Target Marker */}
        <div
          style={{ left: '89%' }}
          className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-amber-300 bg-amber-400/30 shadow-[0_0_12px_#facc15]"
          title={`Target: ${mission.target} miles`}
        />

        {/* Animated Rocket */}
        <motion.div
          animate={{ left: `${rocketLeftPct}%`, y: launched ? [0, -3, 0] : 0 }}
          transition={{ type: 'spring', stiffness: 130, damping: 18 }}
          style={{ top: '50%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center pointer-events-none"
        >
          <span className="text-2xl sm:text-3xl drop-shadow-[0_0_12px_rgba(56,189,248,0.9)] inline-block rotate-45">
            🚀
          </span>
        </motion.div>

        {/* Bottom Fact Family Mini-HUD */}
        <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] font-bold">
          <span className="bg-black/70 px-2.5 py-0.5 rounded-full text-slate-200 border border-white/15">
            Fact Family: Distance = Speed × Time
          </span>
          <button
            onClick={() => {
              playClickSound();
              setShowClue((s) => !s);
            }}
            className="bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-amber-200 px-2.5 py-0.5 rounded-full cursor-pointer transition"
          >
            {showClue ? mission.clue : '💡 Show Inverse Clue'}
          </button>
        </div>
      </div>

      {/* Interactive Speed & Time Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
        <FlightStepper
          label="Thruster Speed"
          icon="⚡"
          value={speed}
          min={mission.speedMin}
          max={mission.speedMax}
          step={mission.speedStep}
          unit="mph"
          onChange={(v) => {
            playClickSound();
            setFeedbackMsg(null);
            setSpeed(v);
          }}
          disabled={launched}
          accent={mission.accent}
        />

        <FlightStepper
          label="Flight Time"
          icon="⏱️"
          value={time}
          min={mission.timeMin}
          max={mission.timeMax}
          step={1}
          unit="hrs"
          onChange={(v) => {
            playClickSound();
            setFeedbackMsg(null);
            setTime(v);
          }}
          disabled={launched}
          accent={mission.accent}
        />
      </div>

      {/* Live Equation Box */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl px-3 py-2 flex items-center justify-center gap-2 font-display font-black text-xs sm:text-sm shrink-0">
        <span className="text-slate-300">Live Equation:</span>
        <span className="text-cyan-300">{speed} mph</span>
        <span className="text-white/50">×</span>
        <span className="text-amber-300">{time} hrs</span>
        <span className="text-white/50">=</span>
        <span className={isExact ? 'text-emerald-400 text-base' : isOver ? 'text-rose-400 text-base' : 'text-white text-base'}>
          {distance.toLocaleString()} miles
        </span>
        <span className="text-slate-400 text-xs">(Target: {mission.target.toLocaleString()} mi)</span>
      </div>

      {/* Action Footer */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl px-3 py-2 flex items-center justify-between gap-3 shrink-0">
        <span className={`text-xs font-extrabold ${feedbackMsg ? (feedbackMsg.ok ? 'text-emerald-300' : 'text-rose-300') : 'text-slate-300'}`}>
          {feedbackMsg
            ? feedbackMsg.text
            : 'Adjust Speed and Flight Time, then press Launch Rocket!'}
        </span>

        {!launched ? (
          <button
            onClick={handleLaunch}
            className="btn-gold font-display font-black text-xs sm:text-sm py-1.5 px-5 rounded-full cursor-pointer shrink-0"
          >
            {isExact ? '🚀 Launch — On Target!' : '🚀 Test Flight'}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="btn-gold font-display font-black text-xs sm:text-sm py-1.5 px-5 rounded-full cursor-pointer shrink-0"
          >
            {missionIdx === MISSIONS.length - 1 ? 'Complete Station B ✓' : 'Next Mission →'}
          </button>
        )}
      </div>
    </div>
  );
}
