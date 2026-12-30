import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { ITEM_IMAGES, ITEM_FALLBACK_EMOJIS } from '../utils/questionBank';
import { shuffle, numberToWord } from '../utils/numberWords';
import { sounds, speak } from '../utils/audio';

function ItemIllustration({ objectName, className = 'item-img' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = ITEM_IMAGES[objectName];
  const fallback = ITEM_FALLBACK_EMOJIS[objectName] || '⭐';

  if (!src || imgFailed) {
    return <span className="item-fallback-emoji" aria-hidden="true">{fallback}</span>;
  }

  return (
    <img
      src={src}
      alt={objectName}
      className={className}
      draggable={false}
      onError={() => setImgFailed(true)}
    />
  );
}

// Renders high-quality interactive visuals (illustrated counting objects, ten-frames, base-10 blocks)
function Visual({ question, audioEnabled }) {
  const [countedOrder, setCountedOrder] = useState([]);

  useEffect(() => {
    setCountedOrder([]);
  }, [question.id]);

  if (!question.visual) return null;

  if (question.visual === 'tenframe') {
    const objName = question.visualObject || 'stars';
    return (
      <div className="ten-frame visual-ten-frame" aria-label={`Ten-frame showing ${question.visualCount} ${objName}`}>
        {Array.from({ length: 10 }, (_, i) => {
          const isFilled = i < question.visualCount;
          const tapIdx = countedOrder.indexOf(i);
          return (
            <button
              key={i}
              type="button"
              className={`ten-frame-cell visual-cell ${isFilled ? 'filled-soft' : ''} ${tapIdx >= 0 ? 'counted' : ''}`}
              onClick={() => {
                if (!isFilled) return;
                setCountedOrder((prev) => {
                  if (prev.includes(i)) return prev;
                  const next = [...prev, i];
                  sounds.click();
                  speak(numberToWord(next.length), audioEnabled);
                  return next;
                });
              }}
              aria-label={isFilled ? `Item ${i + 1}` : `Empty box ${i + 1}`}
              tabIndex={isFilled ? 0 : -1}
            >
              {isFilled && <ItemIllustration objectName={objName} className="ten-frame-item-img" />}
              {tapIdx >= 0 && <span className="count-badge">{tapIdx + 1}</span>}
            </button>
          );
        })}
      </div>
    );
  }

  if (question.visual === 'blocks') {
    const t = question.visualTens || 0;
    const o = question.visualOnes || 0;
    return (
      <div className="blocks-area compact-blocks" aria-label={`${t} tens sticks and ${o} unit cubes`}>
        <div className="tens-column">
          <div className="column-label">Tens</div>
          <div className="tens-sticks-wrap">
            {t === 0 ? <span className="blocks-empty">0</span> : Array.from({ length: t }, (_, i) => (
              <div key={i} className="ten-stick small" />
            ))}
          </div>
        </div>
        <div className="ones-column">
          <div className="column-label">Ones</div>
          <div className="unit-cubes-wrap">
            {o === 0 ? <span className="blocks-empty">0</span> : Array.from({ length: o }, (_, i) => (
              <div key={i} className="unit-cube small" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (question.visual === 'objectBadge') {
    return (
      <div className="word-problem-badge">
        <ItemIllustration objectName={question.visualObject} className="badge-item-img" />
      </div>
    );
  }

  if (question.visual === 'objects') {
    const objName = question.visualObject || 'stars';
    if (question.visualCount === 0) {
      return <div className="empty-basket-note">Empty basket — 0 {objName}!</div>;
    }

    return (
      <div className="counting-tray">
        <div className="counting-grid">
          {Array.from({ length: question.visualCount }, (_, i) => {
            const tapIdx = countedOrder.indexOf(i);
            return (
              <button
                key={i}
                type="button"
                className={`counting-item ${tapIdx >= 0 ? 'counted' : ''}`}
                style={{ animationDelay: `${i * 0.04}s` }}
                onClick={() => {
                  setCountedOrder((prev) => {
                    if (prev.includes(i)) return prev;
                    const next = [...prev, i];
                    sounds.click();
                    speak(numberToWord(next.length), audioEnabled);
                    return next;
                  });
                }}
                aria-label={`${objName} item ${i + 1}${tapIdx >= 0 ? `, counted ${tapIdx + 1}` : ''}`}
              >
                <ItemIllustration objectName={objName} className="counting-item-img" />
                {tapIdx >= 0 && <span className="count-badge">{tapIdx + 1}</span>}
              </button>
            );
          })}
        </div>
        <div className="counting-helper">
          Tap each picture to count along!
          {countedOrder.length > 0 && (
            <button type="button" className="mini-reset-link" onClick={() => setCountedOrder([])}>
              Reset count ({countedOrder.length})
            </button>
          )}
        </div>
      </div>
    );
  }

  return null;
}

// Matching question type
function MatchingRenderer({ question, onAnswer, disabled, audioEnabled }) {
  const [selected, setSelected] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrongPair, setWrongPair] = useState(null);
  const completedRef = useRef(false);
  const wrongTimerRef = useRef(null);
  const finishTimerRef = useRef(null);

  const pairs = question.matchPairs || [];
  const allCards = useMemo(() => {
    const numerals = pairs.map(p => ({ type: 'numeral', value: p.numeral, num: parseInt(p.numeral, 10) }));
    const words = pairs.map(p => ({ type: 'word', value: p.word, num: parseInt(p.numeral, 10) }));
    return shuffle([...numerals, ...words]);
  }, [question.id]);

  useEffect(() => {
    setSelected(null);
    setMatched([]);
    setWrongPair(null);
    completedRef.current = false;
    return () => {
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
    };
  }, [question.id]);

  const handleClick = (card, idx) => {
    if (disabled || completedRef.current || matched.includes(card.num)) return;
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
      const newMatched = [...matched, card.num];
      setMatched(newMatched);
      setSelected(null);
      sounds.correct();
      if (newMatched.length === pairs.length) {
        completedRef.current = true;
        finishTimerRef.current = setTimeout(() => onAnswer(true), 450);
      }
    } else {
      sounds.wrong();
      setWrongPair([selected.idx, idx]);
      if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => setWrongPair(null), 500);
      setSelected(null);
    }
  };

  return (
    <div>
      <div className="matching-grid">
        {allCards.map((card, i) => (
          <button
            key={i}
            type="button"
            className={`match-card ${matched.includes(card.num) ? 'matched' : ''} ${selected?.idx === i ? 'selected' : ''} ${wrongPair?.includes(i) ? 'wrong' : ''}`}
            onClick={() => handleClick(card, i)}
            disabled={disabled || matched.includes(card.num)}
          >
            {card.value}
          </button>
        ))}
      </div>
      <p className="renderer-helper">Matched: {matched.length} / {pairs.length}</p>
    </div>
  );
}

// Ordering question type
function OrderingRenderer({ question, onAnswer, disabled }) {
  const [order, setOrder] = useState(() => [...question.orderNumbers]);
  const [pickIdx, setPickIdx] = useState(null);

  useEffect(() => {
    setOrder([...question.orderNumbers]);
    setPickIdx(null);
  }, [question.id]);

  const swap = (i, j) => {
    if (disabled || i === j) return;
    setOrder((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
    sounds.click();
  };

  const handleTileClick = (i) => {
    if (disabled) return;
    if (pickIdx === null) {
      setPickIdx(i);
      sounds.click();
    } else {
      swap(pickIdx, i);
      setPickIdx(null);
    }
  };

  const checkAnswer = () => {
    if (disabled) return;
    const isCorrect = order.join(',') === question.correctAnswer;
    onAnswer(isCorrect);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="ordering-row">
        {order.map((num, i) => (
          <button
            key={`${question.id}-${i}`}
            type="button"
            className={`option-btn ordering-tile ${pickIdx === i ? 'selected' : ''}`}
            onClick={() => handleTileClick(i)}
            disabled={disabled}
            aria-pressed={pickIdx === i}
          >
            <span className="ordering-pos">{i + 1}</span>
            <span>{num}</span>
          </button>
        ))}
      </div>
      <p className="renderer-helper">
        Tap two numbers to swap them. Arrange from <strong>smallest → largest</strong>.
      </p>
      <div className="ordering-actions">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => { setOrder([...question.orderNumbers]); setPickIdx(null); }}
          disabled={disabled}
        >
          ↺ Reset
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={checkAnswer} disabled={disabled}>
          Check Order ✓
        </button>
      </div>
    </div>
  );
}

// Main Question Renderer
export default function QuestionRenderer({ question, onAnswer, disabled, audioEnabled = false }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [localLocked, setLocalLocked] = useState(false);
  const answerTimerRef = useRef(null);

  const displayOptions = useMemo(() => {
    return question.options ? shuffle(question.options) : [];
  }, [question.id]);

  useEffect(() => {
    setSelectedOption(null);
    setLocalLocked(false);
    return () => {
      if (answerTimerRef.current) clearTimeout(answerTimerRef.current);
    };
  }, [question.id]);

  const isLocked = disabled || localLocked;

  const handleOptionClick = useCallback((option) => {
    if (isLocked) return;
    setLocalLocked(true);
    setSelectedOption(option);
    const isCorrect = option === question.correctAnswer;
    answerTimerRef.current = setTimeout(() => {
      onAnswer(isCorrect);
    }, 550);
  }, [isLocked, question.correctAnswer, onAnswer]);

  if (question.type === 'match_numeral_word') {
    return (
      <div>
        <p className="question-text">{question.questionText}</p>
        <MatchingRenderer question={question} onAnswer={onAnswer} disabled={isLocked} audioEnabled={audioEnabled} />
      </div>
    );
  }

  if (question.type === 'ordering') {
    return (
      <div>
        <p className="question-text">{question.questionText}</p>
        <OrderingRenderer question={question} onAnswer={onAnswer} disabled={isLocked} />
      </div>
    );
  }

  return (
    <div>
      <p className="question-text">{question.questionText}</p>
      <Visual question={question} audioEnabled={audioEnabled} />
      {displayOptions.length > 0 && (
        <div className="options-grid">
          {displayOptions.map((opt, i) => {
            let cls = 'option-btn';
            if (isLocked) cls += ' disabled';
            if (selectedOption === opt) {
              cls += opt === question.correctAnswer ? ' correct' : ' wrong';
            } else if (disabled && opt === question.correctAnswer) {
              cls += ' correct';
            }
            return (
              <button
                key={i}
                type="button"
                className={cls}
                onClick={() => handleOptionClick(opt)}
                disabled={isLocked}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
