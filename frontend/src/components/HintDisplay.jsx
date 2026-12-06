import React, { useState, useEffect, useRef } from 'react';
import './HintDisplay.css';

const HintDisplay = ({ 
  userId, 
  questionId, 
  currentQuestion, 
  currentCode,
  facialMetrics  // From facial detection
}) => {
  const [hint, setHint] = useState(null);
  const [hintCount, setHintCount] = useState(0);
  const [isSolution, setIsSolution] = useState(false);
  const [score, setScore] = useState(0);
  const lastCheckRef = useRef(0);

  useEffect(() => {
    if (!facialMetrics || !userId || !questionId) return;

    const checkStruggle = async () => {
      // Only check every 2 seconds to avoid spam
      const now = Date.now();
      if (now - lastCheckRef.current < 2000) return;
      lastCheckRef.current = now;

      try {
        const response = await fetch('/api/check-struggle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            questionId,
            facialMetrics,
            question: currentQuestion,
            currentCode
          })
        });

        const data = await response.json();
        setScore(data.score || 0);

        if (data.shouldShowHint) {
          setHint(data.hint);
          setHintCount(data.hintCount);
          setIsSolution(data.isSolution);
        }
      } catch (err) {
        console.error('Error checking struggle:', err);
      }
    };

    const interval = setInterval(checkStruggle, 2000);
    return () => clearInterval(interval);
  }, [facialMetrics, userId, questionId, currentQuestion, currentCode]);

  if (!hint) return null;

  return (
    <div className="hint-modal">
      <div className="hint-header">
        <h3>{isSolution ? '💡 Solution' : `💡 Hint ${hintCount}/5`}</h3>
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