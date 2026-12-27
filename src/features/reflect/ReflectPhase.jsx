// src/features/reflect/ReflectPhase.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { narrate, stopNarration, playClickSound, playCorrectChime, sounds } from '../../utils/audio.js';
import { WORLDS } from '../../config/worlds.config.js';
import { RECAP_QUESTIONS } from '../../data/recap.js';
import {
  reflectIntroNarration,
  reflectCompleteNarration,
  playCorrectNarration,
  playWrongNarration
} from '../../utils/narration.js';

function ConfettiBurst() {
  const colors = ['#facc15', '#38bdf8', '#4ade80', '#f472b6', '#c084fc', '#fb923c'];
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-40" aria-hidden="true">
      {Array.from({ length: 28 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ y: -20, x: `${(i / 28) * 100}%`, opacity: 1, rotate: 0 }}
          animate={{ y: '105vh', opacity: [1, 1, 0], rotate: 360 * (i % 2 === 0 ? 1 : -1) }}
          transition={{ duration: 2.4 + (i % 5) * 0.3, delay: (i % 7) * 0.08, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: 10,
            height: 10,
            borderRadius: i % 2 === 0 ? '999px' : '2px',
            backgroundColor: colors[i % colors.length]
          }}
        />
      ))}
    </div>
  );
}

export function ReflectPhase({
  xp = 0,
  stars = 0,
  bestStreak = 0,
  worldResults = Array(10).fill(null),
  muted = false,
  onComplete
}) {
  const [recapIdx, setRecapIdx] = useState(0);
  const [recapAnswers, setRecapAnswers] = useState({});
  const [recapCompleted, setRecapCompleted] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [recapFeedback, setRecapFeedback] = useState(null);

  const minLength = 10;
  const currentRecapQ = RECAP_QUESTIONS[recapIdx];

  useEffect(() => {
    if (!muted) {
      narrate(reflectIntroNarration(), true);
    }
    return () => stopNarration();
  }, [muted]);

  const handleRecapSelect = (opt) => {
    if (recapFeedback) return;
    playClickSound();
    const isCorrect = opt.correct;
    setRecapAnswers((prev) => ({ ...prev, [currentRecapQ.id]: opt.text }));

    if (isCorrect) {
      playCorrectChime();
      setRecapFeedback({ status: 'correct', text: currentRecapQ.explanation });
      if (!muted) narrate(playCorrectNarration(recapIdx), true);
    } else {
      sounds.wrong();
      setRecapFeedback({ status: 'wrong', text: `Review the rule: ${currentRecapQ.explanation}` });
      if (!muted) narrate(playWrongNarration(recapIdx), true);
    }
  };

  const handleNextRecap = () => {
    playClickSound();
    setRecapFeedback(null);
    if (recapIdx < RECAP_QUESTIONS.length - 1) {
      setRecapIdx((i) => i + 1);
    } else {
      setRecapCompleted(true);
    }
  };

  const handleSubmit = () => {
    playClickSound();
    if (!muted) {
      narrate(reflectCompleteNarration(), true);
    }
    onComplete?.();
  };

  const charCount = reflectionText.trim().length;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-4xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] reflect-card bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto">
        <div className="phase-band phase-band--reflect w-24 h-1.5 bg-purple-400 rounded-full mb-2 shadow-[0_0_18px_rgba(168,85,247,0.85)] shrink-0" />

        <h2 className="font-display font-black text-xl sm:text-3xl text-white mb-3 flex items-center gap-2.5 shrink-0">
          <span className="text-2xl sm:text-3xl">🏆</span>
          <span>Squad Debrief &amp; Scorecard</span>
        </h2>

        {/* PART 1: 3-QUESTION CONCEPTUAL DEBRIEF */}
        {!recapCompleted && currentRecapQ && (
          <div className="w-full bg-[#1e1044]/95 border-2 border-purple-400/40 rounded-2xl p-4 flex flex-col items-center gap-3 mb-2 shrink-0 fade-in-up">
            <div className="w-full flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wider">
                📝 Conceptual Debrief Quiz (Question {recapIdx + 1} of {RECAP_QUESTIONS.length})
              </span>
              <span className="text-xs sm:text-sm text-slate-300 font-bold">
                Inverse Operations · Fact Families · Ratios
              </span>
            </div>

            <p className="font-display font-black text-base sm:text-xl text-white text-center leading-snug">
              {currentRecapQ.prompt}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
              {currentRecapQ.options.map((opt, oi) => {
                const isSelected = recapAnswers[currentRecapQ.id] === opt.text;
                const isCorrect = opt.correct;
                const showResult = recapFeedback && (isSelected || isCorrect);

                return (
                  <button
                    key={oi}
                    disabled={Boolean(recapFeedback)}
                    onClick={() => handleRecapSelect(opt)}
                    className={`p-3 rounded-xl border-2 font-display text-xs sm:text-sm text-left transition cursor-pointer flex items-center justify-between disabled:cursor-default ${
                      showResult
                        ? isCorrect
                          ? 'border-emerald-400 bg-emerald-950/80 text-white'
                          : isSelected
                          ? 'border-rose-400 bg-rose-950/80 text-white'
                          : 'border-white/10 bg-white/5 text-slate-400'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <span className="flex-1 font-bold">{opt.text}</span>
                    <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-mono ml-2 shrink-0">
                      {String.fromCharCode(65 + oi)}
                    </span>
                  </button>
                );
              })}
            </div>

            {recapFeedback && (
              <div className="w-full flex flex-col sm:flex-row items-center justify-between mt-1 gap-2 bg-black/30 rounded-xl p-2.5 border border-white/10">
                <span
                  className={`text-xs sm:text-sm font-extrabold text-left ${
                    recapFeedback.status === 'correct' ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {recapFeedback.text}
                </span>
                <button
                  onClick={handleNextRecap}
                  className="btn-gold text-xs sm:text-sm font-black py-2 px-5 rounded-full shrink-0 cursor-pointer hover:scale-105 transition"
                >
                  {recapIdx < RECAP_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Scorecard ✓'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* PART 2: SCORECARD & REFLECTION */}
        {recapCompleted && (
          <div className="w-full flex flex-col items-center fade-in-up">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full mb-3 shrink-0">
              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">✨</span>
                <span className="font-display font-black text-xl sm:text-2xl text-amber-400">{xp}</span>
                <span className="text-xs font-black text-slate-200">Total XP</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">⭐</span>
                <span className="font-display font-black text-xl sm:text-2xl text-amber-400">{stars} / 30</span>
                <span className="text-xs font-black text-slate-200">Stars</span>
              </div>

              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">🔥</span>
                <span className="font-display font-black text-xl sm:text-2xl text-amber-400">{bestStreak}</span>
                <span className="text-xs font-black text-slate-200">Best Streak</span>
              </div>
            </div>

            <div className="w-full flex flex-col items-center mb-3 shrink-0">
              <span className="text-[11px] font-black text-amber-400 tracking-wider uppercase mb-1.5">
                10-WORLD RESULTS
              </span>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 w-full">
                {WORLDS.map((w, idx) => {
                  const res = worldResults[idx];
                  return (
                    <div
                      key={w.id}
                      className="bg-[#1a0e42]/80 border border-purple-400/30 rounded-xl p-1.5 flex flex-col items-center justify-between text-center min-h-[46px]"
                    >
                      <span className="text-[10px] font-black text-slate-300">W{idx + 1}</span>
                      <span className="text-xs font-black text-amber-400">
                        {res != null && res > 0 ? `${res}★` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="w-full flex items-start gap-3 mb-3 shrink-0">
              <div className="w-12 h-12 rounded-full bg-[#1e0e4a] border-2 border-amber-400 flex items-center justify-center text-2xl shadow-lg shrink-0 mt-1">
                🦊
              </div>

              <div className="flex-1 flex flex-col text-left">
                <h3 className="font-display font-black text-sm sm:text-base text-white mb-1 leading-tight">
                  Explain to Vex the Fox: How do opposite operations help you find any missing value?
                </h3>

                <div className="w-full bg-[#0e0626] border-2 border-purple-400/40 rounded-2xl p-2.5 flex flex-col shadow-inner">
                  <textarea
                    rows="2"
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="Dear Vex, when a value is missing, I use opposite operations like..."
                    className="w-full bg-transparent text-sm sm:text-base font-bold text-white placeholder-slate-400 outline-none resize-none font-sans"
                  />
                  <div className="text-xs font-black text-slate-300 text-right mt-0.5">
                    {charCount} / {minLength} min characters
                  </div>
                </div>
              </div>
            </div>

            <button
              disabled={charCount < minLength}
              onClick={handleSubmit}
              className="btn-gold font-display font-black text-sm sm:text-base px-8 py-2.5 rounded-full shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              Complete Detective Mission! 🎖️
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CelebrationScreen({ xp = 0, stars = 0, bestStreak = 0, onRestart }) {
  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden select-none z-20 bg-[#0c0424]">
      <FloatingSymbols />
      <ConfettiBurst />

      <div className="w-full max-w-md glass-card flex flex-col items-center text-center fade-in-up z-30 my-auto py-6 px-6 border-2 border-amber-400/50 rounded-3xl bg-[#160a36]/95 shadow-2xl">
        <span className="text-6xl mb-2 animate-bounce">🎖️🦊</span>

        <div className="bg-[#1c0d38] border border-amber-400/40 text-amber-300 text-xs font-bold px-4 py-1 rounded-full mb-2">
          Grade 6 Math: Missing Values Mastered!
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl text-white mb-2">
          Mystery Value Master!
        </h1>

        <p className="text-slate-300 text-xs sm:text-sm mb-4 leading-relaxed font-extrabold">
          Awesome work! You mastered the Balance Trick, inverse operations, Rocket Speed × Time fact families, market stall profit balancing, and ratio tables!
        </p>

        <div className="grid grid-cols-3 gap-2.5 w-full mb-5">
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">TOTAL XP</span>
            <span className="font-display font-black text-xl text-amber-300">{xp}</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">STARS</span>
            <span className="font-display font-black text-xl text-amber-300">{stars} / 30</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 font-bold block">BEST STREAK</span>
            <span className="font-display font-black text-xl text-amber-300">{bestStreak}</span>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="btn-gold font-display font-black text-base py-3 px-8 rounded-full shadow-xl hover:scale-105 transition cursor-pointer"
        >
          Investigate Again 🚀
        </button>
      </div>
    </div>
  );
}

export default ReflectPhase;
