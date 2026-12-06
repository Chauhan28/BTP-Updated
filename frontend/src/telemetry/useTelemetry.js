import { useCallback, useEffect, useRef, useState } from 'react';
import { TelemetryClient, getSessionId } from './telemetryClient';
import { FeatureCollector } from './featureCollector';

const WINDOW_MS = 5000;

/**
 * Connects an open Monaco editor to the backend's stuck detector.
 *
 *   const telemetry = useTelemetry({ editor, problem });
 *   telemetry.stuck            // latest stuck_state message (or null)
 *   telemetry.connected        // is the socket up?
 *   telemetry.sendRunResult(data, 'run' | 'submit')
 *   telemetry.sendManualStuck()
 *   telemetry.sendNudgeShown() // call when a hint/nudge is actually shown
 */
export function useTelemetry({ editor, problem, enabled = true, getVideoMetrics }) {
  const [stuck, setStuck] = useState(null);
  const [connected, setConnected] = useState(false);
  const clientRef = useRef(null);
  const videoRef = useRef(getVideoMetrics);
  videoRef.current = getVideoMetrics;

  useEffect(() => {
    if (!enabled || !editor || !problem) return undefined;

    const client = new TelemetryClient({
      hello: {
        sessionId: getSessionId(problem.id),
        problemId: problem.id,
        difficulty: problem.difficulty,
        language: 'cpp',
      },
      onState: setStuck,
      onStatus: setConnected,
    });
    const collector = new FeatureCollector({ getVideoMetrics: () => videoRef.current?.() ?? null });
    const detach = collector.attach(editor);
    client.connect();
    clientRef.current = client;

    const timer = setInterval(() => client.sendWindow(collector.flush()), WINDOW_MS);

    return () => {
      clearInterval(timer);
      detach();
      client.close();
      clientRef.current = null;
      setStuck(null);
      setConnected(false);
    };
  }, [editor, problem?.id, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // data is the JSON your /run or /submit endpoint returned.
  const sendRunResult = useCallback((data, kind = 'run') => {
    if (!data) return;
    const failure = data.firstFailure || data;
    clientRef.current?.sendEvent({
      type: 'run_result',
      kind,
      verdict: data.verdict,
      caseNum: data.caseNum ?? failure.caseNum ?? null,
      totalPassed: data.totalPassed,
      totalCases: data.totalCases,
      stderr: (data.compile?.stderr || failure.compile?.stderr || data.run?.stderr || failure.run?.stderr || '').slice(0, 1000),
    });
  }, []);

  const sendManualStuck = useCallback(() => clientRef.current?.sendEvent({ type: 'manual_stuck' }), []);
  const sendNudgeShown = useCallback(() => clientRef.current?.sendEvent({ type: 'nudge_shown' }), []);

  return { stuck, connected, sendRunResult, sendManualStuck, sendNudgeShown };
}
