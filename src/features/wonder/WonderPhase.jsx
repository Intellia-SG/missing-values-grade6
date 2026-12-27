// src/features/wonder/WonderPhase.jsx
import React, { useState, useEffect } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import ValueBondDiagram from '../../components/ValueBondDiagram.jsx';
import { WONDER_QUESTIONS, WONDER_REACTIONS } from './wonder.constants.js';
import { narrate, stopNarration, playClickSound } from '../../utils/audio.js';
import { wonderHookNarration } from '../../utils/narration.js';

export function WonderPhase({ muted = false, onNext }) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [reaction, setReaction] = useState(null);

  const wonder = WONDER_QUESTIONS[questionIdx];

  useEffect(() => {
    if (!muted) {
      narrate(wonderHookNarration(wonder), true);
    }
    return () => stopNarration();
  }, [questionIdx, muted, wonder]);

  const handleCycleWonder = () => {
    playClickSound();
    setReaction(null);
    setQuestionIdx((i) => (i + 1) % WONDER_QUESTIONS.length);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-16px)] overflow-y-auto overflow-x-hidden justify-between gap-2">
        {/* Glowing Phase Band */}
        <div className="phase-band phase-band--wonder w-24 h-1.5 bg-purple-400 rounded-full shadow-[0_0_16px_rgba(192,132,252,0.8)] shrink-0" />

        <div className="w-full flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl">{wonder.emoji}</span>
            <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
              Phase 1: Wonder &amp; Curiosity
            </span>
          </div>
          <button
            onClick={handleCycleWonder}
            className="text-xs font-bold text-amber-300 hover:text-amber-200 bg-white/5 hover:bg-white/10 border border-amber-400/30 px-3 py-1 rounded-full transition cursor-pointer"
          >
            🔄 Another Mystery ({questionIdx + 1}/{WONDER_QUESTIONS.length})
          </button>
        </div>

        <h2 className="font-display font-black text-lg sm:text-xl md:text-2xl text-purple-100 max-w-2xl leading-snug shrink-0">
          {wonder.question}
        </h2>

        {/* Feature Visual Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-2.5 sm:p-3 flex flex-col sm:flex-row items-center justify-center gap-3 shadow-xl shrink-0">
          <div className="w-44 sm:w-48 shrink-0 flex items-center justify-center">
            <ValueBondDiagram
              topLabel={questionIdx === 2 ? '3200 mi' : questionIdx === 1 ? 'Sum (12)' : 'Total ($6)'}
              topValue={questionIdx === 2 ? '3200' : questionIdx === 1 ? '12' : '$6'}
              legs={
                questionIdx === 2
                  ? [
                      { slot: 's', label: 'Speed', value: '800' },
                      { slot: 't', label: 'Hours', value: '?' }
                    ]
                  : questionIdx === 1
                  ? [
                      { slot: 'n', label: 'n', value: '?' },
                      { slot: 'k', label: 'Known', value: '5' }
                    ]
                  : [
                      { slot: 'a', label: 'Apple 1', value: '$2' },
                      { slot: 'b', label: 'Apple 2', value: '$2' },
                      { slot: 'c', label: 'Apple 3', value: '?' }
                    ]
              }
              missing={questionIdx === 2 ? 't' : questionIdx === 1 ? 'n' : 'c'}
              animated
            />
          </div>

          <div className="flex-1 flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
            <p className="text-slate-200 text-xs sm:text-sm leading-relaxed font-semibold">
              {wonder.subtext}
            </p>

            {/* Reaction Buttons */}
            <div className="grid grid-cols-3 gap-2 w-full" role="group" aria-label="How are you feeling about this?">
              {WONDER_REACTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setReaction(r.id);
                  }}
                  aria-pressed={reaction === r.id}
                  className={`py-2 px-2 rounded-xl border-2 flex flex-col items-center gap-0.5 cursor-pointer transition font-display ${
                    reaction === r.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200 shadow-[0_0_14px_rgba(250,204,21,0.35)]'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:border-amber-400/50'
                  }`}
                >
                  <span className="text-lg sm:text-xl">{r.icon}</span>
                  <span className="text-[11px] sm:text-xs font-extrabold">{r.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mascot Thinking Bubble */}
        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-3.5 py-1.5 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-base shrink-0">
            🦊
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            “Whatever’s hidden, we can find it — use what you know to uncover what you don’t!”
          </p>
        </div>

        <button
          onClick={onNext}
          className="btn-gold text-xs sm:text-sm md:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Discover the 3 Mysteries</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

export default WonderPhase;
