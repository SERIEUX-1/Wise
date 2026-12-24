/**
 * Real-time F0 (YIN) + RMS processor for Wise vocal studio.
 */
class PitchProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buf = new Float32Array(2048);
    this._i = 0;
    this._silence = 0;
  }

  static get parameterDescriptors() {
    return [];
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const ch = input[0];
    for (let n = 0; n < ch.length; n++) {
      this._buf[this._i++] = ch[n];
      if (this._i >= this._buf.length) {
        this._i = 0;
        const rms = rmsOf(this._buf);
        const f0 = rms > 0.01 ? yinF0(this._buf, sampleRate) : 0;
        const voiced = rms > 0.012 && f0 > 50 && f0 < 1200;
        if (!voiced) this._silence += this._buf.length / sampleRate;
        else this._silence = 0;
        this.port.postMessage({
          f0,
          rms,
          voiced,
          silenceMs: this._silence * 1000,
          t: currentTime,
        });
      }
    }
    return true;
  }
}

function rmsOf(buf) {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}

function yinF0(buf, sr) {
  const threshold = 0.12;
  const half = Math.floor(buf.length / 2);
  const d = new Float32Array(half);
  for (let tau = 1; tau < half; tau++) {
    let sum = 0;
    for (let i = 0; i < half; i++) {
      const diff = buf[i] - buf[i + tau];
      sum += diff * diff;
    }
    d[tau] = sum;
  }
  let running = 0;
  const cmnd = new Float32Array(half);
  cmnd[0] = 1;
  for (let tau = 1; tau < half; tau++) {
    running += d[tau];
    cmnd[tau] = d[tau] * tau / (running || 1);
  }
  let tau = 2;
  for (; tau < half; tau++) {
    if (cmnd[tau] < threshold) {
      while (tau + 1 < half && cmnd[tau + 1] < cmnd[tau]) tau++;
      break;
    }
  }
  if (tau === half || cmnd[tau] >= threshold) return 0;
  const x0 = tau > 1 ? cmnd[tau - 1] : cmnd[tau];
  const x1 = cmnd[tau];
  const x2 = tau + 1 < half ? cmnd[tau + 1] : cmnd[tau];
  const better = tau + (x2 - x0) / (2 * (2 * x1 - x2 - x0) || 1);
  return sr / better;
}

registerProcessor("pitch-processor", PitchProcessor);
