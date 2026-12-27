// src/components/quiz/QuestionRenderer.jsx
import React from 'react';
import ValueBondDiagram from '../ValueBondDiagram.jsx';
import RatioTableDiagram from '../RatioTableDiagram.jsx';
import CompareMeansDiagram from '../CompareMeansDiagram.jsx';
import { playClickSound } from '../../utils/audio.js';

const TYPE_LABELS = {
  solve_one_step_equation: 'Solve for the Unknown',
  missing_addend_subtrahend: 'Find the Missing Part',
  rate_quantity_total: 'Rate × Quantity = Total',
  missing_value_ratio_table: 'Ratio Table Scaling',
  missing_value_after_change: 'Missing Value After Change',
  compare_missing_values: 'Compare Missing Values',
  effect_on_missing_value: 'Balance Effect',
  true_false_missing_value: 'True or False',
  word_problem_missing_value: 'Word Problem',
  interpret_missing_value: 'Interpret Missing Value',
};

export function QuestionRenderer({
  question,
  selectedOption = null,
  onSelectOption,
  showHints = false,
  hintLevel = 0,
  onUseHint,
  disabled = false
}) {
  if (!question) return null;

  const hasDiagram =
    question.visual === 'value_bond' ||
    question.visual === 'ratio_table' ||
    question.visual === 'compare_means';

  const topicLabel = TYPE_LABELS[question.type] || question.type?.replace(/_/g, ' ') || 'Missing Values';

  return (
    <div className="w-full flex flex-col items-center gap-2 sm:gap-2.5 max-w-3xl my-auto">
      {/* Concept Tag Pill */}
      <div className="inline-flex items-center gap-2 bg-[#2a1752] border border-purple-400/40 px-3.5 py-1 rounded-full text-purple-200 text-xs font-bold uppercase tracking-wider shrink-0">
        <span>🧩</span>
        <span>{topicLabel}</span>
      </div>

      {/* Main Question Text */}
      <h3 className="font-display font-black text-base sm:text-lg md:text-xl text-white text-center leading-snug max-w-3xl shrink-0 px-2">
        {question.questionText}
      </h3>

      {/* Visual Aid */}
      {hasDiagram && (
        <div className="w-full max-w-md bg-[#120726]/90 border-2 border-purple-400/35 rounded-2xl p-2 flex items-center justify-center shadow-xl shrink-0">
          {question.visual === 'value_bond' && <ValueBondDiagram {...question.bond} animated />}
          {question.visual === 'ratio_table' && <RatioTableDiagram {...question.ratioTable} />}
          {question.visual === 'compare_means' && <CompareMeansDiagram {...question.compareMeans} />}
        </div>
      )}

      {/* Hint Banner (Guided Mode) */}
      {hintLevel > 0 && (
        <div className="w-full max-w-2xl bg-amber-950/70 border border-amber-400/60 rounded-xl p-2.5 text-left fade-in-up shrink-0">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase mb-0.5">
            <span>🦊</span>
            <span>Vex’s Clue #{hintLevel}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-100 font-extrabold leading-snug">
            {hintLevel === 1 ? question.hint1 : question.hint2}
          </p>
        </div>
      )}

      {/* Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-2xl shrink-0">
        {question.options.map((opt, idx) => {
          const isSelected = selectedOption === opt;
          return (
            <button
              key={idx}
              disabled={disabled}
              onClick={() => {
                playClickSound();
                onSelectOption(opt);
              }}
              className={`py-2.5 px-4 rounded-2xl border-2 font-display font-black text-sm sm:text-base flex items-center justify-between text-left transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'border-amber-400 bg-[#351b68] text-white shadow-[0_0_18px_rgba(250,204,21,0.5)] scale-[1.02]'
                  : 'border-white/15 bg-[#170b33]/90 text-slate-100 hover:border-amber-400/50 hover:bg-[#201042]'
              } disabled:cursor-not-allowed`}
            >
              <span className="flex-1 font-bold">{opt}</span>
              <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs text-slate-200 ml-2 shrink-0">
                {String.fromCharCode(65 + idx)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hint Trigger */}
      {showHints && hintLevel < 2 && (
        <button
          onClick={onUseHint}
          disabled={disabled}
          className="text-xs sm:text-sm text-amber-300 hover:text-amber-200 font-extrabold flex items-center gap-1.5 underline cursor-pointer mt-0.5 shrink-0"
        >
          <span>💡 Need a hint from Vex? ({2 - hintLevel} remaining)</span>
        </button>
      )}
    </div>
  );
}

export default QuestionRenderer;
