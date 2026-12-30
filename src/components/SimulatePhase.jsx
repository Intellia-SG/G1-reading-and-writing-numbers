import { useState, useCallback, useEffect } from 'react';
import { numberToWord, shuffle } from '../utils/numberWords';
import { speak, narrate, stopNarration, sounds } from '../utils/audio';
import { getStationGuidance } from '../utils/narration';

const STATIONS = [
  { id: 0, title: 'Numbers 0–10', subtitle: 'Ten-Frame Counting', icon: '🔢' },
  { id: 1, title: 'Numbers 11–20', subtitle: 'Teen Numbers', icon: '🔟' },
  { id: 2, title: 'Numbers 0–100', subtitle: 'Base-10 Blocks', icon: '🧱' },
  { id: 3, title: 'Number Words', subtitle: 'Numeral ↔ Word Matching', icon: '📝' },
];

function ItemBadge({ src, alt, fallback = '⭐' }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return <span aria-hidden="true">{fallback}</span>;
  return <img src={src} alt={alt} className="sim-star-img" onError={() => setFailed(true)} />;
}

function Station1({ audioEnabled, onNext }) {
  const [filled, setFilled] = useState(0);

  const setCount = (next) => {
    const clamped = Math.min(10, Math.max(0, next));
    setFilled(clamped);
    sounds.click();
    speak(numberToWord(clamped), audioEnabled);
  };

  const toggle = (i) => {
    const next = i < filled ? i : i + 1;
    setCount(next);
  };

  return (
    <div className="station-body">
      <div className="station-header"><h2>🔢 Counting 0 to 10</h2></div>
      <p className="station-desc">
        Tap the squares to add counters. Each filled square = <strong style={{ color: 'var(--gold)' }}>1</strong>!
      </p>
      <div className="simulate-tip">💡 Fill from left to right, top to bottom. Tap Reset anytime!</div>

      <div className="number-display">
        <span className="big-number">{filled}</span>
        <span className="number-word">{numberToWord(filled)}</span>
      </div>

      <div className="ten-frame interactive">
        {Array.from({ length: 10 }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`ten-frame-cell ${i < filled ? 'filled' : ''}`}
            onClick={() => toggle(i)}
            aria-label={`Square ${i + 1}, ${i < filled ? 'filled' : 'empty'}`}
          >
            {i < filled ? <ItemBadge src="/images/items/star.jpg" alt="star" /> : ''}
          </button>
        ))}
      </div>

      <div className="blocks-controls">
        <button type="button" className="block-control-btn" onClick={() => setCount(filled - 1)} disabled={filled === 0} aria-label="Remove one">−</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setCount(0)}>↺ Reset</button>
        <button type="button" className="block-control-btn" onClick={() => setCount(filled + 1)} disabled={filled === 10} aria-label="Add one">+</button>
      </div>

      <button type="button" className="btn btn-primary station-next-btn" onClick={onNext}>
        Next Station →
      </button>
    </div>
  );
}

function Station2({ audioEnabled, onNext }) {
  const [ones, setOnes] = useState(1);
  const num = 10 + ones;
  const isTwenty = ones === 10;

  const updateOnes = (next) => {
    const clamped = Math.min(10, Math.max(1, next));
    setOnes(clamped);
    sounds.click();
    speak(numberToWord(10 + clamped), audioEnabled);
  };

  return (
    <div className="station-body">
      <div className="station-header"><h2>🔟 Teen Numbers: 11 to 20</h2></div>
      <p className="station-desc">
        {isTwenty ? (
          <>
            <strong style={{ color: 'var(--gold)' }}>1 ten</strong> + <strong style={{ color: 'var(--gold)' }}>10 ones</strong> regroup into <strong style={{ color: 'var(--green-light)' }}>2 tens = 20</strong>!
          </>
        ) : (
          <>
            <strong style={{ color: 'var(--gold)' }}>1 ten</strong> and <strong style={{ color: 'var(--gold)' }}>{ones} one{ones !== 1 ? 's' : ''}</strong> = {num}
          </>
        )}
      </p>
      <div className="simulate-tip">
        {isTwenty
          ? '🎉 Awesome! 10 ones always bundle together to make 1 more ten!'
          : '💡 Use − and + to see how teen numbers grow from 11 to 20!'}
      </div>

      <div className="number-display">
        <span className="big-number">{num}</span>
        <span className="number-word">{numberToWord(num)}</span>
      </div>

      <div className="teen-frames-row">
        <div className="teen-frame-group">
          <div className="column-label">1 Ten (10)</div>
          <div className="ten-frame compact">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="ten-frame-cell filled compact">
                <ItemBadge src="/images/items/star.jpg" alt="" />
              </div>
            ))}
          </div>
        </div>
        <div className="teen-plus" aria-hidden="true">+</div>
        <div className="teen-frame-group">
          <div className="column-label">{isTwenty ? '1 More Ten (10)' : `${ones} One${ones !== 1 ? 's' : ''}`}</div>
          <div className={`ten-frame compact ${isTwenty ? 'regrouped' : ''}`}>
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className={`ten-frame-cell compact ${i < ones ? 'filled' : ''}`}>
                {i < ones ? <ItemBadge src="/images/items/star.jpg" alt="" /> : ''}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="blocks-controls">
        <button type="button" className="block-control-btn" onClick={() => updateOnes(ones - 1)} disabled={ones === 1} aria-label="Decrease ones">−</button>
        <span className="control-readout">{ones}</span>
        <button type="button" className="block-control-btn" onClick={() => updateOnes(ones + 1)} disabled={ones === 10} aria-label="Increase ones">+</button>
      </div>

      <button type="button" className="btn btn-primary station-next-btn" onClick={onNext}>
        Next Station →
      </button>
    </div>
  );
}

function Station3({ audioEnabled, onNext }) {
  const [tens, setTens] = useState(2);
  const [ones, setOnes] = useState(1);
  const num = tens * 10 + ones;
  const isHundred = num === 100;

  const changeTens = (delta) => {
    const nextTens = Math.min(10, Math.max(0, tens + delta));
    // Clamp ones to 0 when reaching 10 tens (100) so value never exceeds 100
    const nextOnes = nextTens === 10 ? 0 : ones;
    setTens(nextTens);
    setOnes(nextOnes);
    sounds.click();
    speak(numberToWord(nextTens * 10 + nextOnes), audioEnabled);
  };

  const changeOnes = (delta) => {
    if (tens === 10 && delta > 0) return;
    let nextOnes = ones + delta;
    let nextTens = tens;
    if (nextOnes > 9) {
      if (tens < 10) {
        nextTens = tens + 1;
        nextOnes = 0;
      } else {
        nextOnes = 0;
      }
    } else if (nextOnes < 0) {
      if (tens > 0) {
        nextTens = tens - 1;
        nextOnes = 9;
      } else {
        nextOnes = 0;
      }
    }
    setTens(nextTens);
    setOnes(nextOnes);
    sounds.click();
    speak(numberToWord(nextTens * 10 + nextOnes), audioEnabled);
  };

  return (
    <div className="station-body">
      <div className="station-header"><h2>🧱 Base-10 Blocks: 0 to 100</h2></div>
      <p className="station-desc">
        Build numbers with <strong style={{ color: '#ff9800' }}>tens sticks</strong> and <strong style={{ color: '#42a5f5' }}>unit cubes</strong>.
      </p>
      <div className="simulate-tip">
        {isHundred
          ? '💯 10 tens = 1 hundred = 100! The biggest number in Grade 1!'
          : '💡 Try building 42, your age, or keep adding ones to watch them regroup into a ten!'}
      </div>

      <div className="place-value-chart">
        <div className="pv-column">
          <span className="pv-label">Tens</span>
          <span className="pv-value" style={{ color: '#ff9800' }}>{tens}</span>
        </div>
        <div className="pv-column">
          <span className="pv-label">Ones</span>
          <span className="pv-value" style={{ color: '#42a5f5' }}>{ones}</span>
        </div>
        <div className="pv-column">
          <span className="pv-label">Number</span>
          <span className="pv-value" style={{ color: 'var(--gold)' }}>{num}</span>
        </div>
      </div>

      <div className="blocks-area">
        <div className="tens-column">
          <div className="column-label">Tens ({tens * 10})</div>
          <div className="tens-sticks-wrap">
            {tens === 0 ? (
              <span className="blocks-empty">0 sticks</span>
            ) : (
              Array.from({ length: tens }, (_, i) => <div key={i} className="ten-stick" />)
            )}
          </div>
        </div>
        <div className="ones-column">
          <div className="column-label">Ones ({ones})</div>
          <div className="unit-cubes-wrap">
            {ones === 0 ? (
              <span className="blocks-empty">0 cubes</span>
            ) : (
              Array.from({ length: ones }, (_, i) => <div key={i} className="unit-cube" />)
            )}
          </div>
        </div>
      </div>

      <div className="blocks-controls wrap">
        <div className="block-control-group">
          <span className="control-tag tens">TENS</span>
          <button type="button" className="block-control-btn" onClick={() => changeTens(-1)} disabled={tens === 0} aria-label="Remove one ten">−</button>
          <button type="button" className="block-control-btn" onClick={() => changeTens(1)} disabled={tens === 10} aria-label="Add one ten">+</button>
        </div>
        <div className="block-control-group">
          <span className="control-tag ones">ONES</span>
          <button type="button" className="block-control-btn" onClick={() => changeOnes(-1)} disabled={num === 0} aria-label="Remove one">−</button>
          <button type="button" className="block-control-btn" onClick={() => changeOnes(1)} disabled={num === 100} aria-label="Add one">+</button>
        </div>
      </div>

      <div className="pv-word-readout">
        <strong>{numberToWord(num)}</strong>
      </div>

      <button type="button" className="btn btn-primary station-next-btn" onClick={onNext}>
        Next Station →
      </button>
    </div>
  );
}

function Station4({ audioEnabled, onComplete }) {
  const nums = [3, 7, 15, 42, 68, 91];
  const [selected, setSelected] = useState(null);
  const [matched, setMatched] = useState([]);
  const [cards] = useState(() => {
    const numerals = nums.map(n => ({ type: 'numeral', value: String(n), num: n }));
    const words = nums.map(n => ({ type: 'word', value: numberToWord(n), num: n }));
    return shuffle([...numerals, ...words]);
  });
  const [wrongPair, setWrongPair] = useState(null);

  const handleClick = (card, idx) => {
    if (matched.includes(card.num)) return;
    if (selected === null) {
      setSelected({ ...card, idx });
      sounds.click();
      speak(numberToWord(card.num), audioEnabled);
      return;
    }
    if (selected.idx === idx) {
      setSelected(null);
      return;
    }
    if (selected.type === card.type) {
      setSelected({ ...card, idx });
      sounds.click();
      speak(numberToWord(card.num), audioEnabled);
      return;
    }
    if (selected.num === card.num) {
      setMatched(m => [...m, card.num]);
      sounds.correct();
      speak(numberToWord(card.num), audioEnabled);
      setSelected(null);
    } else {
      sounds.wrong();
      setWrongPair([selected.idx, idx]);
      setTimeout(() => setWrongPair(null), 500);
      setSelected(null);
    }
  };

  return (
    <div className="station-body">
      <div className="station-header"><h2>📝 Match Numerals to Words</h2></div>
      <p className="station-desc">Tap a numeral, then tap its matching word!</p>
      <div className="simulate-tip">💡 Say each number out loud to find its match!</div>

      <div className="matching-grid">
        {cards.map((card, i) => (
          <button
            key={i}
            type="button"
            className={`match-card ${matched.includes(card.num) ? 'matched' : ''} ${selected?.idx === i ? 'selected' : ''} ${wrongPair?.includes(i) ? 'wrong' : ''}`}
            onClick={() => handleClick(card, i)}
            disabled={matched.includes(card.num)}
          >
            {card.value}
          </button>
        ))}
      </div>

      <p className="station-meta">
        Matched: {matched.length} / {nums.length}
      </p>

      {matched.length === nums.length ? (
        <button type="button" className="btn btn-green btn-lg station-next-btn" onClick={onComplete} style={{ animation: 'bounceIn 0.5s ease' }}>
          🎉 Start Practice Worlds!
        </button>
      ) : (
        <button type="button" className="skip-link" onClick={onComplete} style={{ marginTop: 14 }}>
          Skip to Practice →
        </button>
      )}
    </div>
  );
}

export default function SimulatePhase({ onComplete, audioEnabled }) {
  const [station, setStation] = useState(0);

  const goToStation = useCallback((nextIdx) => {
    stopNarration();
    setStation(nextIdx);
  }, []);

  const nextStation = useCallback(() => {
    if (station < STATIONS.length - 1) goToStation(station + 1);
  }, [station, goToStation]);

  // Play guidance narration for the active station and cancel on station change / unmount
  useEffect(() => {
    let n = null;
    if (audioEnabled) {
      n = narrate(getStationGuidance(station), true);
    }
    return () => {
      if (n) n.cancel();
    };
  }, [station, audioEnabled]);

  useEffect(() => () => stopNarration(), []);

  const replayGuidance = useCallback(() => {
    if (!audioEnabled) return;
    narrate(getStationGuidance(station), true);
  }, [audioEnabled, station]);

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <h3 className="simulate-label">🧪 Simulate</h3>
        <p className="simulate-sublabel">Explore and discover — no wrong answers!</p>
      </div>

      <div className="progress-dots" role="tablist" aria-label="Simulation stations">
        {STATIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="simulate-dot-wrapper"
            onClick={() => goToStation(i)}
            aria-label={`Go to Station ${i + 1}: ${s.title}`}
            aria-selected={i === station}
            role="tab"
          >
            <div className={`progress-dot ${i === station ? 'active' : i < station ? 'completed' : ''}`} />
            <span className="simulate-dot-label">{s.icon}</span>
          </button>
        ))}
      </div>

      <div className="glass-card simulate-card" style={{ animation: 'slideUp 0.35s ease' }}>
        <div className="station-audio-row">
          <span className="station-pill">Station {station + 1} of {STATIONS.length} · {STATIONS[station].title}</span>
          <button
            type="button"
            className="mini-audio-btn"
            onClick={replayGuidance}
            disabled={!audioEnabled}
            aria-label="Replay station guidance"
            title={audioEnabled ? 'Hear guidance' : 'Audio is muted'}
          >
            🔊 Guide
          </button>
        </div>

        {station === 0 && <Station1 audioEnabled={audioEnabled} onNext={nextStation} />}
        {station === 1 && <Station2 audioEnabled={audioEnabled} onNext={nextStation} />}
        {station === 2 && <Station3 audioEnabled={audioEnabled} onNext={nextStation} />}
        {station === 3 && <Station4 audioEnabled={audioEnabled} onComplete={onComplete} />}
      </div>
    </div>
  );
}
