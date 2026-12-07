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
  manualTrigger = 0, // Increment to request a hint directly, bypassing stuck detection
  onLoadingChange = null,
}) => {
  const [hint, setHint] = useState(null);
  const [hintCount, setHintCount] = useState(0);
  const [levelName, setLevelName] = useState('');
  const [isSolution, setIsSolution] = useState(false);
  const [score, setScore] = useState(0);
  const lastCheckRef = useRef(0);
  const lastNudgeSeqRef = useRef(null);
  const lastManualTriggerRef = useRef(0);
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

  // Direct "I'm Stuck" button path (bypasses stuck detection)
  const requestDirectHint = useCallback(async () => {
    if (!userId || !questionId || inFlightRef.current) return;
    inFlightRef.current = true;
    onLoadingChange?.(true);

    try {
      const response = await fetch('/api/hints/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          questionId,
          question: currentQuestion,
          currentCode,
          failingTest,
        }),
      });

      const data = await response.json();
      if (data.hint) {
        setHint(data.hint);
        setHintCount(data.hintCount || data.hintNumber || 1);
        setLevelName(data.levelName || '');
        setIsSolution(Boolean(data.isSolution));
        onHintShown?.();
      } else if (data.error) {
        setHint(`Could not generate hint: ${data.error}`);
        setLevelName('Error');
        setIsSolution(false);
      }
    } catch (err) {
      console.error('Error generating direct hint:', err);
      setHint(`Could not generate hint: ${err.message}`);
      setLevelName('Error');
      setIsSolution(false);
    } finally {
      inFlightRef.current = false;
      onLoadingChange?.(false);
    }
  }, [userId, questionId, currentQuestion, currentCode, failingTest, onHintShown, onLoadingChange]);

  useEffect(() => {
    if (!manualTrigger || manualTrigger === lastManualTriggerRef.current) return;
    lastManualTriggerRef.current = manualTrigger;
    requestDirectHint();
  }, [manualTrigger, requestDirectHint]);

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
