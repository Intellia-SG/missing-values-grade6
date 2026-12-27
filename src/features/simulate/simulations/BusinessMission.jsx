// src/features/simulate/simulations/BusinessMission.jsx
// Station C — Market Stall Manager & Two-Stall Profit Comparison (Grade 6 Missing Values)
import React, { useState, useEffect } from 'react';
import { playClickSound, playCorrectChime, narrate, sounds } from '../../../utils/audio.js';
import { playCorrectNarration, playWrongNarration, simulationCompleteNarration } from '../../../utils/narration.js';

const ROUNDS = [
  {
    id: 0,
    title: 'Lemonade Stand vs. Hot Dog Cart',
    stallA: {
      name: "Maya's Lemonade Stand",
      emoji: '🍋',
      image: '/assets/story/story_c.jpg',
      supplies: 'Lemons $5 + Cups $4 + Ice $3',
      fixedCost: 12,
      targetProfit: 18,
      priceMin: 1,
      priceMax: 8,
      defaultPrice: 2,
      qtyMin: 2,
      qtyMax: 18,
      defaultQty: 8,
      unitName: 'cups'
    },
    stallB: {
      name: "Zayn's Hot Dog Cart",
      emoji: '🌭',
      revenue: 32,
      detail: '8 hot dogs × $4',
      cost: 17,
      profit: 15
    },
    winner: 'A',
    clue: 'To earn $18 profit with $12 fixed cost, Revenue must equal $18 + $12 = $30!'
  },
  {
    id: 1,
    title: 'Bake Sale Booth vs. Smoothie Stand',
    stallA: {
      name: 'Class Bake Sale',
      emoji: '🍪',
      image: '/assets/simulate/market_stall.jpg',
      supplies: 'Flour $7 + Chocolate $8 + Boxes $5',
      fixedCost: 20,
      targetProfit: 25,
      priceMin: 1,
      priceMax: 10,
      defaultPrice: 3,
      qtyMin: 2,
      qtyMax: 20,
      defaultQty: 10,
      unitName: 'cookies'
    },
    stallB: {
      name: 'Tropical Smoothie Stall',
      emoji: '🥤',
      revenue: 48,
      detail: '12 smoothies × $4',
      cost: 18,
      profit: 30
    },
    winner: 'B',
    clue: 'To earn $25 profit with $20 fixed cost, Revenue must equal $25 + $20 = $45!'
  },
  {
    id: 2,
    title: 'Craft Booth vs. Popcorn Stand',
    stallA: {
      name: 'Bracelet Craft Booth',
      emoji: '🎨',
      image: '/assets/simulate/market_stall.jpg',
      supplies: 'Beads $8 + Cord $4 + Display $3',
      fixedCost: 15,
      targetProfit: 35,
      priceMin: 2,
      priceMax: 12,
      defaultPrice: 4,
      qtyMin: 2,
      qtyMax: 20,
      defaultQty: 8,
      unitName: 'bracelets'
    },
    stallB: {
      name: 'Cinema Popcorn Stand',
      emoji: '🍿',
      revenue: 42,
      detail: '14 bags × $3',
      cost: 14,
      profit: 28
    },
    winner: 'A',
    clue: 'To earn $35 profit with $15 fixed cost, Revenue must equal $35 + $15 = $50!'
  }
];

function MiniStepper({ label, value, min, max, prefix = '', suffix = '', onChange, disabled }) {
  return (
    <div className="bg-[#0b041c]/90 border border-white/15 rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2">
      <span className="font-display font-black text-[11px] sm:text-xs text-slate-200 truncate">{label}</span>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={disabled || value <= min}
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-sm flex items-center justify-center cursor-pointer disabled:opacity-35"
        >
          −
        </button>
        <span className="min-w-[54px] text-center font-mono font-black text-xs sm:text-sm text-amber-300">
          {prefix}{value}{suffix}
        </span>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={disabled || value >= max}
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-sm flex items-center justify-center cursor-pointer disabled:opacity-35"
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function BusinessMission({ onComplete, onNextStation, isLastStation, audioEnabled = true }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [price, setPrice] = useState(ROUNDS[0].stallA.defaultPrice);
  const [qty, setQty] = useState(ROUNDS[0].stallA.defaultQty);
  const [step1Done, setStep1Done] = useState(false);
  const [pickedWinner, setPickedWinner] = useState(null);
  const [roundDone, setRoundDone] = useState(false);
  const [missionFinished, setMissionFinished] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [score, setScore] = useState(0);

  const round = ROUNDS[roundIdx];
  const { stallA, stallB } = round;

  const revenueA = price * qty;
  const profitA = revenueA - stallA.fixedCost;
  const targetRev = stallA.targetProfit + stallA.fixedCost;
  const isProfitExact = profitA === stallA.targetProfit;

  useEffect(() => {
    setPrice(round.stallA.defaultPrice);
    setQty(round.stallA.defaultQty);
    setStep1Done(false);
    setPickedWinner(null);
    setRoundDone(false);
    setFeedbackMsg(null);
  }, [roundIdx, round]);

  const handleCheckProfit = () => {
    if (step1Done) return;
    if (isProfitExact) {
      playCorrectChime();
      setStep1Done(true);
      setFeedbackMsg({
        ok: true,
        text: `Great! ${stallA.name} made $${profitA} profit. Now compare Stall A vs Stall B below!`
      });
      if (audioEnabled) narrate(playCorrectNarration(roundIdx), true);
    } else {
      sounds.wrong();
      setFeedbackMsg({
        ok: false,
        text:
          profitA < stallA.targetProfit
            ? `Profit is $${profitA} (need $${stallA.targetProfit}). Hint: ${round.clue}`
            : `Profit is $${profitA} (too high — need $${stallA.targetProfit}). Lower price or quantity!`
      });
      if (audioEnabled) narrate(playWrongNarration(roundIdx), true);
    }
  };

  const handlePickWinner = (choice) => {
    if (!step1Done || roundDone) return;
    playClickSound();
    setPickedWinner(choice);
    if (choice === round.winner) {
      playCorrectChime();
      setRoundDone(true);
      setScore((s) => s + 1);
      const winProfit = choice === 'A' ? profitA : stallB.profit;
      const loseProfit = choice === 'A' ? stallB.profit : profitA;
      setFeedbackMsg({
        ok: true,
        text: `Correct! Stall ${choice} wins with $${winProfit} profit vs $${loseProfit} (+$${winProfit - loseProfit} more)!`
      });
      if (audioEnabled) {
        if (roundIdx === ROUNDS.length - 1) {
          narrate(simulationCompleteNarration(2), true);
        } else {
          narrate(playCorrectNarration(roundIdx + 1), true);
        }
      }
    } else {
      sounds.wrong();
      setFeedbackMsg({
        ok: false,
        text: `Compare carefully: ${stallA.name} made $${profitA} profit, while ${stallB.name} made $${stallB.profit} profit.`
      });
      if (audioEnabled) narrate(playWrongNarration(roundIdx), true);
    }
  };

  const handleNext = () => {
    playClickSound();
    if (roundIdx < ROUNDS.length - 1) {
      setRoundIdx((i) => i + 1);
    } else {
      onComplete?.(score);
      if (isLastStation) {
        setMissionFinished(true);
        setFeedbackMsg({ ok: true, text: '🎉 Station C Complete! Ready for the Play Worlds!' });
      } else {
        onNextStation?.();
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-hidden">
      {/* Top Scenario Banner */}
      <div className="bg-[#120728]/95 border border-amber-400/35 rounded-2xl px-3 py-2 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <span className="font-display font-black text-xs sm:text-sm text-amber-300 mr-2">
            {stallA.emoji} {round.title}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-200 font-semibold">
            Step 1: Hit Stall A’s exact profit target (${stallA.targetProfit}). Step 2: Compare both stalls!
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0 font-display font-black text-xs bg-amber-400/15 border border-amber-400/40 px-2.5 py-1 rounded-full text-amber-300">
          <span>Bazaar {roundIdx + 1}/{ROUNDS.length}</span>
          <span>⭐ {score}</span>
        </div>
      </div>

      {/* Main 2-Column Bazaar View */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0 overflow-hidden">
        {/* Left: Stall Artwork + Supply Receipt (4 cols) */}
        <div className="md:col-span-4 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2 flex flex-col justify-between gap-2 min-h-0 overflow-hidden">
          <div className="relative rounded-xl overflow-hidden border border-white/15 flex-1 min-h-[100px] bg-black/40">
            <img
              src={stallA.image}
              alt={stallA.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-1.5 left-1.5 right-1.5 bg-black/75 backdrop-blur-sm rounded-lg px-2 py-1 text-[10px] font-bold text-amber-200 border border-amber-400/30">
              🧾 Supplies: {stallA.supplies} = ${stallA.fixedCost}
            </div>
          </div>

          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2 text-[11px] text-slate-200 font-semibold leading-snug shrink-0">
            <span className="text-cyan-300 font-black block">💡 Missing Revenue Formula:</span>
            <span>Target Revenue = Profit (${stallA.targetProfit}) + Cost (${stallA.fixedCost}) = <strong className="text-amber-300">${targetRev}</strong></span>
          </div>
        </div>

        {/* Right: Step 1 Pricing Controls + Step 2 Stall Comparison (8 cols) */}
        <div className="md:col-span-8 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between gap-2 min-h-0 overflow-hidden">
          {/* Live Ledger */}
          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="bg-white/5 border border-white/15 rounded-xl p-1.5 text-center">
              <span className="text-[10px] text-slate-300 font-bold block">💵 Revenue (${price}×{qty})</span>
              <span className="font-mono font-black text-base text-white">${revenueA}</span>
            </div>
            <div className="bg-rose-950/40 border border-rose-400/30 rounded-xl p-1.5 text-center">
              <span className="text-[10px] text-slate-300 font-bold block">🧾 Fixed Cost</span>
              <span className="font-mono font-black text-base text-rose-300">−${stallA.fixedCost}</span>
            </div>
            <div className={`border rounded-xl p-1.5 text-center ${
              isProfitExact ? 'bg-emerald-950/50 border-emerald-400' : 'bg-amber-950/30 border-amber-400/40'
            }`}>
              <span className="text-[10px] text-slate-300 font-bold block">🏆 Profit (Goal: ${stallA.targetProfit})</span>
              <span className={`font-mono font-black text-base ${
                isProfitExact ? 'text-emerald-300' : profitA < 0 ? 'text-rose-400' : 'text-amber-300'
              }`}>
                ${profitA} {isProfitExact ? '✓' : ''}
              </span>
            </div>
          </div>

          {/* Step 1 Steppers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
            <MiniStepper
              label="Price per Item"
              value={price}
              min={stallA.priceMin}
              max={stallA.priceMax}
              prefix="$"
              onChange={(v) => {
                playClickSound();
                setFeedbackMsg(null);
                setPrice(v);
              }}
              disabled={step1Done}
            />
            <MiniStepper
              label={`Qty (${stallA.unitName})`}
              value={qty}
              min={stallA.qtyMin}
              max={stallA.qtyMax}
              onChange={(v) => {
                playClickSound();
                setFeedbackMsg(null);
                setQty(v);
              }}
              disabled={step1Done}
            />
          </div>

          {/* Step 2: Compare Two Market Stalls */}
          <div className={`rounded-xl border p-2 flex flex-col gap-1.5 transition-all ${
            step1Done ? 'bg-[#1a0e42] border-cyan-400/50' : 'bg-black/25 border-white/10 opacity-60'
          }`}>
            <div className="flex items-center justify-between text-[11px] font-display font-black">
              <span className="text-cyan-300">
                Step 2: Which market stall made the BIGGER profit?
              </span>
              {!step1Done && <span className="text-slate-400">🔒 Complete Step 1 first</span>}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                disabled={!step1Done || roundDone}
                onClick={() => handlePickWinner('A')}
                className={`p-2 rounded-xl border-2 text-left transition cursor-pointer disabled:cursor-not-allowed ${
                  pickedWinner === 'A'
                    ? round.winner === 'A'
                      ? 'border-emerald-400 bg-emerald-950/70'
                      : 'border-rose-400 bg-rose-950/70'
                    : 'border-white/15 bg-white/5 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between font-display font-black text-xs text-white">
                  <span>{stallA.emoji} {stallA.name}</span>
                  <span className="text-amber-300">${profitA}</span>
                </div>
                <span className="text-[10px] text-slate-300 block">
                  Rev ${revenueA} − Cost ${stallA.fixedCost}
                </span>
              </button>

              <button
                disabled={!step1Done || roundDone}
                onClick={() => handlePickWinner('B')}
                className={`p-2 rounded-xl border-2 text-left transition cursor-pointer disabled:cursor-not-allowed ${
                  pickedWinner === 'B'
                    ? round.winner === 'B'
                      ? 'border-emerald-400 bg-emerald-950/70'
                      : 'border-rose-400 bg-rose-950/70'
                    : 'border-white/15 bg-white/5 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between font-display font-black text-xs text-white">
                  <span>{stallB.emoji} {stallB.name}</span>
                  <span className="text-amber-300">${stallB.profit}</span>
                </div>
                <span className="text-[10px] text-slate-300 block">
                  {stallB.detail} = ${stallB.revenue} − Cost ${stallB.cost}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl px-3 py-2 flex items-center justify-between gap-3 shrink-0">
        <span className={`text-xs font-extrabold ${feedbackMsg ? (feedbackMsg.ok ? 'text-emerald-300' : 'text-rose-300') : 'text-slate-300'}`}>
          {feedbackMsg
            ? feedbackMsg.text
            : !step1Done
            ? `Adjust Price & Qty until Stall A's Profit = $${stallA.targetProfit}.`
            : 'Tap Stall A or Stall B above to pick the bigger profit!'}
        </span>

        {!step1Done ? (
          <button
            onClick={handleCheckProfit}
            className="btn-gold font-display font-black text-xs sm:text-sm py-1.5 px-5 rounded-full cursor-pointer shrink-0"
          >
            {isProfitExact ? '✓ Lock Stall A Plan!' : 'Check Profit'}
          </button>
        ) : missionFinished ? (
          <button
            onClick={() => onNextStation?.()}
            className="btn-gold font-display font-black text-xs sm:text-sm py-1.5 px-5 rounded-full cursor-pointer shrink-0"
          >
            Go to Play Phase! →
          </button>
        ) : roundDone ? (
          <button
            onClick={handleNext}
            className="btn-gold font-display font-black text-xs sm:text-sm py-1.5 px-5 rounded-full cursor-pointer shrink-0"
          >
            {roundIdx === ROUNDS.length - 1 ? 'Complete Station C ✓' : 'Next Stall →'}
          </button>
        ) : (
          <span className="text-xs font-bold text-amber-300 shrink-0">👆 Select Stall A or B</span>
        )}
      </div>
    </div>
  );
}
