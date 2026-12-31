import { useState, useCallback, useEffect, useRef } from 'react';
import { numberToWord } from '../utils/numberWords';
import { WORLDS } from '../utils/questionBank';
import { narrate, speak, stopNarration, sounds } from '../utils/audio';
import { reflectCorrectNarration, getReflectStepNarration } from '../utils/narration';

const REFLECT_QUESTIONS = [
  {
    q: 'What does the number 35 mean?',
    options: [
      { text: '3 tens and 5 ones', correct: true, emoji: '🧱' },
      { text: '35 ones only', correct: false, emoji: '❌' },
      { text: '5 tens and 3 ones', correct: false, emoji: '🔄' },
    ],
  },
  {
    q: "How do you write 'seventy-eight' as a numeral?",
    options: [
      { text: '87', correct: false, emoji: '🔄' },
      { text: '78', correct: true, emoji: '✅' },
      { text: '708', correct: false, emoji: '❌' },
    ],
  },
  {
    q: 'Which is bigger: 49 or 94?',
    options: [
      { text: '49', correct: false, emoji: '📉' },
      { text: '94', correct: true, emoji: '📈' },
      { text: 'They are the same', correct: false, emoji: '❌' },
    ],
  },
];

const CONFIDENCE_LEVELS = [
  { emoji: '😊', label: "I'm great at numbers!", color: '#4caf50' },
  { emoji: '🙂', label: 'I can do most numbers!', color: '#ff9800' },
  { emoji: '😐', label: "I'm still learning", color: '#42a5f5' },
];

export default function ReflectPhase({ stats, onRestart, onGoHome, audioEnabled }) {
  const [step, setStep] = useState(0); // 0=teach, 1=favorite, 2=confidence, 3=certificate
  const [teachIdx, setTeachIdx] = useState(0);
  const [teachAnswered, setTeachAnswered] = useState(false);
  const [selectedOptIdx, setSelectedOptIdx] = useState(null);
  const [teachCorrect, setTeachCorrect] = useState(0);
  const [favNum, setFavNum] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState([]);
  const timerRef = useRef(null);

  const { score = 0, totalAnswered = 0, xp = 0, maxStreak = 0, worldResults = {} } = stats || {};
  const pct = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0;
  const maxPossibleStars = Math.max(WORLDS.length * 3, 3);
  const totalStars = Object.values(worldResults).reduce((a, r) => a + (r.stars || 0), 0);
  const certStars = totalStars === 0 ? 0 : Math.min(3, Math.ceil((totalStars / maxPossibleStars) * 3));

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      stopNarration();
    };
  }, []);

  // Narrate the active reflection step
  useEffect(() => {
    let n = null;
    if (audioEnabled) {
      const qText = step === 0 ? REFLECT_QUESTIONS[teachIdx]?.q : null;
      n = narrate(getReflectStepNarration(step, qText), true);
    }
    return () => {
      if (n) n.cancel();
    };
  }, [step, teachIdx, audioEnabled]);

  useEffect(() => {
    if (showConfetti) {
      const pieces = Array.from({ length: 40 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 2,
        color: ['#ffc107', '#e91e63', '#4caf50', '#2196f3', '#ff5722', '#9c27b0'][i % 6],
        size: 6 + Math.random() * 10,
        duration: 2 + Math.random() * 3,
      }));
      setConfettiPieces(pieces);
    }
  }, [showConfetti]);

  const handleTeachAnswer = useCallback((option, optIdx) => {
    if (teachAnswered) return;
    setTeachAnswered(true);
    setSelectedOptIdx(optIdx);
    stopNarration();

    if (option.correct) {
      setTeachCorrect(c => c + 1);
      sounds.correct();
      if (audioEnabled) narrate(reflectCorrectNarration(), true);
    } else {
      sounds.wrong();
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setTeachAnswered(false);
      setSelectedOptIdx(null);
      if (teachIdx + 1 < REFLECT_QUESTIONS.length) {
        setTeachIdx(i => i + 1);
      } else {
        setStep(1);
      }
    }, 1500);
  }, [teachAnswered, teachIdx, audioEnabled]);

  const handleFavSelect = useCallback((num) => {
    setFavNum(num);
    sounds.click();
    speak(numberToWord(num), audioEnabled);
  }, [audioEnabled]);

  const handleConfidenceSelect = useCallback((idx) => {
    setConfidence(idx);
    stopNarration();
    sounds.badge();
    setShowConfetti(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStep(3), 900);
  }, []);

  // Step 0: Teach the Mascot
  if (step === 0) {
    const rq = REFLECT_QUESTIONS[teachIdx];
    return (
      <div className="reflect-phase">
        <div className="reflect-header">
          <h3 className="reflect-label">📓 Reflect</h3>
          <p className="reflect-sublabel">Teach the mascot what you learned!</p>
        </div>
        <div className="reflect-card">
          <div className="reflect-mascot-row">
            <div className="mascot thinking reflect-mascot-icon">🐻</div>
            <div className="speech-bubble reflect-speech-bubble">
              Can you help me? {rq.q}
            </div>
          </div>
          <div className="reflect-options">
            {rq.options.map((opt, i) => {
              let cls = 'reflect-option';
              if (teachAnswered) {
                if (opt.correct) cls += ' correct';
                else if (i === selectedOptIdx) cls += ' wrong';
              }
              return (
                <button
                  key={i}
                  type="button"
                  className={cls}
                  onClick={() => handleTeachAnswer(opt, i)}
                  disabled={teachAnswered}
                >
                  <span className="reflect-option-emoji">{opt.emoji}</span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>
          <div className="reflect-progress">
            {REFLECT_QUESTIONS.map((_, i) => (
              <div key={i} className={`reflect-dot ${i === teachIdx ? 'active' : i < teachIdx ? 'done' : ''}`} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 1: Favorite Number
  if (step === 1) {
    const favNums = [7, 10, 25, 42, 55, 77, 88, 99, 100];
    return (
      <div className="reflect-phase">
        <div className="reflect-card">
          <h3 className="reflect-card-title">📝 My Number Journal</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>Pick your favorite number!</p>
          <div className="fav-num-grid">
            {favNums.map(n => (
              <button
                key={n}
                type="button"
                className={`fav-num-btn ${favNum === n ? 'selected' : ''}`}
                onClick={() => handleFavSelect(n)}
              >
                {n}
              </button>
            ))}
          </div>
          {favNum !== null && (
            <div className="fav-num-display" style={{ animation: 'bounceIn 0.4s ease' }}>
              <div className="fav-num-big">{favNum}</div>
              <div className="fav-num-word">{numberToWord(favNum)}</div>
              <div className="fav-num-decomp">
                {favNum >= 10 ? (
                  <span>{Math.floor(favNum / 10)} tens and {favNum % 10} ones</span>
                ) : (
                  <span>{favNum} ones</span>
                )}
              </div>
              <div className="fav-num-blocks">
                {Array.from({ length: Math.floor(favNum / 10) }, (_, i) => (
                  <div key={`t${i}`} className="ten-stick journal-stick" />
                ))}
                {Array.from({ length: favNum % 10 }, (_, i) => (
                  <div key={`o${i}`} className="unit-cube journal-cube" />
                ))}
              </div>
            </div>
          )}
          {favNum !== null && (
            <button type="button" className="btn btn-primary" onClick={() => setStep(2)} style={{ marginTop: 20 }}>
              Continue →
            </button>
          )}
        </div>
      </div>
    );
  }

  // Step 2: Confidence
  if (step === 2) {
    return (
      <div className="reflect-phase">
        <div className="reflect-card">
          <h3 className="reflect-card-title">How do you feel about numbers?</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Be honest — every answer is great!</p>
          <div className="confidence-grid">
            {CONFIDENCE_LEVELS.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`confidence-btn ${confidence === i ? 'selected' : ''}`}
                onClick={() => handleConfidenceSelect(i)}
                style={{ '--conf-color': c.color }}
              >
                <span className="confidence-emoji">{c.emoji}</span>
                <span className="confidence-label">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 3: Certificate / Results
  const worldResultEntries = Object.entries(worldResults);

  return (
    <div className="reflect-phase">
      {showConfetti && (
        <div className="confetti-container" aria-hidden="true">
          {confettiPieces.map(p => (
            <div key={p.id} className="confetti-piece" style={{
              left: `${p.x}%`,
              animationDelay: `${p.delay}s`,
              backgroundColor: p.color,
              width: p.size,
              height: p.size,
              animationDuration: `${p.duration}s`,
            }} />
          ))}
        </div>
      )}

      <div className="certificate-card">
        <div className="cert-badge">🏆</div>
        <h2 className="cert-title">Journey Complete!</h2>
        <p className="cert-subtitle">You finished all 5 phases!</p>

        <div className="score-circle">
          <span className="score-number">{pct}%</span>
          <span className="score-label">{score}/{totalAnswered}</span>
        </div>

        <div className="cert-stars-row">
          {[1, 2, 3].map(i => (
            <span key={i} style={{ opacity: i <= certStars ? 1 : 0.2 }}>⭐</span>
          ))}
        </div>

        <div className="cert-stats">
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--gold)' }}>{xp}</div>
            <div className="cert-stat-label">XP Earned</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--coral)' }}>🔥 {maxStreak}</div>
            <div className="cert-stat-label">Max Streak</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--green-light)' }}>{teachCorrect}/{REFLECT_QUESTIONS.length}</div>
            <div className="cert-stat-label">Teaching</div>
          </div>
        </div>

        {worldResultEntries.length > 0 && (
          <div className="cert-worlds">
            {worldResultEntries.map(([id, r]) => {
              const world = WORLDS.find(w => w.id === Number(id));
              return (
                <div key={id} className="cert-world-item">
                  <span className="cert-world-name">{world ? `${world.icon} ${world.name}` : `World ${Number(id) + 1}`}</span>
                  <span>{r.score}/{r.total}</span>
                  <span>{Array.from({ length: 3 }, (_, i) => i < r.stars ? '⭐' : '☆').join('')}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="mascot-container" style={{ marginTop: 18 }}>
          <div className="mascot happy reflect-mascot-icon">🐻</div>
          <div className="speech-bubble reflect-speech-bubble">
            {pct >= 80 ? 'Incredible! You are a Number Master! 🏆' : pct >= 50 ? 'Great effort! Keep practicing! 💪' : 'Good start! Try again to improve! 📚'}
          </div>
        </div>

        <div className="cert-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={onRestart}>🔄 Practice Again</button>
          <button type="button" className="btn btn-secondary" onClick={onGoHome}>🏠 Home</button>
        </div>
      </div>
    </div>
  );
}
