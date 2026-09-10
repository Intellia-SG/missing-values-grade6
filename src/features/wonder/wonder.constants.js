// src/features/wonder/wonder.constants.js
export const WONDER_QUESTIONS = [
  {
    emoji: '🛒',
    question: 'Maya bought 3 apples for a total of $6, but the price tag for one apple is smudged. If 2 apples cost $2 and $2, what did the third apple cost?',
    subtext: 'If you know the total and some of the parts, you can always find the part that is missing!',
  },
  {
    emoji: '🧩',
    question: 'If n + 5 = 12, what number does n stand for?',
    subtext: 'Whatever you do to one side of an equation, you must undo it to find the missing number!',
  },
  {
    emoji: '🚀',
    question: 'A rocket travels at 800 miles per hour. If it needs to cover 3200 miles, how many hours will the trip take?',
    subtext: 'Missing time, missing speed, or missing distance — the same fact family solves them all!',
  },
  {
    emoji: '🧁',
    question: 'A recipe needs 2 cups of flour to make 12 cupcakes. How many cups of flour do you need to make 24 cupcakes?',
    subtext: 'Ratio tables scale up (or down) by the same factor on both sides!',
  },
  {
    emoji: '🕵️',
    question: 'Why do detectives — and mathematicians — need to find "missing values" in everyday life?',
    subtext: 'From smudged receipts to rocket launches, knowing how to find an unknown is a superpower!',
  },
];

export const WONDER_REACTIONS = [
  { id: 'wonder', icon: '🤔', label: 'I Wonder!' },
  { id: 'know',   icon: '💡', label: 'I Think I Know!' },
  { id: 'wow',    icon: '😲', label: 'Wow!' },
];
