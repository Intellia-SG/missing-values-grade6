// src/features/story/StoryPhase.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CharacterDialogue from './CharacterDialogue.jsx';
import Button from '../../components/Button.jsx';
import { STORY_SLIDES } from './storyScripts/slides.js';
import { storyNarrations } from '../../utils/narration.js';

// ── Import story images directly so Vite resolves them from src/assets/story/ ──
import story1 from '../../assets/story/1.png';
import story2 from '../../assets/story/2.png';
import story3 from '../../assets/story/3.png';
import story4 from '../../assets/story/4.png';

const SLIDE_IMAGES = [story1, story2, story3, story4];

const CHAR_DIALOGUE = [
  "Let's help Maya and Zayn! 🕵️",
  'Subtract what you know from the total! ➗',
  'Shopping, rockets, or market stalls — same balance trick! 🧩',
  'Your turn now! 🔍',
];

// Per-slide image with graceful error fallback
function SlideImage({ src, alt }) {
  const [errored, setErrored] = useState(false);

  // Reset error state whenever the src changes (slide navigation)
  useEffect(() => { setErrored(false); }, [src]);

  if (errored) {
    return (
      <div className="story-image-placeholder">
        <span className="story-image-placeholder-icon">🖼️</span>
        <span>Image coming soon</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: 'var(--radius-md)' }}
      onError={() => setErrored(true)}
    />
  );
}

export default function StoryPhase({ onComplete, playNarration, stop }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection]       = useState(1);
  // Track the slide that triggered the most recent narration call
  // so the cleanup knows whether to stop (avoids cancelling a narration
  // that belongs to a different phase transition handled by App.jsx).
  const narrationSlideRef = useRef(-1);

  const total  = STORY_SLIDES.length;
  const slide  = STORY_SLIDES[currentSlide];
  const isLast = currentSlide === total - 1;
  const progress = ((currentSlide + 1) / total) * 100;

  // ── Fire narration on every slide visit ──────────────────────────────────
  useEffect(() => {
    const seg = storyNarrations.missingValues[currentSlide];
    if (seg) {
      narrationSlideRef.current = currentSlide;
      // ⚠️  Wrap single segment in array — narrate() iterates over segments.length
      playNarration?.([seg]);
    }

    return () => {
      // Stop when slide changes or component unmounts
      stop?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlide]);

  // ── Navigation ───────────────────────────────────────────────────────────
  const goTo = (idx) => {
    stop?.();
    setDirection(idx > currentSlide ? 1 : -1);
    setCurrentSlide(idx);
  };

  const goNext = () => (isLast ? onComplete?.() : goTo(currentSlide + 1));
  const goBack = () => currentSlide > 0 && goTo(currentSlide - 1);

  return (
    <div className="story-screen">
      <div className="story-card glass-card">

        {/* ── Progress bar + slide counter at top ── */}
        <div className="story-progress-header">
          <div className="story-progress-bar-track">
            <motion.div
              className="story-progress-bar-fill"
              initial={false}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </div>
          <span className="story-slide-counter">
            {currentSlide + 1} / {total}
          </span>
        </div>

        {/* ── Main content area: side-by-side layout ── */}
        <div className="story-main-layout">
          {/* ── Left: Slide image ── */}
          <div className="story-image-side">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentSlide}
                custom={direction}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1, transition: { duration: 0.3 } }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
                style={{ width: '100%', height: '100%' }}
              >
                <SlideImage src={SLIDE_IMAGES[currentSlide]} alt={slide.title} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── Right: Text content ── */}
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide}
              custom={direction}
              initial={{ opacity: 0, x: direction * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -direction * 28 }}
              transition={{ duration: 0.28 }}
              className="story-content"
            >
              <h2 className="story-title">{slide.title}</h2>
              <p className="story-body">{slide.text}</p>
              {slide.highlight && <div className="story-highlight">{slide.highlight}</div>}
              {slide.answer    && <p className="story-answer">💡 {slide.answer}</p>}
              <CharacterDialogue slideIndex={currentSlide} text={CHAR_DIALOGUE[currentSlide]} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Navigation bar ── */}
        <div className="story-nav">
          <Button variant="outline" size="sm" onClick={goBack} disabled={currentSlide === 0}>
            ← Back
          </Button>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div className="story-dots">
              {STORY_SLIDES.map((_, i) => (
                <button
                  key={i}
                  className={`story-dot ${i === currentSlide ? 'active' : ''}`}
                  onClick={() => goTo(i)}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <Button variant="primary" size="sm" onClick={goNext}>
            {isLast ? 'Simulate! 🧪' : 'Next →'}
          </Button>
        </div>

      </div>
    </div>
  );
}
