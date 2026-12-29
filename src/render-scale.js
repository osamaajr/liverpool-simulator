// Only scale the 3D buffer. Keep text and controls at CSS resolution.
// Require sustained slow or fast frames so a single teleport, shader
// compile or GC pause cannot resize the buffer. Recovery is gradual.
const minimum = .72;
export function renderScale(quality) {
  let value = quality === 'fast' ? minimum : 1;
  let slow = 0, fast = 0, samples = 0;
  function reset() { slow = fast = samples = 0; }
  function sample(ms) {
    if (quality !== 'auto' || ms <= 0) return false;
    if (ms > 23) slow++;
    if (ms < 17.5) fast++;
    samples++;
    // Even devices slower than 10 fps must be able to step down.
    if (samples < 30) return false;
    const before = value;
    if (slow >= samples / 2) {
      value = Math.max(minimum, value - .1);
    } else if (samples < 120 && value < 1) {
      return false;
    } else if (fast >= samples * .85) {
      value = Math.min(1, value + .05);
    }
    reset();
    return before !== value;
  }
  return {get value(){ return value; }, reset, sample};
}
