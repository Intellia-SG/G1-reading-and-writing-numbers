import { useEffect } from 'react';
import { stopNarration } from '../utils/audio';

const JOURNEY_PHASES = [
  { id: 'wonder', icon: '🔍', label: 'Wonder', desc: 'Spark your curiosity' },
  { id: 'story', icon: '📖', label: 'Story', desc: 'Hear the tale' },
  { id: 'simulate', icon: '🧪', label: 'Simulate', desc: 'Explore & discover' },
  { id: 'play', icon: '🎯', label: 'Practice', desc: 'Test your skills' },
  { id: 'reflect', icon: '📓', label: 'Reflect', desc: 'What did you learn?' },
];

export default function IntroScreen({ onStart, onSelectPhase }) {
  // Ensure audio narration is stopped on Intro phase
  useEffect(() => {
    stopNarration();
  }, []);

  return (
    <div className="intro-screen">
      {/* Curriculum badge */}
      <div className="intro-badge">
        ✨ MOE Curriculum · Grade 1
      </div>

      {/* Title */}
      <h1 className="intro-title">
        Reading &amp; Writing{' '}
        <span style={{ color: 'var(--gold)' }}>Numbers</span>
      </h1>

      {/* Mascot */}
      <div className="mascot-container">
        <div className="mascot">🐻</div>
        <div className="speech-bubble">
          Ready for a number adventure? 🎉
        </div>
      </div>

      {/* Description */}
      <p className="intro-desc">
        Join Wei Ming on a journey to read, write, and spell numbers 0–100 through stories, simulations, and fun games!
      </p>

      {/* Journey map */}
      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div 
              key={i} 
              className="intro-journey-step"
              onClick={() => onSelectPhase ? onSelectPhase(p.id) : onStart()}
              style={{ cursor: 'pointer' }}
              title={`Jump to ${p.label}`}
            >
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button className="btn btn-primary btn-lg intro-start-btn" onClick={onStart} id="start-journey-btn">
        🚀 Begin Your Journey!
      </button>

      {/* Feature cards */}
      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon">🔢</div>
          <div className="feature-card-label">Count &amp; Spell</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">🧱</div>
          <div className="feature-card-label">Simulations</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">🏆</div>
          <div className="feature-card-label">3 Game Worlds</div>
        </div>
      </div>
    </div>
  );
}
