/** Showcase snapshots of the apps' Web Audio recipes. They are examples, not a shared app API.
 * Voice: Tangi Voice/src/app/opening/tangiHello.ts and src/app/theme/readySound.ts.
 * Tweak: Tangi Studio/src/tweak-b/Hero.jsx. Keep these in step with those sources when they change. */
export type SoundExample = "hello" | "ding" | "chime" | "tweak";

/** Schedule a sound in a context started by a deliberate click. Returns its duration in seconds. */
export function scheduleSound(ac: AudioContext, kind: SoundExample): number {
  const start = ac.currentTime;
  if (kind === "hello") {
    // peelVoice timing from Voice's first-run splash; all four hello parts are enabled.
    const out = ac.createGain();
    out.gain.value = 0.22 * 0.5;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2600;
    filter.connect(out).connect(ac.destination);
    const at = (seconds: number) => start + 0.05 + seconds;
    const syl = (when: number, dur: number, from: number, to: number, level = 1) => {
      const t = at(when);
      const env = ac.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(level, t + Math.min(0.025, dur / 3));
      env.gain.setValueAtTime(level, t + dur * 0.6);
      env.gain.exponentialRampToValueAtTime(0.001, t + dur);
      env.connect(filter);
      for (const [type, mult, gain] of [["triangle", 1, 1], ["sine", 2, 0.25]] as const) {
        const osc = ac.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(from * mult, t);
        osc.frequency.exponentialRampToValueAtTime(to * mult, t + dur);
        const g = ac.createGain();
        g.gain.value = gain;
        osc.connect(g).connect(env);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      }
    };
    syl(0.1, 0.18, 520 * 0.9, 520 * 1.25, 0.7);
    const n = Math.max(3, Math.round((1.45 - 0.9) / 0.1));
    const step = (1.45 - 0.9) / n;
    const shape = [1, 1.15, 0.95, 1.25, 1.05, 0.9, 1.2, 1];
    for (let i = 0; i < n; i++) {
      const pitch = (i % 3 === 2 ? 330 : 520) * shape[i % shape.length];
      syl(0.9 + i * step, step * 0.8, pitch, pitch * (i % 2 ? 0.92 : 1.08));
    }
    const whoosh = ac.createOscillator();
    const whooshGain = ac.createGain();
    const gather = at(1.5);
    whoosh.type = "sine";
    whoosh.frequency.setValueAtTime(260, gather);
    whoosh.frequency.exponentialRampToValueAtTime(1100, gather + 0.22);
    whooshGain.gain.setValueAtTime(0, gather);
    whooshGain.gain.linearRampToValueAtTime(0.35, gather + 0.15);
    whooshGain.gain.linearRampToValueAtTime(0, gather + 0.24);
    whoosh.connect(whooshGain).connect(filter);
    whoosh.start(gather);
    whoosh.stop(gather + 0.26);
    const pop = at(1.75);
    const len = Math.floor(ac.sampleRate * 0.08);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const noise = ac.createBufferSource();
    noise.buffer = buf;
    const band = ac.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 1800;
    const noiseGain = ac.createGain();
    noiseGain.gain.value = 0.9;
    noise.connect(band).connect(noiseGain).connect(out);
    noise.start(pop);
    const thump = ac.createOscillator();
    const thumpGain = ac.createGain();
    thump.frequency.setValueAtTime(200, pop);
    thump.frequency.exponentialRampToValueAtTime(60, pop + 0.12);
    thumpGain.gain.setValueAtTime(0.8, pop);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, pop + 0.14);
    thump.connect(thumpGain).connect(out);
    thump.start(pop);
    thump.stop(pop + 0.16);
    const y = 1.75 + 0.12;
    syl(y, 0.11, 330 * 0.95, 330 * 1.05, 0.8);
    syl(y + 0.13, 0.26, 330 * 1.1, 330 * 1.4, 0.8);
    syl(y + 0.04, 0.11, 520 * 0.95, 520 * 1.05, 0.8);
    syl(y + 0.17, 0.3, 520 * 1.1, 520 * 1.5, 0.8);
    return 2.9;
  }
  if (kind === "tweak") {
    // Three successive hits, then the landing page's finishing chord.
    const tone = (freq: number, at: number, opts: { type?: OscillatorType; gain?: number; attack?: number; decay?: number; to?: number } = {}) => {
      const { type = "sine", gain = 0.08, attack = 0.008, decay = 1.1, to } = opts;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, at);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, at + decay * 0.6);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(gain, at + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
      osc.connect(g).connect(ac.destination);
      osc.start(at);
      osc.stop(at + decay + 0.05);
    };
    [659.25, 783.99, 1046.5].forEach((note, i) => {
      const t = start + 0.005 + i * 1.35;
      tone(210, t, { gain: 0.22, attack: 0.004, decay: 0.2, to: 92 });
      tone(900, t, { type: "triangle", gain: 0.025, attack: 0.002, decay: 0.05 });
      tone(note, t + 0.07, { gain: 0.07, decay: 1.2 });
      tone(note * 2, t + 0.07, { gain: 0.015, decay: 0.6 });
      if (i === 2) [1318.5, 1567.98].forEach((f, j) => tone(f, t + 0.19 + j * 0.09, { gain: 0.045, decay: 1.4 }));
    });
    return 4.5;
  }
  // Voice's ready sounds use a common bell and a 0.9 output gain.
  const out = ac.createGain();
  out.gain.value = 0.9;
  out.connect(ac.destination);
  const tone = (freq: number, at: number, dur: number, gain: number) => {
    const t = start + at;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  };
  const bell = (freq: number, at: number, dur: number, gain: number) => {
    tone(freq, at, dur, gain);
    tone(freq * 2, at, dur * 0.6, gain * 0.25);
    tone(freq * 3.01, at, dur * 0.35, gain * 0.08);
  };
  if (kind === "ding") bell(1318.5, 0, 1.2, 0.3);
  else { bell(783.99, 0, 0.7, 0.26); bell(1046.5, 0.13, 1, 0.28); }
  return 1.4;
}
