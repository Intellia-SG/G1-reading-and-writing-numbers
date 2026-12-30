import { useEffect } from 'react';
import { stopNarration } from '../utils/audio';

const JOURNEY_PHASES = [
  { id: 'wonder', icon: '🔍', label: 'Wonder', desc: 'Spark your curiosity' },
  { id: 'story', icon: '📖', label: 'Story', desc: 'Hear the tale' },
  { id: 'simulate', icon: '🧪', label: 'Simulate', desc: 'Explore & discover' },
  { id: 'play', icon: '🎯', label: 'Practice', desc: '10 fun worlds' },
  { id: 'reflect', icon: '📓', label: 'Reflect', desc: 'What did you learn?' },
];

export default function IntroScreen({ onStart, onSelectPhase }) {
  useEffect(() => {
    stopNarration();
  }, []);

  const handleSelect = (phaseId) => {
    stopNarration();
    if (onSelectPhase) onSelectPhase(phaseId);
    else onStart();
  };

  return (
    <div className="intro-screen">
      <div className="intro-badge">
        ✨ MOE Curriculum · Grade 1
      </div>

      <h1 className="intro-title">
        Reading &amp; Writing{' '}
        <span style={{ color: 'var(--gold)' }}>Numbers</span>
      </h1>

      <div className="mascot-container">
        <div className="mascot">🐻</div>
        <div className="speech-bubble">
          Ready for a number adventure? 🎉
        </div>
      </div>

      <p className="intro-desc">
        Join Wei Ming on a journey to read, write, and spell numbers 0–100 through stories, simulations, and fun games!
      </p>

      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div key={p.id} className="intro-journey-step-wrap">
              <div
                className="intro-journey-step"
                onClick={() => handleSelect(p.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(p.id);
                  }
                }}
                role="button"
                tabIndex={0}
                title={`Jump to ${p.label}`}
              >
                <div className="intro-journey-icon">{p.icon}</div>
                <div className="intro-journey-info">
                  <div className="intro-journey-label">{p.label}</div>
                  <div className="intro-journey-desc">{p.desc}</div>
                </div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && <div className="intro-journey-arrow" aria-hidden="true">→</div>}
            </div>
          ))}
        </div>
      </div>

      <button className="btn btn-primary btn-lg intro-start-btn" onClick={() => { stopNarration(); onStart(); }} id="start-journey-btn">
        🚀 Begin Your Journey!
      </button>

      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon">🔢</div>
          <div className="feature-card-label">Count &amp; Spell</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">🧱</div>
          <div className="feature-card-label">4 Simulations</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">🏆</div>
          <div className="feature-card-label">10 Game Worlds</div>
        </div>
      </div>
    </div>
  );
}
