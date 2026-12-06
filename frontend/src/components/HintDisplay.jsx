import React, { useState, useEffect, useRef, useCallback } from 'react';
import './HintDisplay.css';

const HintDisplay = ({
  userId,
  questionId,
  currentQuestion,
  currentCode,
  facialMetrics, // From facial detection
  stuckState = null, // From StuckDetector WebSocket telemetry
  failingTest = null, // Latest failing run/submit test case
  onHintShown = null, // Notifies telemetry that a hint was displayed
}) => {
  const [hint, setHint] = useState(null);
  const [hintCount, setHintCount] = useState(0);
  const [levelName, setLevelName] = useState('');
  const [isSolution, setIsSolution] = useState(false);
  const [score, setScore] = useState(0);
  const lastCheckRef = useRef(0);
  const lastNudgeSeqRef = useRef(null);
  const inFlightRef = useRef(false);

  const requestStruggleCheck = useCallback(async () => {
    if (!userId || !questionId || inFlightRef.current) return;
    inFlightRef.current = true;

    try {
      const response = await fetch('/api/check-struggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          questionId,
          facialMetrics: facialMetrics || null,
          stuckState: stuckState || null,
          question: currentQuestion,
          currentCode,
          failingTest,
        }),
      });

      const data = await response.json();
      if (typeof data.score === 'number') {
        setScore(data.score);
      }

      if (data.shouldShowHint && data.hint) {
        setHint(data.hint);
        setHintCount(data.hintCount || data.hintNumber || 1);
        setLevelName(data.levelName || '');
        setIsSolution(Boolean(data.isSolution));
        onHintShown?.();
      }
    } catch (err) {
      console.error('Error checking struggle:', err);
    } finally {
      inFlightRef.current = false;
    }
  }, [userId, questionId, facialMetrics, stuckState, currentQuestion, currentCode, failingTest, onHintShown]);

  // Facial metrics polling path
  useEffect(() => {
    if (!facialMetrics || !userId || !questionId) return undefined;

    const checkStruggle = () => {
      const now = Date.now();
      if (now - lastCheckRef.current < 2000) return;
      lastCheckRef.current = now;
      requestStruggleCheck();
    };

    const interval = setInterval(checkStruggle, 2000);
    return () => clearInterval(interval);
  }, [facialMetrics, userId, questionId, requestStruggleCheck]);

  // Telemetry StuckDetector nudge path
  useEffect(() => {
    if (!stuckState?.shouldNudge || !userId || !questionId) return;
    if (lastNudgeSeqRef.current === stuckState.seq) return;
    lastNudgeSeqRef.current = stuckState.seq;
    requestStruggleCheck();
  }, [stuckState, userId, questionId, requestStruggleCheck]);

  if (!hint) return null;

  return (
    <div className="hint-modal">
      <div className="hint-header">
        <h3>
          {isSolution
            ? '💡 Solution'
            : `💡 Hint ${hintCount}/5${levelName ? ` · ${levelName}` : ''}`}
        </h3>
        <button onClick={() => setHint(null)}>×</button>
      </div>
      <div className="hint-content">
        <p>{hint}</p>
      </div>
      <button className="hint-dismiss" onClick={() => setHint(null)}>
        Continue
      </button>
    </div>
  );
};

export default HintDisplay;
