import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { WORLDS, getWorldQuestions } from '../utils/questionBank';
import { narrate, stopNarration, sounds } from '../utils/audio';
import {
  playWorldAndQuestionNarration,
  practiceQuestionNarration,
  practiceHintNarration,
  practiceCorrectNarration,
  practiceWrongNarration,
} from '../utils/narration';
import QuestionRenderer from './QuestionRenderer';

function calcXP(hintLevel, streak) {
  const base = hintLevel === 0 ? 10 : hintLevel === 1 ? 7 : 5;
  return base + (streak >= 5 ? 5 : 0);
}

function calcStars(correct, total) {
  if (!total) return 0;
  const pct = correct / total;
  if (pct >= 0.9) return 3;
  if (pct >= 0.7) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export default function PlayPhase({ onComplete, audioEnabled }) {
  const [currentWorld, setCurrentWorld] = useState(-1); // -1 = world map
  const [worldResults, setWorldResults] = useState({}); // { [worldId]: { score, total, stars } }
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [hintLevel, setHintLevel] = useState(0); // 0=hidden, 1=hint1, 2=hint2
  const [feedback, setFeedback] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [xpPopup, setXpPopup] = useState(null);
  const [wordCorrect, setWordCorrect] = useState(0);
  const [worldComplete, setWorldComplete] = useState(false);

  const actionTimerRef = useRef(null);
  const xpTimerRef = useRef(null);
  const introPlayedRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (actionTimerRef.current) {
      clearTimeout(actionTimerRef.current);
      actionTimerRef.current = null;
    }
    if (xpTimerRef.current) {
      clearTimeout(xpTimerRef.current);
      xpTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      stopNarration();
    };
  }, [clearTimers]);

  const worldQuestions = useMemo(() => {
    if (currentWorld < 0) return [];
    return getWorldQuestions(currentWorld);
  }, [currentWorld]);

  const q = worldQuestions[qIndex];

  // Single cancellable narration queue per active question — zero overlap between world intro and Q1!
  useEffect(() => {
    let n = null;
    if (audioEnabled && q && currentWorld >= 0 && !worldComplete && !answered) {
      if (qIndex === 0 && !introPlayedRef.current) {
        introPlayedRef.current = true;
        n = narrate(playWorldAndQuestionNarration(WORLDS[currentWorld].name, q.questionText), true);
      } else {
        n = narrate(practiceQuestionNarration(q.questionText), true);
      }
    }
    return () => {
      if (n) n.cancel();
    };
  }, [q, qIndex, currentWorld, audioEnabled, worldComplete, answered]);

  const startWorld = useCallback((worldId) => {
    clearTimers();
    stopNarration();
    introPlayedRef.current = false;
    setCurrentWorld(worldId);
    setQIndex(0);
    setScore(0);
    setLives(3);
    setStreak(0);
    setHintLevel(0);
    setWorldComplete(false);
    setFeedback(null);
    setAnswered(false);
  }, [clearTimers]);

  const finishWorld = useCallback((finalScore) => {
    clearTimers();
    stopNarration();
    const w = WORLDS[currentWorld];
    const stars = calcStars(finalScore, w.count);
    sounds.badge();
    setWorldResults(prev => {
      const existing = prev[currentWorld];
      // Keep the best score if the user replays a world
      if (existing && existing.score > finalScore) return prev;
      return { ...prev, [currentWorld]: { score: finalScore, total: w.count, stars } };
    });
    setWorldComplete(true);
  }, [currentWorld, clearTimers]);

  const backToMap = useCallback(() => {
    clearTimers();
    stopNarration();
    setCurrentWorld(-1);
    setWorldComplete(false);
    setFeedback(null);
    setAnswered(false);
    setHintLevel(0);
  }, [clearTimers]);

  // Fixed: compute totals purely from worldResults without double-counting the last world!
  const handleAllComplete = useCallback(() => {
    clearTimers();
    stopNarration();
    const totalScore = Object.values(worldResults).reduce((a, r) => a + r.score, 0);
    const totalQ = Object.values(worldResults).reduce((a, r) => a + r.total, 0);
    onComplete({
      score: totalScore,
      xp: totalXP,
      maxStreak,
      wordCorrect,
      totalAnswered: totalQ,
      worldResults,
    });
  }, [worldResults, totalXP, maxStreak, wordCorrect, onComplete, clearTimers]);

  const handleHint = useCallback(() => {
    if (!q || answered) return;
    const nextLevel = Math.min(2, hintLevel + 1);
    setHintLevel(nextLevel);
    const hintText = nextLevel === 1 ? q.hint1 : q.hint2;
    sounds.click();
    if (audioEnabled && hintText) {
      narrate(practiceHintNarration(hintText), true);
    }
  }, [q, answered, hintLevel, audioEnabled]);

  const handleReplayQuestion = useCallback(() => {
    if (!q || !audioEnabled) return;
    narrate(practiceQuestionNarration(q.questionText), true);
  }, [q, audioEnabled]);

  const handleAnswer = useCallback((isCorrect) => {
    if (answered || !q) return;
    setAnswered(true);
    clearTimers();
    stopNarration();

    if (isCorrect) {
      const nextScore = score + 1;
      const nextStreak = streak + 1;
      const earned = calcXP(hintLevel, nextStreak);
      setScore(nextScore);
      setStreak(nextStreak);
      setMaxStreak(ms => Math.max(ms, nextStreak));
      setTotalXP(x => x + earned);
      if (q.type === 'numeral_to_word' || q.type === 'word_to_numeral' || q.type === 'match_numeral_word') {
        setWordCorrect(w => w + 1);
      }
      sounds.correct();
      if (nextStreak >= 5 && nextStreak % 5 === 0) sounds.streak();
      if (audioEnabled) narrate(practiceCorrectNarration(), true);

      setXpPopup(`+${earned} XP`);
      xpTimerRef.current = setTimeout(() => setXpPopup(null), 1400);
      setFeedback({ type: 'correct', message: nextStreak >= 5 ? `🔥 ${nextStreak} Streak!` : 'Correct! 🎉', sub: q.explanation });

      actionTimerRef.current = setTimeout(() => {
        setFeedback(null);
        setAnswered(false);
        setHintLevel(0);
        if (qIndex + 1 < worldQuestions.length) {
          setQIndex(i => i + 1);
        } else {
          finishWorld(nextScore);
        }
      }, 1700);
    } else {
      const nextLives = lives - 1;
      setStreak(0);
      setLives(nextLives);
      sounds.wrong();
      if (audioEnabled) narrate(practiceWrongNarration(), true);

      setFeedback({ type: 'wrong', message: 'Not quite!', sub: q.explanation });

      actionTimerRef.current = setTimeout(() => {
        setFeedback(null);
        setAnswered(false);
        setHintLevel(0);
        if (nextLives <= 0 || qIndex + 1 >= worldQuestions.length) {
          finishWorld(score);
        } else {
          setQIndex(i => i + 1);
        }
      }, 2000);
    }
  }, [answered, q, score, streak, hintLevel, lives, qIndex, worldQuestions.length, audioEnabled, clearTimers, finishWorld]);

  // World Map View (10 worlds)
  if (currentWorld < 0) {
    const completedCount = Object.keys(worldResults).length;
    const allDone = WORLDS.every(w => worldResults[w.id]);

    return (
      <div className="play-phase">
        <div className="play-header">
          <h2 className="play-title">🎯 Practice — 10 Learning Worlds</h2>
          <p className="play-subtitle">
            10 unique questions per world (100 total). Complete each world to unlock the next — even with 0 stars!
          </p>
          <div className="play-badges-row">
            <div className="play-xp-badge">🌍 {completedCount} / {WORLDS.length} Worlds</div>
            {totalXP > 0 && <div className="play-xp-badge">⭐ {totalXP} XP</div>}
          </div>
        </div>

        <div className="world-map">
          {WORLDS.map((w, i) => {
            const unlocked = i === 0 || Boolean(worldResults[i - 1]);
            const completed = worldResults[w.id];
            return (
              <div
                key={w.id}
                className={`world-card ${unlocked ? 'unlocked' : 'locked'} ${completed ? 'completed' : ''}`}
                onClick={() => unlocked && startWorld(w.id)}
                onKeyDown={(e) => {
                  if (unlocked && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    startWorld(w.id);
                  }
                }}
                role="button"
                tabIndex={unlocked ? 0 : -1}
                aria-disabled={!unlocked}
                style={{ '--world-color': w.color }}
              >
                <div className="world-num-pill">World {w.id + 1}</div>
                {!unlocked && <div className="world-lock" aria-hidden="true">🔒</div>}
                <div className="world-icon">{w.icon}</div>
                <div className="world-name">{w.name}</div>
                <div className="world-desc">{w.desc}</div>
                {completed ? (
                  <div className="world-completed-block">
                    <div className="world-stars">
                      {[1, 2, 3].map(s => (
                        <span key={s} style={{ opacity: s <= completed.stars ? 1 : 0.2 }}>⭐</span>
                      ))}
                      <span className="world-score">{completed.score}/{completed.total}</span>
                    </div>
                    <div className="world-replay-tag">🔄 Replay</div>
                  </div>
                ) : (
                  unlocked && <div className="world-play-btn">▶ Start</div>
                )}
              </div>
            );
          })}
        </div>

        {allDone && (
          <button
            type="button"
            className="btn btn-green btn-lg"
            onClick={handleAllComplete}
            style={{ marginTop: 28, animation: 'bounceIn 0.5s ease' }}
          >
            🏆 Go to Reflect &amp; Certificate!
          </button>
        )}
      </div>
    );
  }

  // World Complete View
  if (worldComplete) {
    const w = WORLDS[currentWorld];
    const stars = calcStars(score, w.count);
    const isLastWorld = currentWorld === WORLDS.length - 1;

    return (
      <div className="play-phase">
        <div className="world-complete-card">
          <div className="world-complete-icon">{w.icon}</div>
          <h2 className="world-complete-title">{w.name} Complete!</h2>
          <div className="world-complete-score">{score}/{w.count}</div>
          <div className="world-complete-stars">
            {[1, 2, 3].map(s => (
              <span
                key={s}
                className={`world-star ${s <= stars ? 'earned' : ''}`}
                style={{ animationDelay: `${s * 0.18}s` }}
              >
                ⭐
              </span>
            ))}
          </div>
          <div className="world-complete-xp">⭐ {totalXP} Total XP</div>
          <p className="world-complete-note">
            {stars === 3 ? 'Superstar! Perfect mastery!' : stars >= 1 ? 'Great job! Ready for the next world?' : 'Next world unlocked! You can also replay to earn more stars.'}
          </p>
          <div className="world-complete-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={backToMap}>← World Map</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => startWorld(currentWorld)}>🔄 Replay World</button>
            {isLastWorld ? (
              <button type="button" className="btn btn-green btn-sm" onClick={handleAllComplete}>🏆 Finish!</button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => startWorld(currentWorld + 1)}>
                Next World →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Active Question View
  if (!q) return null;
  const w = WORLDS[currentWorld];
  const pct = Math.round(((qIndex) / worldQuestions.length) * 100);

  return (
    <div className="play-phase">
      <div className="play-topbar">
        <button type="button" className="btn btn-outline btn-sm back-map-btn" onClick={backToMap}>← Map</button>
        <div className="play-world-badge" style={{ background: w.color }}>
          {w.icon} W{w.id + 1}: {w.name}
        </div>
      </div>

      {/* HUD */}
      <div className="hud">
        <div className="hud-item">⭐ {totalXP}</div>
        <div className="hearts" aria-label={`${lives} lives left`}>
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i} style={{ opacity: i < lives ? 1 : 0.2 }}>❤️</span>
          ))}
        </div>
        <div className={`hud-item ${streak >= 5 ? 'streak-fire' : ''}`}>🔥 {streak}x</div>
      </div>

      {/* Progress */}
      <div className="play-progress-wrap">
        <div className="progress-bar-container">
          <div className="progress-bar-label">
            <span>Question {qIndex + 1} / {worldQuestions.length}</span>
            <span>{pct}%</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="question-card" style={{ animation: 'slideUp 0.3s ease' }}>
        <div className="question-actions">
          <button
            type="button"
            className="mini-audio-btn"
            onClick={handleReplayQuestion}
            disabled={!audioEnabled}
            title={audioEnabled ? 'Replay question audio' : 'Audio is muted'}
          >
            🔊 Listen
          </button>
          <button
            type="button"
            className="mini-hint-btn"
            onClick={handleHint}
            disabled={answered}
          >
            💡 {hintLevel === 0 ? 'Need a Hint?' : hintLevel === 1 ? 'Show Hint 2' : 'Repeat Hint'}
          </button>
        </div>

        {hintLevel > 0 && (
          <div className="hint-box" role="note">
            <strong>Hint {hintLevel}:</strong> {hintLevel === 1 ? q.hint1 : q.hint2}
          </div>
        )}

        <QuestionRenderer
          key={q.id}
          question={q}
          onAnswer={handleAnswer}
          disabled={answered}
          audioEnabled={audioEnabled}
        />
      </div>

      {/* XP popup */}
      {xpPopup && <div className="xp-popup">{xpPopup}</div>}

      {/* Feedback overlay */}
      {feedback && (
        <div className="feedback-overlay">
          <div className={`feedback-content ${feedback.type}`}>
            <div className="feedback-emoji">{feedback.type === 'correct' ? '🎉' : '💡'}</div>
            <div className="feedback-message">{feedback.message}</div>
            <div className="feedback-sub">{feedback.sub}</div>
          </div>
        </div>
      )}
    </div>
  );
}
