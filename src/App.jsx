import { useState, useCallback, useEffect } from 'react';
import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/WonderPhase';
import StoryPhase from './components/StoryPhase';
import SimulatePhase from './components/SimulatePhase';
import PlayPhase from './components/PlayPhase';
import ReflectPhase from './components/ReflectPhase';
import FloatingNumbers from './components/FloatingNumbers';
import { stopNarration } from './utils/audio';

const PHASES = [
  { id: 'wonder', label: 'Wonder', icon: '🔍', num: '01' },
  { id: 'story', label: 'Story', icon: '📖', num: '02' },
  { id: 'simulate', label: 'Simulate', icon: '🧪', num: '03' },
  { id: 'play', label: 'Practice', icon: '🎯', num: '04' },
  { id: 'reflect', label: 'Reflect', icon: '📓', num: '05' },
];

const STORAGE_KEY = 'intellia_rw_numbers_v2';

function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, timestamp: Date.now() }));
  } catch {
    // ignore storage restrictions (e.g., private mode or iframe sandbox)
  }
}

function clearProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage restrictions
  }
}

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [phase, setPhase] = useState('intro');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [playStats, setPlayStats] = useState(null);

  // Immediately stop any active narration whenever switching/skipping phases or muting
  const navigateToPhase = useCallback((nextPhase) => {
    stopNarration();
    setPhase(nextPhase);
  }, []);

  useEffect(() => {
    if (!audioEnabled) {
      stopNarration();
    }
  }, [audioEnabled]);

  const goHome = useCallback(() => navigateToPhase('intro'), [navigateToPhase]);
  const handleWonderComplete = useCallback(() => navigateToPhase('story'), [navigateToPhase]);
  const handleStoryComplete = useCallback(() => navigateToPhase('simulate'), [navigateToPhase]);
  const handleSimulateComplete = useCallback(() => navigateToPhase('play'), [navigateToPhase]);

  const handlePlayComplete = useCallback((stats) => {
    stopNarration();
    setPlayStats(stats);
    saveProgress({ phase: 'reflect', stats });
    setPhase('reflect');
  }, []);

  const handleRestart = useCallback(() => {
    clearProgress();
    setPlayStats(null);
    navigateToPhase('intro');
  }, [navigateToPhase]);

  const handleToggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      if (prev) stopNarration();
      return !prev;
    });
  }, []);

  const handleKeyActivate = useCallback((e, action) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  }, []);

  const currentPhaseIndex = PHASES.findIndex(p => p.id === phase);

  return (
    <>
      <FloatingNumbers />
      {!hasStarted && (
        <div
          className="tap-start-overlay"
          onClick={() => setHasStarted(true)}
          onKeyDown={(e) => handleKeyActivate(e, () => setHasStarted(true))}
          role="button"
          tabIndex={0}
          aria-label="Tap to start learning"
        >
          <div className="tap-start-icon">🚀</div>
          <h1 className="tap-start-title">Reading &amp; Writing Numbers</h1>
          <p className="tap-start-subtitle">Tap anywhere to start!</p>
        </div>
      )}
      <div className="app-container">
        {/* Top Navbar & Audio Toggle — visible during phases */}
        {phase !== 'intro' && (
          <header className="journey-bar">
            <button className="home-btn-nav" onClick={goHome} aria-label="Go home" title="Home">
              <span aria-hidden="true">🏠</span>
              <span className="home-btn-text">Home</span>
            </button>

            <nav className="journey-steps" aria-label="Phase navigation">
              {PHASES.map((p, i) => (
                <div
                  key={p.id}
                  className={`journey-step ${p.id === phase ? 'active' : i < currentPhaseIndex ? 'completed' : ''}`}
                  onClick={() => navigateToPhase(p.id)}
                  onKeyDown={(e) => handleKeyActivate(e, () => navigateToPhase(p.id))}
                  role="button"
                  tabIndex={0}
                  aria-label={`Jump to ${p.label} phase`}
                  aria-current={p.id === phase ? 'step' : undefined}
                >
                  <div className="journey-step-dot">
                    {i < currentPhaseIndex ? '✓' : p.num}
                  </div>
                  <span className="journey-step-label">{p.icon} {p.label}</span>
                  {i < PHASES.length - 1 && (
                    <div className={`journey-connector ${i < currentPhaseIndex ? 'filled' : ''}`} />
                  )}
                </div>
              ))}
            </nav>

            <button
              onClick={handleToggleAudio}
              className="audio-toggle-btn-nav"
              aria-label={audioEnabled ? 'Mute audio' : 'Unmute audio'}
              aria-pressed={!audioEnabled}
              title={audioEnabled ? 'Mute Audio' : 'Unmute Audio'}
            >
              {audioEnabled ? '🔊' : '🔇'}
            </button>
          </header>
        )}

        {/* Phases */}
        {phase === 'intro' && (
          <IntroScreen
            onStart={() => navigateToPhase('wonder')}
            onSelectPhase={navigateToPhase}
          />
        )}

        {phase === 'wonder' && (
          <WonderPhase
            onComplete={handleWonderComplete}
            audioEnabled={audioEnabled}
          />
        )}

        {phase === 'story' && (
          <StoryPhase
            onComplete={handleStoryComplete}
            audioEnabled={audioEnabled}
          />
        )}

        {phase === 'simulate' && (
          <SimulatePhase
            onComplete={handleSimulateComplete}
            audioEnabled={audioEnabled}
          />
        )}

        {phase === 'play' && (
          <PlayPhase
            onComplete={handlePlayComplete}
            audioEnabled={audioEnabled}
          />
        )}

        {phase === 'reflect' && (
          <ReflectPhase
            stats={playStats}
            onRestart={handleRestart}
            onGoHome={goHome}
            audioEnabled={audioEnabled}
          />
        )}
      </div>
    </>
  );
}
