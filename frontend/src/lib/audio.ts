export type PitchFrame = {
  f0: number;
  rms: number;
  voiced: boolean;
  silenceMs: number;
  t: number;
};

export async function startAnalyzer(
  onFrame: (f: PitchFrame) => void
): Promise<{ ctx: AudioContext; stream: MediaStream; node: AudioWorkletNode; stop: () => Promise<void> }> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
  });
  const ctx = new AudioContext();
  await ctx.audioWorklet.addModule("/worklets/pitch-processor.js");
  const src = ctx.createMediaStreamSource(stream);
  const node = new AudioWorkletNode(ctx, "pitch-processor");
  const mute = ctx.createGain();
  mute.gain.value = 0;
  node.port.onmessage = (ev) => onFrame(ev.data as PitchFrame);
  src.connect(node);
  node.connect(mute);
  mute.connect(ctx.destination);
  return {
    ctx,
    stream,
    node,
    stop: async () => {
      node.port.onmessage = null;
      src.disconnect();
      node.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      await ctx.close();
    },
  };
}

export function hzToNote(hz: number): string {
  if (!hz) return "—";
  const a4 = 440;
  const n = Math.round(12 * Math.log2(hz / a4)) + 69;
  const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const name = names[((n % 12) + 12) % 12];
  const oct = Math.floor(n / 12) - 1;
  return `${name}${oct}`;
}

export function centsOff(hz: number, target: number): number {
  if (!hz || !target) return 0;
  return 1200 * Math.log2(hz / target);
}

export function estimateFormantEnergy(analyser: AnalyserNode, ctx: AudioContext, lo: number, hi: number): number {
  const buf = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(buf);
  const nyquist = ctx.sampleRate / 2;
  let sum = 0;
  let n = 0;
  for (let i = 0; i < buf.length; i++) {
    const f = (i / buf.length) * nyquist;
    if (f >= lo && f <= hi) {
      sum += buf[i];
      n++;
    }
  }
  return n ? sum / n / 255 : 0;
}
