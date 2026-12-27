// src/features/practice/PlayPhase.jsx
import React, { useState, useEffect, useRef } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { KingdomMap } from '../../components/gamification/KingdomMap.jsx';
import { QuestionRenderer } from '../../components/quiz/QuestionRenderer.jsx';
import { BossBattleModal } from '../../components/quiz/BossBattleModal.jsx';
import { FeedbackOverlay } from '../../components/shared/FeedbackOverlay.jsx';
import { BadgesModal } from '../../components/gamification/BadgesModal.jsx';
import { WORLDS, PRACTICE_MODES } from '../../config/worlds.config.js';
import { generateModeQuestions } from '../../core/questions/questionFactory.js';
import { calcStarsNormalised, calcXP } from '../../utils/scoring.js';
import { checkBadges } from '../../utils/badgeEngine.js';
import { narrate, stopNarration, playClickSound, playCorrectChime, sounds } from '../../utils/audio.js';
import {
  playCorrectNarration,
  playWrongNarration,
  bossBattleNarration,
  bossWinNarration
} from '../../utils/narration.js';

export function PlayPhase({
  muted = false,
  xp = 0,
  streak = 0,
  bestStreak = 0,
  badges = [],
  worldResults = Array(10).fill(null),
  totalCorrect = 0,
  totalAnswered = 0,
  bossesDefeated = 0,
  simCompleted = [false, false, false],
  onUpdateScore,
  onGoReflect
}) {
  const [selectedMode, setSelectedMode] = useState('independent');
  const [activeWorld, setActiveWorld] = useState(null);
  const [pendingBossWorld, setPendingBossWorld] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [correctInSession, setCorrectInSession] = useState(0);
  const [showBadgesModal, setShowBadgesModal] = useState(false);

  const timerRef = useRef(null);

  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const allWorldsCompleted = worldResults.every((r) => r != null && r > 0);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      stopNarration();
    };
  }, []);

  // Per-question timer for Timed Challenge
  useEffect(() => {
    clearInterval(timerRef.current);
    if (activeWorld !== null && selectedMode === 'timed' && !feedback) {
      setTimeLeft(60);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [activeWorld, selectedMode, qIdx, feedback]);

  // Trigger timeout feedback cleanly when timer reaches 0
  useEffect(() => {
    if (activeWorld !== null && selectedMode === 'timed' && timeLeft === 0 && !feedback && selectedOption === null) {
      const q = questions[qIdx];
      if (!q) return;
      sounds.wrong();
      onUpdateScore?.({ xpDelta: 0, isCorrect: false, newBadges: [] });
      setFeedback({
        status: 'wrong',
        title: 'Time’s Up! ⏱️',
        explanation: `60 seconds expired. ${q.explanation}`,
        xpGained: 0,
        badge: null
      });
    }
  }, [timeLeft, activeWorld, selectedMode, feedback, selectedOption, questions, qIdx, onUpdateScore]);

  const launchWorldSession = (worldIdx, modeId = selectedMode) => {
    const modeConfig = PRACTICE_MODES.find((m) => m.id === modeId) || PRACTICE_MODES[1];
    const sessionQuestions = generateModeQuestions(worldIdx, modeConfig.questionCount, {
      excludeHard: modeId === 'guided'
    });

    setQuestions(sessionQuestions);
    setQIdx(0);
    setSelectedOption(null);
    setFeedback(null);
    setHintLevel(0);
    setCorrectInSession(0);
    setTimeLeft(60);
    setLives(3);
    setActiveWorld(worldIdx);

    if (modeId === 'boss' && !muted) {
      narrate(bossBattleNarration(), true);
    }
  };

  const handleWorldClick = (worldIdx) => {
    playClickSound();
    if (selectedMode === 'boss') {
      setPendingBossWorld(worldIdx);
    } else {
      launchWorldSession(worldIdx, selectedMode);
    }
  };

  const handleOptionSelect = (opt) => {
    if (selectedOption !== null || feedback !== null) return;
    setSelectedOption(opt);

    const q = questions[qIdx];
    const isCorrect = opt === q.correctAnswer;

    if (isCorrect) {
      playCorrectChime();
      const nextCorrect = correctInSession + 1;
      setCorrectInSession(nextCorrect);
      const earnedXP = calcXP({ attempts: 1, hintsUsed: hintLevel, streak: streak + 1 });

      if (!muted) {
        narrate(playCorrectNarration(nextCorrect - 1), true);
      }

      const nextBadges = checkBadges({
        totalCorrect: totalCorrect + 1,
        totalAnswered: totalAnswered + 1,
        streak: streak + 1,
        bestStreak: Math.max(bestStreak, streak + 1),
        simCompleted,
        worldResults,
        bossesDefeated,
        journeyComplete: false,
        badges
      });

      onUpdateScore?.({
        xpDelta: earnedXP,
        isCorrect: true,
        newBadges: nextBadges.map((b) => b.id)
      });

      setFeedback({
        status: 'correct',
        title: 'Spot On! 🎯',
        explanation: q.explanation,
        xpGained: earnedXP,
        badge: nextBadges.length > 0 ? nextBadges[0] : null
      });
    } else {
      sounds.wrong();
      let nextLives = lives;
      if (selectedMode === 'boss') {
        nextLives = lives - 1;
        setLives(nextLives);
      }

      if (!muted) {
        narrate(playWrongNarration(qIdx), true);
      }

      onUpdateScore?.({
        xpDelta: 0,
        isCorrect: false,
        newBadges: []
      });

      setFeedback({
        status: 'wrong',
        title: nextLives <= 0 && selectedMode === 'boss' ? 'Out of Squad Lives!' : 'Not Quite! 🔍',
        explanation: q.explanation,
        xpGained: 0,
        badge: null
      });
    }
  };

  const finishQuizSession = (correctCount) => {
    clearInterval(timerRef.current);
    const totalQ = questions.length;
    const starsEarned = calcStarsNormalised(correctCount, totalQ);
    const bossWon = selectedMode === 'boss' && lives > 0 && starsEarned >= 1;

    if (!muted && bossWon) {
      narrate(bossWinNarration(), true);
    }

    onUpdateScore?.({
      worldIdx: activeWorld,
      stars: starsEarned,
      bossWon
    });

    setActiveWorld(null);
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    setSelectedOption(null);
    setHintLevel(0);

    if (selectedMode === 'boss' && lives <= 0) {
      finishQuizSession(correctInSession);
      return;
    }

    if (qIdx < questions.length - 1) {
      setQIdx((i) => i + 1);
    } else {
      finishQuizSession(correctInSession);
    }
  };

  const handleUseHint = () => {
    playClickSound();
    if (hintLevel < 2) {
      setHintLevel((h) => h + 1);
    }
  };

  const currentQ = questions[qIdx];

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-6xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] h-full glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-7 overflow-hidden bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl shadow-2xl backdrop-blur-md">
        <div className="phase-band phase-band--play w-24 h-1.5 bg-emerald-400 rounded-full mb-2 shadow-[0_0_18px_rgba(52,211,153,0.85)] shrink-0" />

        {/* VIEW 1: WORLD SELECTION & MODES */}
        {activeWorld === null && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-hidden">
            <div className="w-full flex items-center justify-between mb-2.5 shrink-0 gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl sm:text-3xl">🎮</span>
                <div className="text-left">
                  <h2 className="font-display text-emerald-200 text-lg sm:text-2xl font-black leading-tight">
                    Play Detective Worlds
                  </h2>
                  <span className="text-[11px] sm:text-xs font-extrabold text-emerald-300">
                    10 Real-World Math Zones · 100 Missing-Value Challenges
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    playClickSound();
                    setShowBadgesModal(true);
                  }}
                  className="bg-[#14082c]/90 border border-purple-400/40 rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-md cursor-pointer hover:border-amber-400 transition"
                >
                  <span className="text-sm">🎖️</span>
                  <span className="font-display font-black text-white text-xs">
                    {badges.length} Badges
                  </span>
                </button>

                <div className="bg-[#14082c]/90 border border-emerald-400/40 rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-md">
                  <span className="text-amber-400 text-sm">⭐</span>
                  <span className="font-display font-black text-white text-xs">
                    {totalStars} / 30
                  </span>
                </div>

                <div className="hidden sm:flex bg-[#14082c]/90 border border-amber-400/40 rounded-full px-3 py-1.5 items-center gap-1.5 shadow-md">
                  <span className="text-amber-400 text-sm">✨</span>
                  <span className="font-display font-black text-white text-xs">{xp} XP</span>
                </div>

                {(allWorldsCompleted || totalStars > 0) && (
                  <button
                    onClick={onGoReflect}
                    className="btn-gold text-xs font-black px-4 py-1.5 shadow-lg cursor-pointer"
                  >
                    Reflect 📝
                  </button>
                )}
              </div>
            </div>

            {/* 4 Mode Selector Tabs */}
            <div className="w-full max-w-2xl bg-[#120726]/80 border border-white/10 rounded-2xl p-1.5 mb-2.5 flex items-center justify-center gap-1.5 shrink-0">
              {PRACTICE_MODES.map((m) => {
                const isActive = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      playClickSound();
                      setSelectedMode(m.id);
                    }}
                    className={`flex-1 py-1.5 px-2 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950 shadow-md font-black scale-[1.02]'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{m.icon}</span>
                    <span className="truncate">{m.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 10 Worlds Grid */}
            <div className="w-full flex-1 min-h-0 overflow-y-auto pr-1">
              <KingdomMap worldResults={worldResults} onSelectWorld={handleWorldClick} />
            </div>
          </div>
        )}

        {/* VIEW 2: ACTIVE QUESTION SESSION */}
        {activeWorld !== null && currentQ && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-y-auto overflow-x-hidden justify-between">
            <div className="w-full max-w-4xl flex items-center justify-between border-b border-white/10 pb-2 mb-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    clearInterval(timerRef.current);
                    setActiveWorld(null);
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full transition cursor-pointer"
                >
                  ← Map
                </button>
                <div className="flex items-baseline gap-1.5 text-left">
                  <span className="font-display font-black text-sm sm:text-base text-white">
                    {WORLDS[activeWorld].emoji} {WORLDS[activeWorld].name}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">
                    ({PRACTICE_MODES.find((m) => m.id === selectedMode)?.name})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedMode === 'boss' && (
                  <div className="flex items-center gap-1 bg-rose-950/70 border border-rose-400/40 px-2.5 py-0.5 rounded-full text-rose-300 text-xs font-bold">
                    <span>❤️</span>
                    <span>{lives}</span>
                  </div>
                )}

                {selectedMode === 'timed' && (
                  <div
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-black ${
                      timeLeft <= 10
                        ? 'bg-rose-950/80 border-rose-400 text-rose-300 animate-pulse'
                        : 'bg-white/10 border-white/20 text-amber-300'
                    }`}
                  >
                    <span>⏱️</span>
                    <span>{timeLeft}s</span>
                  </div>
                )}

                <div className="flex items-center gap-1 bg-[#14082c]/90 border border-amber-400/40 px-2.5 py-0.5 rounded-full text-xs font-black text-amber-300">
                  <span>🔥</span>
                  <span>{streak}</span>
                </div>

                <div className="bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-xs font-black text-slate-200">
                  Q {qIdx + 1} / {questions.length}
                </div>

                <div className="hidden sm:flex items-center gap-1 bg-[#14082c]/90 border border-purple-400/40 px-2.5 py-0.5 rounded-full text-xs font-black text-purple-200">
                  <span>✨</span>
                  <span>{xp} XP</span>
                </div>
              </div>
            </div>

            <QuestionRenderer
              question={currentQ}
              selectedOption={selectedOption}
              onSelectOption={handleOptionSelect}
              showHints={selectedMode === 'guided'}
              hintLevel={hintLevel}
              onUseHint={handleUseHint}
              disabled={selectedOption !== null}
            />

            {feedback && (
              <FeedbackOverlay
                status={feedback.status}
                title={feedback.title}
                explanation={feedback.explanation}
                xpGained={feedback.xpGained}
                badge={feedback.badge}
                onNext={handleNextQuestion}
                nextLabel={qIdx < questions.length - 1 ? 'Next Challenge →' : 'Finish World ✓'}
              />
            )}
          </div>
        )}

        {pendingBossWorld !== null && (
          <BossBattleModal
            boss={WORLDS[pendingBossWorld].boss}
            worldName={WORLDS[pendingBossWorld].name}
            onClose={() => setPendingBossWorld(null)}
            onStart={() => {
              const target = pendingBossWorld;
              setPendingBossWorld(null);
              launchWorldSession(target, 'boss');
            }}
          />
        )}

        {showBadgesModal && (
          <BadgesModal
            onClose={() => setShowBadgesModal(false)}
            unlockedBadges={badges}
          />
        )}
      </div>
    </div>
  );
}

export default PlayPhase;
