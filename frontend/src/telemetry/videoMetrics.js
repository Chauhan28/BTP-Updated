// Converts the payload that the Facial_recog iframe posts ('FACIAL_METRICS')
// into the fields the stuck detector understands. All fields are optional
// numbers; anything missing is simply left out.
//
// I have not seen the real payload yet, so every field lists the names to look
// for. Edit ALIASES to match what `console.log('Facial metrics received:')`
// prints. If nothing matches, this returns null and no video data is sent.

const ALIASES = {
  coverage: ['coverage', 'faceCoverage', 'faceDetectedRatio'],       // 0..1, share of frames with a face
  blinkRate: ['blinkRate', 'blink_rate', 'blinksPerMinute'],
  eyeMovement: ['eyeMovement', 'eye_movement', 'gazeShiftRate', 'saccadeRate'],
  browTension: ['browTension', 'brow_tension', 'browFurrow', 'eyebrowTension'],
  jawTension: ['jawTension', 'jaw_tension', 'jawClench'],
  headMotion: ['headMotion', 'head_motion', 'headMovement'],
  loadEstimate: ['loadEstimate', 'cognitiveLoad', 'cognitive_load', 'cognitiveLoadScore'],
};

function pick(obj, names) {
  for (const n of names) if (Number.isFinite(obj?.[n])) return obj[n];
  return undefined;
}

export function toVideoMetrics(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const src = payload.metrics && typeof payload.metrics === 'object' ? payload.metrics : payload;

  const out = {};
  let hasMetric = false;
  for (const [key, names] of Object.entries(ALIASES)) {
    const v = pick(src, names);
    if (v === undefined) continue;
    out[key] = v;
    if (key !== 'coverage') hasMetric = true;
  }
  return hasMetric ? out : null;
}
