// Small floating panel that shows what the stuck detector currently thinks.
// Handy for the prototype demo. Plain inline styles, so it needs no CSS setup.

const COLORS = {
  working: '#2e9e5b',
  thinking: '#c99700',
  likely_stuck: '#e07b00',
  stuck: '#d33f3f',
  away: '#7a7a7a',
  solved: '#2b7de9',
};

const LABELS = {
  working: 'Working',
  thinking: 'Thinking',
  likely_stuck: 'Likely stuck',
  stuck: 'Stuck',
  away: 'Away',
  solved: 'Solved',
};

export default function StuckDebugPanel({ stuck, connected, onManualStuck }) {
  const state = stuck?.state ?? 'working';
  const color = COLORS[state] ?? '#7a7a7a';
  const signals = stuck?.signals ?? {};

  return (
    <div style={{
      position: 'fixed', right: 16, bottom: 16, width: 260, padding: 12, zIndex: 50,
      background: '#fff', color: '#1d1d1f', border: '1px solid #ddd', borderRadius: 10,
      boxShadow: '0 4px 14px rgba(0,0,0,.12)', fontSize: 13, fontFamily: 'system-ui, sans-serif',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
        <strong>{LABELS[state] ?? state}</strong>
        <span style={{ marginLeft: 'auto', color: connected ? '#2e9e5b' : '#d33f3f' }}>
          {connected ? 'connected' : 'offline'}
        </span>
      </div>

      <div style={{ height: 6, background: '#eee', borderRadius: 3, margin: '10px 0 6px' }}>
        <div style={{ width: `${Math.round((stuck?.score ?? 0) * 100)}%`, height: '100%', background: color, borderRadius: 3 }} />
      </div>
      <div style={{ color: '#666', marginBottom: 6 }}>
        score {(stuck?.score ?? 0).toFixed(2)}
        {stuck?.stuckType ? ` · type: ${stuck.stuckType}` : ''}
        {stuck?.shouldNudge ? ' · nudge ready' : ''}
      </div>

      <div style={{ color: '#666' }}>
        editor {signals.editor ?? 0} · code {signals.code ?? 0} · run {signals.run ?? 0}
        {signals.video != null ? ` · video ${signals.video}` : ''}
      </div>

      {stuck?.reasons?.length > 0 && (
        <ul style={{ margin: '8px 0 0', paddingLeft: 16, color: '#444' }}>
          {stuck.reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
      )}

      {onManualStuck && (
        <button onClick={onManualStuck} style={{
          marginTop: 10, width: '100%', padding: '6px 0', cursor: 'pointer',
          border: '1px solid #ccc', borderRadius: 6, background: '#f6f6f6',
        }}>
          I'm stuck
        </button>
      )}
    </div>
  );
}
