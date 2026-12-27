// src/data/recap.js — Reflect Phase 3-question conceptual debrief (Grade 6 Missing Values)

export const RECAP_QUESTIONS = [
  {
    id: 'recap-1',
    prompt: 'A grocery receipt has 3 items totaling $24. Two items cost $9 and $8. How do you find the smudged missing price?',
    options: [
      { text: 'Subtract the known parts from the total: $24 − $9 − $8 = $7.', correct: true },
      { text: 'Add all the numbers together: $24 + $9 + $8 = $41.', correct: false },
      { text: 'Multiply the two known prices: $9 × $8 = $72.', correct: false },
      { text: 'Divide the total by 2: $24 ÷ 2 = $12.', correct: false }
    ],
    explanation: 'Using the Balance Trick, a missing addend equals the Total minus all known parts: $24 − ($9 + $8) = $7.'
  },
  {
    id: 'recap-2',
    prompt: 'A rocket travels 3,500 miles in 5 hours. Which inverse operation finds its missing speed in miles per hour?',
    options: [
      { text: 'Divide distance by time: 3,500 ÷ 5 = 700 mph.', correct: true },
      { text: 'Multiply distance by time: 3,500 × 5 = 17,500 mph.', correct: false },
      { text: 'Subtract time from distance: 3,500 − 5 = 3,495 mph.', correct: false },
      { text: 'Add distance and time: 3,500 + 5 = 3,505 mph.', correct: false }
    ],
    explanation: 'Since Distance = Speed × Time, division undoes multiplication: Speed = Distance ÷ Time = 3,500 ÷ 5 = 700 mph.'
  },
  {
    id: 'recap-3',
    prompt: 'In a ratio table, 3 cups of juice cost $6. Using the same unit rate, how much do 12 cups of juice cost?',
    options: [
      { text: '$24, because 3 × 4 = 12 cups, so $6 × 4 = $24.', correct: true },
      { text: '$15, because 3 + 9 = 12 cups, so $6 + 9 = $15.', correct: false },
      { text: '$18, because 12 + 6 = 18.', correct: false },
      { text: '$2, because $6 ÷ 3 = $2.', correct: false }
    ],
    explanation: 'Ratio tables scale multiplicatively! Since 3 × 4 = 12, multiply the cost by the same scale factor of 4: $6 × 4 = $24.'
  }
];
