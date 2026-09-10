// src/features/practice/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import ValueBondDiagram from '../../components/ValueBondDiagram.jsx';
import RatioTableDiagram from '../../components/RatioTableDiagram.jsx';
import CompareMeansDiagram from '../../components/CompareMeansDiagram.jsx';

/**
 * Renders a single question card with topic badge, visual aid,
 * question text, option grid, optional hint, and mascot row.
 *
 * Every generator in questionBank.js attaches its own fully-formed
 * diagram-props object (value_bond / ratio_table / compare_means) — this
 * component just hands those straight to the matching diagram. Plain
 * text question types (true/false, word problems, interpret, compare,
 * effect) use visual: 'sentence' and render no diagram at all.
 */
const TYPE_LABELS = {
  solve_one_step_equation: 'Solve for the Unknown',
  missing_addend_subtrahend: 'Find the Missing Part',
  rate_quantity_total: 'Missing Value: Rate × Quantity',
  missing_value_ratio_table: 'Missing Value in a Ratio Table',
  missing_value_after_change: 'Missing Value After a Change',
  compare_missing_values: 'Compare Missing Values',
  effect_on_missing_value: 'Effect on the Missing Value',
  true_false_missing_value: 'True or False',
  word_problem_missing_value: 'Word Problem',
  interpret_missing_value: 'Interpret the Missing Value',
};

export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
}) {
  const { type, questionText, visual, options, correctAnswer, explanation } = question;

  const topicLabel = TYPE_LABELS[type] || type.replace(/_/g, ' ');

  return (
    <div className="question-card glass-card">
      {/* Topic badge */}
      <div className="topic-badge" style={{ borderColor: `${worldAccent}66`, color: worldAccent }}>
        {topicLabel}
      </div>

      {/* Question text */}
      <p className="question-text">{questionText}</p>

      {/* Visual aid */}
      {visual === 'value_bond' && (
        <div className="question-visual">
          <ValueBondDiagram {...question.bond} animated />
        </div>
      )}
      {visual === 'ratio_table' && (
        <div className="question-visual">
          <RatioTableDiagram {...question.ratioTable} />
        </div>
      )}
      {visual === 'compare_means' && (
        <div className="question-visual">
          <CompareMeansDiagram {...question.compareMeans} />
        </div>
      )}

      {/* Hint */}
      {showHint && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}

      {/* Options */}
      <div className="options-grid">
        {options.map((opt) => {
          let cls = 'option-btn';
          if (confirmed) {
            if (opt === correctAnswer) cls += ' correct';
            else if (opt === selected) cls += ' wrong';
            else cls += ' disabled';
          } else if (selected === opt) {
            cls += ' selected';
          }
          return (
            <button key={opt} className={cls} onClick={() => onSelect(opt)} disabled={confirmed}>
              {opt}
            </button>
          );
        })}
      </div>

      {/* Explanation shown after confirmation */}
      {confirmed && explanation && (
        <div style={{
          marginTop: 14,
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 'var(--radius-md)',
          fontSize: '1rem',
          color: 'rgba(255,255,255,0.8)',
        }}>
          💡 {explanation}
        </div>
      )}

      {/* Mascot */}
      <div className="mascot-container" style={{ marginTop: 16 }}>
        <span className="mascot" aria-hidden="true">🦊</span>
        <div className="speech-bubble">
          {confirmed
            ? selected === correctAnswer
              ? "Brilliant! You found it! 🎉"
              : "Keep trying! You'll find it! 💪"
            : "Use what you know to find what's missing…"}
        </div>
      </div>
    </div>
  );
}
