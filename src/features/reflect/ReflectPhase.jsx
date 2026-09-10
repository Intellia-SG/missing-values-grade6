// src/features/reflect/ReflectPhase.jsx
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProgressRing from '../../components/ProgressRing.jsx';
import Button from '../../components/Button.jsx';
import { getReflectQuestions } from '../../core/questions/questionFactory.js';
import { sounds } from '../../utils/audio.js';

const TAKEAWAYS = [
  { icon: '➗', text: 'Missing addend = Total − the parts you already know.' },
  { icon: '✖️', text: 'Missing factor = Total ÷ the factor you already know (Rate × Quantity = Total).' },
  { icon: '⚖️', text: 'An equation stays balanced only if you do the same operation to both sides.' },
  { icon: '📊', text: 'In a ratio table, multiply or divide both quantities by the same scale factor to find a missing value.' },
  { icon: '🔁', text: 'If the total stays fixed, one part increasing means the missing part must decrease to balance.' },
  { icon: '🧩', text: 'Finding a missing value means using what you DO know to work out what you don\u2019t.' },
];

const CONFIDENCE_OPTIONS = [
  { emoji: '🌟', text: "I'm great at finding missing values!" },
  { emoji: '👍', text: 'I can solve equations and ratio tables!' },
  { emoji: '📚', text: "I'm still learning" },
];

function StarRating({ stars }) {
  return (
    <div className="star-rating" style={{ fontSize: '1.4rem', margin: '6px 0' }}>
      {[0, 1, 2].map(i => <span key={i} className={i < stars ? 'star-filled' : 'star-empty'}>⭐</span>)}
    </div>
  );
}

function ReflectQuestion({ question, onAnswer, answered }) {
  const [sel, setSel] = useState(null);
  const pick = opt => {
    if (answered) return;
    setSel(opt);
    sounds[opt === question.correctAnswer ? 'correct' : 'wrong']();
    setTimeout(() => onAnswer(opt === question.correctAnswer), 280);
  };
  return (
    <div>
      <p className="question-text" style={{ fontSize: '1.15rem', marginBottom: 14 }}>
        {question.questionText}
      </p>
      <div className="options-grid">
        {question.options.map(opt => {
          let cls = 'option-btn';
          if (answered || sel) {
            if (opt === question.correctAnswer) cls += ' correct';
            else if (opt === sel) cls += ' wrong';
            else cls += ' disabled';
          } else if (sel === opt) cls += ' selected';
          return <button key={opt} className={cls} onClick={() => pick(opt)} style={{ textAlign: 'center' }}>{opt}</button>;
        })}
      </div>
    </div>
  );
}

export default function ReflectPhase({ onHome, onRestart }) {
  const [screen, setScreen] = useState('quiz'); // 'quiz' | 'confidence' | 'results'
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [confidence, setConfidence] = useState(null);
  const questions = useMemo(() => getReflectQuestions(5), []);
  const total = questions.length;

  const handleAnswer = ok => {
    const updated = [...answers, ok];
    setAnswers(updated);
    if (qIndex + 1 >= total) { setTimeout(() => setScreen('confidence'), 350); return; }
    setTimeout(() => setQIndex(i => i + 1), 550);
  };

  const handleConfidence = (i) => {
    setConfidence(i);
    sounds.badge();
    setTimeout(() => setScreen('results'), 500);
  };

  const correctCount = answers.filter(Boolean).length;
  const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;

  if (screen === 'quiz') {
    const q = questions[qIndex];
    if (!q) return null;
    return (
      <div className="reflect-screen" style={{ justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 560 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>📓 Reflect Quiz</h2>
            <span style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>{qIndex + 1}/{total}</span>
          </div>
          <div className="progress-bar-track" style={{ marginBottom: 14 }}>
            <div className="progress-bar-fill" style={{ width: `${(qIndex / total) * 100}%` }} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={qIndex} className="reflect-card glass-card"
              initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
              <ReflectQuestion question={q} onAnswer={handleAnswer} answered={answers.length > qIndex} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  if (screen === 'confidence') {
    return (
      <div className="reflect-screen" style={{ justifyContent: 'center' }}>
        <div className="reflect-card glass-card" style={{ width: '100%', maxWidth: 520, textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: 10 }}>💭 How do you feel?</h2>
          <p style={{ fontWeight: 700, marginBottom: 16, fontSize: '1.05rem' }}>How confident do you feel about finding missing values?</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {CONFIDENCE_OPTIONS.map((opt, i) => (
              <button key={i} className={`option-btn${confidence === i ? ' selected' : ''}`}
                onClick={() => handleConfidence(i)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-start', textAlign: 'left' }}>
                <span style={{ fontSize: '1.5rem' }}>{opt.emoji}</span>
                <span>{opt.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Results
  return (
    <div className="reflect-screen">
      <div style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 16 }}>
        {/* Score */}
        <div className="reflect-card glass-card" style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 12 }}>🏁 Quiz Complete!</h2>
          <ProgressRing value={pct} displayValue={`${correctCount}/${total}`} label="Score" size={130} />
          <StarRating stars={stars} />
          <p style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginTop: 6 }}>
            {pct >= 80 ? "Outstanding! You're a Missing Value Master! 🏆" : pct >= 60 ? "Well done! Keep practising! 💪" : "Review the key facts below 📚"}
          </p>
        </div>

        {/* Key takeaways */}
        <div className="reflect-card glass-card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', marginBottom: 12 }}>📌 Key Takeaways</h3>
          <ul className="takeaways-list">
            {TAKEAWAYS.map((t, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                <span className="takeaway-icon">{t.icon}</span><span>{t.text}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Fact box */}
        <div className="conversion-fact-box">
          <span className="mass-value">Use What You Know to Find What You Don't</span>
          <div style={{ fontSize: '0.95rem', marginTop: 4, color: 'rgba(255,255,255,0.65)' }}>
            This same balance trick works for missing addends, missing factors, equations, and ratio tables
          </div>
        </div>

        {/* Badge */}
        <div className="reflect-badge glass-card">
          <span className="reflect-badge-icon">🏆</span>
          <div>
            <div className="reflect-badge-title">What I Learned Today</div>
            <div className="reflect-badge-sub">Missing Values — Equations, Fact Families &amp; Ratio Tables</div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Button variant="outline" size="sm" onClick={onRestart}>🔄 Try Again</Button>
          <Button variant="primary" size="sm" onClick={onHome}>🏠 Home</Button>
        </div>
      </div>
    </div>
  );
}
