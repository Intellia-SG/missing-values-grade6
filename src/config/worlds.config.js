// src/config/worlds.config.js
// Topic: Missing Values — solving for an unknown number using inverse
// operations, fact families, and ratio-table reasoning (Grade 6, CCSS
// 6.EE.B.5, 6.EE.B.6, 6.EE.B.7, 6.RP.A.3).
export const WORLDS = [
  { id: 0, name: 'Grocery Aisle', emoji: '🛒', accent: '#ff7043',
    description: 'Hunt for missing prices and totals in the aisles',
    boss: { name: 'Checkout Boss', emoji: '🧾', reward: 'Aisle Ace Badge 🛒' } },
  { id: 1, name: 'Sports Arena', emoji: '🏀', accent: '#4caf50',
    description: 'Work out missing ticket deals and game-day totals',
    boss: { name: 'Scoreboard Boss', emoji: '🏆', reward: 'Arena Ace Badge 🏀' } },
  { id: 2, name: 'Bake Shop', emoji: '🧁', accent: '#ec407a',
    description: 'Scale recipes and find missing baking amounts',
    boss: { name: 'Oven Boss', emoji: '🔥', reward: 'Bake Star Badge 🧁' } },
  { id: 3, name: 'Road Trip', emoji: '🚗', accent: '#29b6f6',
    description: 'Find missing speed, distance, and time on the highway',
    boss: { name: 'Highway Boss', emoji: '🛣️', reward: 'Road Star Badge 🚗' } },
  { id: 4, name: 'Theme Park', emoji: '🎢', accent: '#ffd54f',
    description: 'Bundle up ride tickets and find missing totals',
    boss: { name: 'Coaster Boss', emoji: '🎡', reward: 'Park Pro Badge 🎢' } },
  { id: 5, name: 'Movie Night', emoji: '🎬', accent: '#9c27b0',
    description: 'Work out missing combo-deal and concession prices',
    boss: { name: 'Popcorn Boss', emoji: '🍿', reward: 'Movie Star Badge 🎬' } },
  { id: 6, name: 'Pet Store', emoji: '🐾', accent: '#8d6e63',
    description: 'Mix pet-food ratios and find missing bundle costs',
    boss: { name: 'Vet Clinic Boss', emoji: '🩺', reward: 'Pet Pro Badge 🐾' } },
  { id: 7, name: 'Music Fest', emoji: '🎸', accent: '#26c6da',
    description: 'Price merch bundles and find missing travel times',
    boss: { name: 'Backstage Boss', emoji: '🎤', reward: 'Fest Star Badge 🎸' } },
  { id: 8, name: 'Business Bazaar', emoji: '💰', accent: '#66bb6a',
    description: 'Run a market stall — find missing cost, profit & loss',
    boss: { name: 'Market Boss', emoji: '🏪', reward: 'Bazaar Boss Badge 💰' } },
  { id: 9, name: 'Space Center', emoji: '🚀', accent: '#7c5cbf',
    description: 'Find missing fuel, speed, and distance for the launch',
    boss: { name: 'Launch Boss', emoji: '🛰️', reward: 'Space Ace Badge 🚀' } },
];

// ── Practice modes (within each world) ──
export const PRACTICE_MODES = [
  {
    id: 'guided',
    name: 'Guided Practice',
    icon: '🧭',
    desc: '5 questions with hints, no time pressure',
    questionCount: 5,
    hints: true,
    timed: false,
    lives: false,
  },
  {
    id: 'independent',
    name: 'Independent Practice',
    icon: '✍️',
    desc: '10 questions, no hints, full XP',
    questionCount: 10,
    hints: false,
    timed: false,
    lives: false,
  },
  {
    id: 'timed',
    name: 'Timed Challenge',
    icon: '⏱️',
    desc: '8 questions in 60 seconds, bonus XP',
    questionCount: 8,
    hints: false,
    timed: true,
    timeLimit: 60,
    lives: false,
  },
  {
    id: 'boss',
    name: 'Boss Battle',
    icon: '👑',
    desc: '5 questions, 3 lives — defeat the boss!',
    questionCount: 5,
    hints: false,
    timed: false,
    lives: true,
  },
];

// ── Badges ──
export const BADGES = [
  { id: 'first_solve',   name: 'First Solve',       icon: '🏅', desc: 'First correct answer' },
  { id: 'hot_streak',    name: 'Hot Streak',        icon: '🔥', desc: '5 consecutive correct' },
  { id: 'mission_star',  name: 'Mission Star',      icon: '🥈', desc: 'Completed all Simulate missions' },
  { id: 'math_master',   name: 'Missing Value Master', icon: '🥇', desc: '80%+ correct overall' },
  { id: 'perfect_score', name: 'Perfect Score',     icon: '💎', desc: 'A perfect world score' },
  { id: 'boss_slayer',   name: 'Boss Slayer',       icon: '👑', desc: 'Defeated a boss battle' },
  { id: 'full_journey',  name: 'Full Journey',      icon: '🌟', desc: 'Completed every phase' },
];

// ── XP economy ──
export const XP_REWARDS = {
  CORRECT: 10,
  STREAK_BONUS: 15, // on 5+ streak (replaces base)
  STATION_COMPLETE: 20,
  WORLD_COMPLETE: 50,
  BOSS_WIN: 100,
};
