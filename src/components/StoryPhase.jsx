import { useState, useEffect, useCallback } from 'react';
import { narrate } from '../utils/audio';
import { getStoryNarration } from '../utils/narration';
const STORY_SLIDES = [
  {
    image: '/images/story_library.png',
    title: 'A Visit to the Library',
    text: 'One sunny morning, Wei Ming walked into the school library. He loved books, especially about dinosaurs! He looked around at the tall shelves full of colorful books and wondered...',
    highlight: '"How many books are here?"',
    mascotText: "Let's follow Wei Ming! 📚",
  },
  {
    image: '/images/story_counting.png',
    title: 'A Big Number Appears!',
    text: 'The librarian smiled and said, "We have forty-two books about dinosaurs!" Wei Ming was confused. Forty-two? That sounds like a lot! But what does forty-two really mean?',
    highlight: '"42 = forty-two"',
    mascotText: 'Hmm... what IS forty-two? 🤔',
  },
  {
    image: '/images/story_discovery.png',
    title: 'The Secret of Numbers!',
    text: 'Then his friend Priya showed him a trick! She grabbed 4 bundles of ten crayons and 2 single crayons. "Look! 4 tens and 2 ones make 42!" Suddenly, the number made sense!',
    highlight: '"4 tens + 2 ones = 42!"',
    mascotText: "So THAT's how it works! 💡",
  },
  {
    image: '/images/story_together.png',
    title: "Let's Learn Together!",
    text: 'Wei Ming was so excited! Now he could read any number from zero all the way to one hundred! "Can we practice more?" he asked. And so, the number adventure began...',
    highlight: '"Numbers 0 to 100 — here we come!"',
    mascotText: 'Your turn now! 🚀',
  },
];

export default function StoryPhase({ onComplete, audioEnabled }) {
  const [slide, setSlide] = useState(0);
  const [anim, setAnim] = useState(false);
  const [textVis, setTextVis] = useState(false);
  const [hlVis, setHlVis] = useState(false);
  const s = STORY_SLIDES[slide];
  const isLast = slide === STORY_SLIDES.length - 1;
  const pct = ((slide + 1) / STORY_SLIDES.length) * 100;

  useEffect(() => {
    setTextVis(false); setHlVis(false);
    const t1 = setTimeout(() => setTextVis(true), 400);
    const t2 = setTimeout(() => setHlVis(true), 1800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [slide]);

  useEffect(() => {
    let n = null;
    if (audioEnabled) {
      n = narrate(getStoryNarration(slide), true);
    }
    return () => { if (n) n.cancel(); };
  }, [slide, audioEnabled]);

  const goNext = useCallback(() => {
    if (anim) return;
    setAnim(true);
    setTimeout(() => { isLast ? onComplete() : setSlide(i => i + 1); setAnim(false); }, 400);
  }, [anim, isLast, onComplete]);

  const goPrev = useCallback(() => {
    if (anim || slide === 0) return;
    setAnim(true);
    setTimeout(() => { setSlide(i => i - 1); setAnim(false); }, 400);
  }, [anim, slide]);

  return (
    <div className="story-phase">
      <div className="story-progress">
        <div className="story-progress-bar"><div className="story-progress-fill" style={{ width: `${pct}%` }} /></div>
        <span className="story-progress-label">{slide + 1} / {STORY_SLIDES.length}</span>
      </div>
      <div className={`story-card ${anim ? 'flipping' : ''}`}>
        <div className="story-image-section">
          <img src={s.image} alt={s.title} className="story-image" />
          <div className="story-image-overlay" />
        </div>
        <div className="story-text-section">
          <h2 className="story-title">{s.title}</h2>
          <p className={`story-text ${textVis ? 'revealed' : ''}`}>{s.text}</p>
          <div className={`story-highlight ${hlVis ? 'visible' : ''}`}>
            <span>✨</span><span className="story-highlight-text">{s.highlight}</span><span>✨</span>
          </div>
          <div className="story-mascot">
            <div className="mascot" style={{ width: 50, height: 50, fontSize: '1.4rem' }}>🐻</div>
            <div className="speech-bubble" style={{ fontSize: '0.95rem', padding: '10px 16px', maxWidth: 220 }}>{s.mascotText}</div>
          </div>
        </div>
      </div>
      <div className="story-nav">
        <button className="btn btn-outline btn-sm" onClick={goPrev} disabled={slide === 0} style={{ opacity: slide === 0 ? 0.3 : 1 }}>← Back</button>
        <div className="story-dots">
          {STORY_SLIDES.map((_, i) => (
            <div 
              key={i} 
              className={`story-dot ${i === slide ? 'active' : 'completed'}`} 
              onClick={() => setSlide(i)}
              style={{ cursor: 'pointer' }}
              title={`Slide ${i + 1}`}
            />
          ))}
        </div>
        <button className={`btn ${isLast ? 'btn-green' : 'btn-primary'} btn-sm`} onClick={goNext}>
          {isLast ? "🚀 Let's Explore!" : 'Next →'}
        </button>
      </div>
    </div>
  );
}
