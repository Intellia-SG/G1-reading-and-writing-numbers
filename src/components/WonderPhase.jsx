import { useState, useEffect, useCallback } from 'react';
import { narrate } from '../utils/audio';
import { wonderNarration, wonderDiscoverNarration } from '../utils/narration';
const WONDER_QUESTIONS = [
  {
    question: "If you had 47 stars, could you write that number in words?",
    subtext: "What if there's a secret code to turn numbers into words?",
    emoji: "⭐",
    bgEmojis: ["⭐", "✨", "🌟", "💫"],
  },
  {
    question: "What if numbers could talk? What would 'sixty-seven' look like?",
    subtext: "Every number has a name — and a hidden shape made of tens and ones!",
    emoji: "🗣️",
    bgEmojis: ["🔢", "🗣️", "💬", "🧩"],
  },
  {
    question: "Can you guess how many blocks are hiding inside the number 83?",
    subtext: "Numbers are like treasure chests — let's open them and see what's inside!",
    emoji: "🧱",
    bgEmojis: ["🧱", "🔍", "💎", "🎁"],
  },
  {
    question: "If someone gave you twenty-five candies, how would you count them super fast?",
    subtext: "There's a magical trick using groups of ten!",
    emoji: "🍬",
    bgEmojis: ["🍬", "🍭", "🎯", "🚀"],
  },
  {
    question: "What comes after ninety-nine? And how do you write it?",
    subtext: "The biggest number we'll explore today has a very special name!",
    emoji: "💯",
    bgEmojis: ["💯", "🏆", "🎉", "🌈"],
  },
];

export default function WonderPhase({ onComplete, audioEnabled }) {
  const [wonder] = useState(() => WONDER_QUESTIONS[Math.floor(Math.random() * WONDER_QUESTIONS.length)]);
  const [stage, setStage] = useState(0); // 0=intro, 1=question revealed, 2=sparkle
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate floating particles
    const p = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      emoji: wonder.bgEmojis[i % wonder.bgEmojis.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 12,
      size: 1.2 + Math.random() * 1.5,
    }));
    setParticles(p);
  }, [wonder]);

  useEffect(() => {
    // Auto-reveal stages
    const t1 = setTimeout(() => setStage(1), 800);
    const t2 = setTimeout(() => setStage(2), 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    let n = null;
    if (stage === 1 && audioEnabled) {
      n = narrate(wonderNarration(wonder.question, wonder.subtext), true);
    }
    return () => { if (n) n.cancel(); };
  }, [stage, wonder, audioEnabled]);

  const handleDiscover = useCallback(() => {
    if (audioEnabled) narrate(wonderDiscoverNarration(), true);
    setTimeout(() => onComplete(), 600);
  }, [onComplete, audioEnabled]);

  return (
    <div className="wonder-phase">
      {/* Floating particles */}
      <div className="wonder-particles">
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

      {/* Main content */}
      <div className="wonder-content">
        {/* Big question mark */}
        <div className={`wonder-qmark ${stage >= 1 ? 'revealed' : ''}`}>
          <span className="wonder-qmark-icon">?</span>
          <div className="wonder-qmark-glow" />
        </div>

        {/* Mascot */}
        <div className={`wonder-mascot ${stage >= 1 ? 'visible' : ''}`}>
          <div className="mascot thinking">🐻</div>
          <div className="speech-bubble wonder-bubble">
            Hmm... I wonder... 🤔
          </div>
        </div>

        {/* Wonder question */}
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`}>
          <div className="wonder-emoji">{wonder.emoji}</div>
          <h2 className="wonder-question-text">{wonder.question}</h2>
          <p className="wonder-subtext">{wonder.subtext}</p>
        </div>

        {/* Discover button */}
        <button
          className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`}
          onClick={handleDiscover}
          id="discover-btn"
        >
          <span className="wonder-btn-sparkle">✨</span>
          Let's Discover!
          <span className="wonder-btn-sparkle">✨</span>
        </button>
      </div>
    </div>
  );
}
