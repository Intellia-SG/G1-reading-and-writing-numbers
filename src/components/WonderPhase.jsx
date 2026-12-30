import { useState, useEffect, useCallback, useRef } from 'react';
import { narrate, stopNarration } from '../utils/audio';
import { WONDER_QUESTIONS, wonderNarration, wonderDiscoverNarration } from '../utils/narration';

export default function WonderPhase({ onComplete, audioEnabled }) {
  const [wonder] = useState(() => WONDER_QUESTIONS[Math.floor(Math.random() * WONDER_QUESTIONS.length)]);
  const [stage, setStage] = useState(0); // 0=intro, 1=question revealed, 2=sparkle
  const [particles, setParticles] = useState([]);
  const discoverNarrationRef = useRef(null);
  const discoverTimerRef = useRef(null);
  const isLeavingRef = useRef(false);

  useEffect(() => {
    const p = Array.from({ length: 16 }, (_, i) => ({
      id: i,
      emoji: wonder.bgEmojis[i % wonder.bgEmojis.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 12,
      size: 1.2 + Math.random() * 1.2,
    }));
    setParticles(p);
  }, [wonder]);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 500);
    const t2 = setTimeout(() => setStage(2), 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    let n = null;
    if (audioEnabled && !isLeavingRef.current) {
      n = narrate(wonderNarration(wonder.question, wonder.subtext), true);
    }
    return () => {
      if (n) n.cancel();
    };
  }, [wonder, audioEnabled]);

  // Ensure discover narration & timer are cancelled if user skips or unmounts
  useEffect(() => {
    return () => {
      if (discoverTimerRef.current) clearTimeout(discoverTimerRef.current);
      if (discoverNarrationRef.current) discoverNarrationRef.current.cancel();
      stopNarration();
    };
  }, []);

  const handleDiscover = useCallback(() => {
    if (isLeavingRef.current) return;
    isLeavingRef.current = true;
    stopNarration();

    if (audioEnabled) {
      discoverNarrationRef.current = narrate(wonderDiscoverNarration(), true);
      discoverTimerRef.current = setTimeout(() => {
        if (discoverNarrationRef.current) discoverNarrationRef.current.cancel();
        onComplete();
      }, 900);
    } else {
      onComplete();
    }
  }, [onComplete, audioEnabled]);

  return (
    <div className="wonder-phase">
      <div className="wonder-particles" aria-hidden="true">
        {particles.map(p => (
          <span
            key={p.id}
            className="wonder-particle"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              fontSize: `${p.size}rem`,
            }}
          >
            {p.emoji}
          </span>
        ))}
      </div>

      <div className="wonder-content">
        <div className={`wonder-qmark ${stage >= 1 ? 'revealed' : ''}`}>
          <span className="wonder-qmark-icon">?</span>
          <div className="wonder-qmark-glow" />
        </div>

        <div className={`wonder-mascot ${stage >= 1 ? 'visible' : ''}`}>
          <div className="mascot thinking">🐻</div>
          <div className="speech-bubble wonder-bubble">
            Hmm... I wonder... 🤔
          </div>
        </div>

        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`}>
          <div className="wonder-emoji">{wonder.emoji}</div>
          <h2 className="wonder-question-text">{wonder.question}</h2>
          <p className="wonder-subtext">{wonder.subtext}</p>
        </div>

        <button
          className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`}
          onClick={handleDiscover}
          id="discover-btn"
        >
          <span className="wonder-btn-sparkle">✨</span>
          Let&apos;s Discover!
          <span className="wonder-btn-sparkle">✨</span>
        </button>
      </div>
    </div>
  );
}
