// hearmotion: sound for your product, made in code. No audio files, no dependencies.
// Sound that moves with your motion: give play() an animating element and movement cues follow its real speed,
// frame by frame. Fast is louder and brighter, slow is softer, and when it stops, the sound stops.
// The same cue on the same element always sounds the same.
// Silent until enable() is called; the choice and the volume are remembered.

const KEY = 'hearmotion', VOLUME = 'hearmotion-volume';

// A cue is data: layers that start together (unless offset), each with its own envelope.
// Layer: { tone: Hz, wave } or { noise: Hz, color, filter, q }, plus glide, glideTime, attack, decay, peak,
// offset, sustain, release, hold, tremolo: { rate, depth }, partials: [[ratio, level, decayScale]],
// from: 'normal' | 'strong' (the lowest emphasis it plays at).
// Cue: { layers, gain, room, minInterval, retrigger, length }.
export const CUES = {
  tap: { layers: [
    { noise: 3200, decay: 0.015, peak: 0.2 },
    { tone: 620, wave: 'triangle', decay: 0.05, peak: 0.1, from: 'normal' },
    { tone: 300, glide: 160, glideTime: 0.03, decay: 0.07, peak: 0.12, from: 'strong' },
  ] },
  type: { minInterval: 0.035, layers: [{ noise: 4000, q: 1.5, decay: 0.01, peak: 0.12 }] },
  enter: { layers: [
    { noise: 2200, decay: 0.02, peak: 0.2 },
    { tone: 440, wave: 'triangle', decay: 0.07, peak: 0.1 },
  ] },
  select: { layers: [
    { noise: 5000, decay: 0.008, peak: 0.08, from: 'normal' },
    { tone: 980, decay: 0.08, peak: 0.08 },
  ] },
  tick: { minInterval: 0.03, layers: [{ tone: 1800, wave: 'triangle', decay: 0.02, peak: 0.05 }] },
  on: { layers: [
    { tone: 520, glide: 780, decay: 0.12, peak: 0.12 },
    { noise: 4000, decay: 0.01, peak: 0.08, from: 'strong' },
  ] },
  off: { layers: [{ tone: 780, glide: 520, decay: 0.12, peak: 0.1 }] },
  open: { moves: true, layers: [
    { noise: 500, color: 'pink', glide: 2400, q: 0.8, attack: 0.06, decay: 0.12, peak: 0.12 },
    // Two voices rising a fifth apart; close brings them back down
    { tone: 392, glide: 587, glideTime: 0.16, attack: 0.04, decay: 0.16, peak: 0.03, from: 'normal' },
    { tone: 587, glide: 880, glideTime: 0.16, attack: 0.04, decay: 0.14, peak: 0.014, from: 'normal' },
    { tone: 880, offset: 0.1, decay: 0.15, peak: 0.06, from: 'normal' },
  ] },
  close: { moves: true, layers: [
    { noise: 2400, color: 'pink', glide: 500, q: 0.8, attack: 0.05, decay: 0.11, peak: 0.12 },
    { tone: 587, glide: 392, glideTime: 0.15, attack: 0.03, decay: 0.15, peak: 0.03, from: 'normal' },
    { tone: 880, glide: 587, glideTime: 0.15, attack: 0.03, decay: 0.13, peak: 0.014, from: 'normal' },
    { tone: 600, offset: 0.08, decay: 0.12, peak: 0.06, from: 'normal' },
  ] },
  // Something grows into place: a low, warm swell
  expand: { moves: true, layers: [
    { noise: 250, color: 'pink', glide: 1000, q: 0.7, attack: 0.08, decay: 0.2, peak: 0.12 },
    { tone: 220, glide: 330, wave: 'triangle', glideTime: 0.22, attack: 0.05, decay: 0.22, peak: 0.032, from: 'normal' },
    { tone: 330, glide: 440, glideTime: 0.22, attack: 0.05, decay: 0.2, peak: 0.02, from: 'normal' },
  ] },
  // A page or curtain sweeps across: deep and wide
  wipe: { moves: true, layers: [
    { noise: 180, color: 'pink', glide: 1100, q: 0.5, attack: 0.12, decay: 0.3, peak: 0.12 },
    { tone: 110, glide: 165, wave: 'triangle', glideTime: 0.35, attack: 0.08, decay: 0.32, peak: 0.04, from: 'normal' },
    { tone: 330, glide: 494, glideTime: 0.35, attack: 0.08, decay: 0.3, peak: 0.012, from: 'normal' },
  ] },
  // Something elastic: bend makes the pitch lean up with speed, so every wobble is a wobble
  spring: { moves: true, layers: [
    { tone: 294, glide: 392, bend: 7, wave: 'triangle', glideTime: 0.12, attack: 0.01, decay: 0.2, peak: 0.032 },
    { tone: 588, glide: 784, bend: 7, glideTime: 0.12, attack: 0.01, decay: 0.14, peak: 0.01, from: 'normal' },
    { noise: 600, color: 'pink', glide: 1200, q: 0.8, attack: 0.02, decay: 0.08, peak: 0.05, from: 'normal' },
  ] },
  // In the hand: dragging, scrolling, throwing. Hold it with start('drag', { follow: el })
  drag: { moves: true, layers: [
    { noise: 500, color: 'pink', glide: 620, q: 0.6, attack: 0.04, decay: 0.12, peak: 0.1 },
    { tone: 262, glide: 294, bend: 9, attack: 0.03, decay: 0.14, peak: 0.022, from: 'normal' },
  ] },
  // Letters, cards or rows appearing one by one: a note for each, climbing a scale
  reveal: { steps: true, retrigger: 'stack', minInterval: 0, room: 1.6, gain: 0.55, layers: [
    { tone: 440, attack: 0.003, decay: 0.28, peak: 0.08, partials: [[2, 0.2]] },
    { noise: 3000, decay: 0.012, peak: 0.05, from: 'normal' },
  ] },
  // Something flies off: light and airy, up an octave
  send: { moves: true, layers: [
    { noise: 900, color: 'pink', glide: 4200, q: 0.8, attack: 0.04, decay: 0.16, peak: 0.12 },
    { tone: 523, glide: 1047, glideTime: 0.18, attack: 0.03, decay: 0.17, peak: 0.026, from: 'normal' },
  ] },
  // Something falls into place: down an octave, into the low end
  drop: { moves: true, layers: [
    { noise: 1400, color: 'pink', glide: 260, q: 0.7, attack: 0.03, decay: 0.16, peak: 0.12 },
    { tone: 440, glide: 220, wave: 'triangle', glideTime: 0.17, attack: 0.02, decay: 0.2, peak: 0.036, from: 'normal' },
  ] },
  success: { room: 1.5, gain: 0.5, layers: [
    { tone: 660, decay: 0.3, peak: 0.1, partials: [[2.76, 0.25]] },
    { tone: 830, offset: 0.07, decay: 0.3, peak: 0.1, partials: [[2.76, 0.25]], from: 'normal' },
    { tone: 990, offset: 0.14, decay: 0.35, peak: 0.1, partials: [[2.76, 0.25]] },
    { tone: 1320, offset: 0.21, decay: 0.6, peak: 0.07, partials: [[2.76, 0.2]], from: 'strong' },
  ] },
  warning: { gain: 0.6, layers: [
    { tone: 520, wave: 'triangle', decay: 0.16, peak: 0.1 },
    { tone: 520, wave: 'triangle', offset: 0.14, decay: 0.16, peak: 0.1, from: 'normal' },
  ] },
  error: { gain: 0.55, layers: [
    { tone: 440, wave: 'triangle', decay: 0.14, peak: 0.1 },
    { tone: 330, wave: 'triangle', offset: 0.1, decay: 0.22, peak: 0.12 },
    { tone: 160, glide: 70, decay: 0.12, peak: 0.15, from: 'normal' }, // a low thud underneath
  ] },
  notify: { room: 1.5, gain: 0.6, layers: [
    { tone: 990, decay: 0.5, peak: 0.09, partials: [[2.76, 0.25]] },
    { tone: 1320, offset: 0.11, decay: 0.6, peak: 0.08, partials: [[2.76, 0.25]] },
  ] },
  // A page or view change; direction: 'back' falls instead of rising
  navigate: { moves: true, layers: [
    { noise: 400, color: 'pink', glide: 1600, q: 0.7, attack: 0.08, decay: 0.16, peak: 0.12 },
    { tone: 520, glide: 700, glideTime: 0.2, attack: 0.04, decay: 0.2, peak: 0.03, from: 'normal' },
  ] },
  // A result is there, nothing confirmed
  ready: { room: 2, layers: [{ tone: 784, attack: 0.004, decay: 0.7, peak: 0.09, partials: [[2.76, 0.2], [5.4, 0.06, 0.25]] }] },
  // Blocked until someone answers: rings longest
  attention: { room: 2, gain: 0.75, layers: [
    { tone: 1568, attack: 0.003, decay: 1.4, peak: 0.08, partials: [[2.76, 0.25], [5.4, 0.08, 0.25]] },
    { tone: 1568, offset: 0.18, attack: 0.003, decay: 1.2, peak: 0.05, partials: [[2.76, 0.2]], from: 'strong' },
  ] },
  // A number animating: one breath that rises with it. Pass duration (ms) to match the animation, direction: 'back' to fall.
  count: { length: 0.8, layers: [
    { noise: 600, color: 'pink', glide: 2400, glideTime: 0.8, q: 2, attack: 0.3, decay: 0.5, peak: 0.08 },
    { tone: 440, glide: 660, glideTime: 0.8, attack: 0.3, decay: 0.5, peak: 0.025 },
  ] },
  // Held: start('loading') breathes until release()
  loading: { retrigger: 'stack', gain: 0.45, layers: [
    { tone: 330, attack: 0.4, sustain: 0.8, release: 0.4, peak: 0.04, tremolo: { rate: 1.6, depth: 0.5 } },
    { tone: 495, attack: 0.4, sustain: 0.8, release: 0.4, peak: 0.03, tremolo: { rate: 1.6, depth: 0.5 } },
  ] },
};
CUES.toggle = CUES.on;

const EMPHASIS = { subtle: [0, 0.8], normal: [1, 1], strong: [2, 1.4] }; // [arrangement rank, level]
const RANK = { normal: 1, strong: 2 };

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// A control ~120px across plays at natural pitch; bigger is lower. Clamped to stay musical.
export const pitchFor = (w, h) => clamp(Math.sqrt(120 / Math.max(1, Math.sqrt(w * h))), 0.5, 2);

const kept = {}; // where storage is blocked, choices last until the page closes
function store(k, v) {
  if (v !== undefined) kept[k] = String(v);
  try {
    if (v === undefined) return localStorage.getItem(k) ?? kept[k];
    localStorage.setItem(k, v);
  } catch { return kept[k]; }
}
export const enabled = () => store(KEY) === 'on';
export function enable(on = true) {
  store(KEY, on ? 'on' : 'off');
  if (on) try { audio(); } catch { /* no audio */ }
  else if (bus) bus.out.gain.setTargetAtTime(0, ctx.currentTime, 0.02); // hush what is still playing, like a held loading
}
export const volume = () => { const v = parseFloat(store(VOLUME) ?? 0.7); return Number.isNaN(v) ? 0.7 : clamp(v, 0, 1); };
export function setVolume(v) {
  if (Number.isNaN(Number(v))) return;
  store(VOLUME, clamp(v, 0, 1));
  if (bus && enabled()) bus.out.gain.setTargetAtTime(volume(), ctx.currentTime, 0.02);
}

let ctx, bus, idle, liveEnd = 0, stirred = 0;

// A fixed random sequence (mulberry32): the noise is the same on every load, so every cue is too
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const last = new Map(), playing = new Map(), holding = new Set();

function audio() {
  if (!ctx) {
    ctx = new AudioContext(); bus = makeBus(ctx, volume());
    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll'].forEach((t) => addEventListener(t, stir, { passive: true, capture: true }));
  }
  stirred = performance.now();
  bus.out.gain.setTargetAtTime(volume(), ctx.currentTime, 0.02); // may have been hushed, or changed in another tab
  if (ctx.state !== 'running') ctx.resume(); // suspended, or interrupted by a call on iOS
}

// Waking a suspended context takes a few hundred ms, longer than a short sound. So wake it at the first sign of the
// visitor, who has to move, scroll or type before most sounds.
function stir() {
  stirred = performance.now();
  if (ctx.state === 'running' || !enabled() || navigator.userActivation?.hasBeenActive === false) return;
  audio();
  rest();
}

// Nothing sounding and nobody there for 30 s, or sound turned off: suspend the context so it stops using the CPU
function rest() {
  clearTimeout(idle);
  idle = setTimeout(() => {
    if (!holding.size && ctx.currentTime > liveEnd + 1 && (!enabled() || performance.now() - stirred > 30000)) ctx.suspend();
    else rest();
  }, 2000);
}

// Master chain: cut rumble, even out peaks, then volume. Plus a short, quiet room every cue can send to.
function makeBus(c, vol) {
  const input = c.createBiquadFilter();
  input.type = 'highpass'; input.frequency.value = 35;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.002; comp.release.value = 0.12;
  const out = c.createGain();
  out.gain.value = vol;
  input.connect(comp).connect(out).connect(c.destination);
  const room = c.createConvolver(), wet = c.createGain();
  const rnd = seeded(7);
  room.buffer = fill(c, 2, 0.4, (d) => { for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * (1 - i / d.length) ** 4; });
  wet.gain.value = 0.1;
  room.connect(wet).connect(input);
  const noise = {
    white: fill(c, 1, 1, (d) => { for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }),
    // Pink: Paul Kellet's filter, softer on top
    pink: fill(c, 1, 1, (d) => {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < d.length; i++) {
        const w = rnd() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
    }),
    // Brown: a leaky random walk, mostly low rumble
    brown: fill(c, 1, 1, (d) => { let x = 0; for (let i = 0; i < d.length; i++) d[i] = (x = (x + 0.02 * (rnd() * 2 - 1)) / 1.02) * 3.5; }),
  };
  return { input, room, out, noise };
}

function fill(c, channels, seconds, write) {
  const b = c.createBuffer(channels, Math.ceil(c.sampleRate * seconds), c.sampleRate);
  for (let i = 0; i < channels; i++) write(b.getChannelData(i));
  return b;
}

// Partials become their own quieter, shorter layers
const expand = (layers) => layers.flatMap((L) => [L, ...(L.partials ?? []).map(([r, lv, ds = 0.4]) => ({
  ...L, tone: L.tone * r, glide: L.glide && L.glide * r, peak: (L.peak ?? 0.1) * lv, decay: (L.decay ?? 0.2) * ds, partials: undefined,
}))]);

// When a layer goes silent, in seconds after the cue starts (Infinity if held)
function lengthOf(L, s, held) {
  const body = (L.offset ?? 0) + (L.attack ?? 0.002) + (L.decay ?? 0.2);
  if (!L.sustain) return body * s;
  return held ? Infinity : (body + (L.hold ?? 0.4) + (L.release ?? 0.15)) * s;
}

// Build one play of a cue into context c. o: { at, k (pitch), level, rank, pan, stretch, held }.
function render(c, b, cue, o) {
  const vg = c.createGain(), pan = c.createStereoPanner(), send = c.createGain();
  vg.gain.value = (cue.gain ?? 1) * o.level;
  pan.pan.value = clamp(o.pan, -1, 1);
  send.gain.value = cue.room ?? 1;
  vg.connect(pan).connect(b.input);
  pan.connect(send).connect(b.room);
  const s = o.stretch, parts = [];
  let end = o.at;
  for (let L of expand(cue.layers)) {
    if (L.from && RANK[L.from] > o.rank) continue;
    if (o.back && L.glide) L = { ...L, tone: L.tone != null ? L.glide : undefined, noise: L.noise != null ? L.glide : undefined, glide: L.tone ?? L.noise };
    const t = o.at + (L.offset ?? 0) * s, a = (L.attack ?? 0.002) * s, d = (L.decay ?? 0.2) * s, peak = L.peak ?? 0.1;
    const g = c.createGain(), nodes = [];
    let src;
    if (L.tone != null) {
      src = c.createOscillator();
      src.type = L.wave ?? 'sine';
      src.frequency.setValueAtTime(L.tone * o.k, t);
      if (L.glide) src.frequency.exponentialRampToValueAtTime(L.glide * o.k, t + (L.glideTime ?? 0.04) * s);
      src.connect(g);
    } else {
      src = c.createBufferSource();
      src.buffer = b.noise[L.color ?? 'white'];
      src.loop = true;
      const fl = c.createBiquadFilter();
      fl.type = L.filter ?? 'bandpass'; fl.Q.value = L.q ?? 1;
      fl.frequency.setValueAtTime(L.noise * o.k, t);
      if (L.glide) fl.frequency.exponentialRampToValueAtTime(L.glide * o.k, t + (L.glideTime ?? (L.attack ?? 0) + (L.decay ?? 0.2)) * s);
      src.connect(fl).connect(g);
    }
    nodes.push(src);
    let tail = g;
    if (L.tremolo) {
      const tg = c.createGain(), lfo = c.createOscillator(), depth = c.createGain();
      tg.gain.value = 1 - L.tremolo.depth / 2;
      depth.gain.value = L.tremolo.depth / 2;
      lfo.frequency.value = L.tremolo.rate;
      lfo.connect(depth).connect(tg.gain);
      g.connect(tg);
      tail = tg;
      nodes.push(lfo);
    }
    tail.connect(vg);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    const rel = (L.release ?? 0.15) * s, stop = o.at + lengthOf(L, s, o.held);
    if (!L.sustain) g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    else {
      g.gain.setTargetAtTime(Math.max(peak * L.sustain, 0.0002), t + a, d / 3);
      if (!o.held) g.gain.setTargetAtTime(0.0001, stop - rel, rel / 4);
    }
    for (const n of nodes) {
      n.start(t);
      if (stop < Infinity) n.stop(stop + 0.05);
    }
    if (stop < Infinity) end = Math.max(end, stop);
    parts.push({ g, nodes, rel, held: stop === Infinity });
  }
  const kill = (at) => parts.forEach((p) => p.nodes.forEach((n) => { try { n.stop(at); } catch { /* already stopped */ } }));
  let done = false;
  return {
    end,
    pan: pan.pan,
    // Let held layers fall away over their release
    release() {
      if (done) return;
      done = true;
      const at = c.currentTime;
      for (const p of parts) if (p.held) {
        p.g.gain.setTargetAtTime(0.0001, at, p.rel / 4);
        p.nodes.forEach((n) => n.stop(at + p.rel * 1.5));
      }
      liveEnd = Math.max(liveEnd, at + 1);
    },
    // Cut short, without a click
    fade(at) {
      done = true;
      vg.gain.cancelScheduledValues(at);
      vg.gain.setTargetAtTime(0, at, 0.01);
      kill(at + 0.08);
    },
  };
}

const resolve = (cue) => (typeof cue === 'string' ? CUES[cue] : cue);
const attr = (el, name) => el?.closest(`[data-hear-${name}]`)?.getAttribute(`data-hear-${name}`);

// How long a cue lasts unstretched
const naturalLength = (cue) => cue.length ?? Math.max(...expand(cue.layers).map((L) => lengthOf(L, 1, false)));

// Where and how loud: play options plus the element's size, position and data-hear-* attributes
function shape(o) {
  const el = o.el, dir = o.direction === 'back' ? -1 : o.direction === 'forward' ? 1 : 0; // a small step that way
  let semis = (o.pitch ?? 0) + Number(attr(el, 'pitch') ?? 0) + dir, pan = o.pan;
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.width && r.height) semis += 6 * Math.log2(pitchFor(r.width, r.height)); // on controls, size only nudges pitch
    if (r.width || r.height) pan ??= clamp(((r.left + r.width / 2) / innerWidth) * 2 - 1, -1, 1) * 0.5;
  }
  return { semis, pan: pan ?? 0, dir, emphasis: o.emphasis ?? attr(el, 'emphasis') ?? 'normal',
    volume: (o.volume ?? 1) * Number(attr(el, 'volume') ?? 1) * (o.force ?? 1) };
}

// Turn play options into render parameters
function params(cue, o, at, held) {
  const sh = shape(o), [rank, lv] = EMPHASIS[sh.emphasis] ?? EMPHASIS.normal;
  return {
    at, held, rank, pan: sh.pan, back: sh.dir < 0, k: 2 ** (sh.semis / 12), level: lv * sh.volume,
    // duration (ms) stretches the cue to last that long, from 80 ms to 4 s
    stretch: o.duration && o.duration < Infinity ? clamp(o.duration, 80, 4000) / 1000 / naturalLength(cue) : o.stretch ?? 1,
  };
}

const silent = { end: 0, release() {}, fade() {} };

function voice(cue, o, held) {
  const def = resolve(cue);
  if (!def || !enabled()) return silent;
  const key = typeof cue === 'string' ? cue : def, now = performance.now();
  if (!held) {
    if (now - (last.get(key) ?? -Infinity) < (def.minInterval ?? 0.02) * 1000) return silent;
    last.set(key, now);
  }
  try {
    audio();
    // Before the first click browsers hold audio back, and would let it all out at that click: too late, so drop it
    if (!held && ctx.state !== 'running' && navigator.userActivation?.hasBeenActive === false) return silent;
    if (o.clock && def.moves) return drive(cue, def, key, o);
    const at = ctx.currentTime + 0.005 + (o.delay ?? 0);
    if ((def.retrigger ?? 'replace') === 'replace') playing.get(key)?.fade(at);
    const v = render(ctx, bus, def, params(def, o, at, held));
    playing.set(key, v);
    liveEnd = Math.max(liveEnd, v.end);
    if (held) {
      holding.add(v);
      const release = v.release;
      v.release = () => { holding.delete(v); release(); };
    }
    if (o.track && o.pan == null) travel(v, o.track);
    rest();
    return v;
  } catch { return silent; }
}

// ---- Motion: fit a sound to an animation

const live = (a) => a.playState === 'running' || a.playState === 'pending';
// Milliseconds until an animation ends, at its playback rate; Infinity for endless ones
function left(a) {
  const t = a.effect?.getComputedTiming?.();
  if (!t) return 0;
  if (a.playbackRate < 0) return ((a.currentTime ?? t.endTime) - t.delay) / -a.playbackRate; // runs back to its start
  return (t.endTime - (a.currentTime ?? 0)) / (a.playbackRate || 1);
}
// The animation to follow: the one given, or the longest finite one running on an element or inside it
function motionOf(target) {
  if (typeof Animation !== 'undefined' && target instanceof Animation) return live(target) ? target : null;
  const all = target?.getAnimations?.({ subtree: true }).filter((a) => live(a) && left(a) < Infinity) ?? [];
  return all.reduce((best, a) => (!best || left(a) > left(best) ? a : best), null);
}
// Play options that make a cue fit an animation: its length, its delay, its direction, the element that moves
function fit(a) {
  const t = a.effect.getComputedTiming(), rate = Math.abs(a.playbackRate || 1), now = a.currentTime ?? 0;
  const wait = a.playbackRate < 0 ? 0 : Math.max(0, t.delay - now) / rate;
  const back = a.playbackRate < 0 || /reverse/.test(t.direction) || (t.direction === 'alternate' && t.currentIteration % 2 === 1);
  return { duration: left(a) - wait, delay: wait / 1000, direction: back ? 'back' : undefined, track: a.effect.target };
}
// The same, for a GSAP tween or timeline, or Motion's animate(): they draw frames themselves, so the browser
// can't list them, but both report their own clock in seconds. undefined for anything else.
function fitLibrary(m) {
  if (typeof m?.totalDuration === 'function') {
    const back = m.reversed(), rate = Math.abs(m.timeScale()) || 1, at = m.totalTime(), wait = back ? 0 : Math.max(0, -m.rawTime());
    const ms = ((back ? at : m.totalDuration() - at) / rate) * 1000;
    const el = (m.targets?.() ?? m.getChildren().flatMap((t) => t.targets?.() ?? [])).find((t) => t.getBoundingClientRect);
    return { duration: ms < 1e9 ? ms : Infinity, delay: wait / rate, direction: back ? 'back' : undefined, track: el }; // GSAP's endless is 1e10 s
  }
  // shortcut: Motion doesn't report repeats, so the sound covers one pass; pass duration for more
  if (typeof m?.duration === 'number' && typeof m.speed === 'number') {
    const back = m.speed < 0, rate = Math.abs(m.speed) || 1, at = m.time;
    const wait = back || at > 0 ? 0 : Math.max(0, (m.iterationDuration ?? m.duration) - m.duration);
    return { duration: ((back ? at : m.duration - at) / rate) * 1000, delay: wait / rate, direction: back ? 'back' : undefined };
  }
}
// Speed in px/s that plays at full level. Quieter below it, by square root, so slow motion is still heard.
const FULL = 1200;
const movers = new WeakMap();

// Everything about how an element looks, as one string, to tell a colour or a rotation from nothing at all
const looks = (el) => [null, '::before', '::after'].map((part) => {
  const s = getComputedStyle(el, part);
  return Array.from(s, (k) => s.getPropertyValue(k)).join().replaceAll('matrix(1, 0, 0, 1, 0, 0)', 'none');
}).join();

// A movement cue driven by the element itself: every frame, how far it moved (or grew, or faded) sets the loudness
// and brightness, and where it is sets the pan. It lasts until the animation is over, through bounces, pauses and
// changes of speed. How far along the animation is moves each layer from its start pitch to its glide.
function drive(cue, def, key, o) {
  const el = o.track, p = params(def, { ...o, duration: undefined }, 0, true), nodes = [];
  const speed = ctx.createGain(), out = ctx.createGain(), pan = ctx.createStereoPanner(), send = ctx.createGain();
  speed.gain.value = 0;
  out.gain.value = (def.gain ?? 1) * p.level * 2; // sustained by speed, so it needs none of a short cue's headroom
  send.gain.value = def.room ?? 1;
  pan.pan.value = p.pan;
  speed.connect(out).connect(pan).connect(bus.input);
  pan.connect(send).connect(bus.room);
  for (const L of expand(def.layers)) {
    if (!L.glide || (L.from && RANK[L.from] > p.rank)) continue; // short pings have no place in a movement
    const g = ctx.createGain(), [from, to] = p.back ? [L.glide, L.tone ?? L.noise] : [L.tone ?? L.noise, L.glide];
    g.gain.value = (L.peak ?? 0.1) * (L.tone == null ? 2.5 : 1); // band-passed noise is far quieter than a tone
    let src, freq;
    if (L.tone != null) {
      src = ctx.createOscillator(); src.type = L.wave ?? 'sine'; freq = src.frequency; src.connect(g);
    } else {
      src = ctx.createBufferSource(); src.buffer = bus.noise[L.color ?? 'white']; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = L.filter ?? 'bandpass'; f.Q.value = L.q ?? 1; freq = f.frequency;
      src.connect(f).connect(g);
    }
    freq.value = from * p.k;
    g.connect(speed);
    src.start();
    nodes.push({ src, freq, from, to, bend: L.bend ?? 0, bright: L.tone == null });
  }
  let over = false, was = null, moved = 0, smooth = 0, active = 0, first = null, check = 150, stillAt = performance.now();
  const total = o.duration;
  const v = {
    get end() { return over ? ctx.currentTime : Infinity; },
    release() { v.fade(ctx.currentTime); },
    fade(at) {
      if (over) return;
      over = true;
      holding.delete(v);
      speed.gain.cancelScheduledValues(at);
      speed.gain.setTargetAtTime(0, at, 0.012);
      nodes.forEach((n) => n.src.stop(at + 0.1));
      liveEnd = Math.max(liveEnd, at + 0.5);
    },
  };
  const look = (now) => {
    const r = el.getBoundingClientRect(), x = scrollX, y = scrollY;
    return { now, l: r.left + x, t: r.top + y, r: r.right + x, b: r.bottom + y, fade: Number(getComputedStyle(el).opacity) * 200, mid: r.left + r.width / 2 };
  };
  const step = (now) => {
    if (over) return;
    const c = o.clock(), is = look(now), t = ctx.currentTime;
    if (!el.isConnected || !enabled() || c.done) return v.fade(t);
    if (was && now > was.now) {
      const gap = Math.max(Math.hypot(is.l - was.l, is.t - was.t), Math.hypot(is.r - was.r, is.b - was.b), Math.abs(is.fade - was.fade));
      const px = (gap / (now - was.now)) * 1000;
      smooth = px < 2 ? 0 : (smooth + px) / 2;
      moved += gap;
      if (px >= 2) stillAt = now;
      if (!c.wait) active += now - was.now;
      // Not moving, growing or fading, but its look is changing (a colour, say): play the cue at the animation's length.
      // If nothing changes at all, say nothing, and keep watching.
      if (moved < 0.5 && active > 50) {
        first ??= looks(el);
        if (active > check) {
          check += 150;
          if (looks(el) !== first) { v.fade(t); voice(cue, { ...o, clock: null, delay: 0, duration: c.left }, false); return; }
        }
      }
      if (!o.held && now - stillAt > 10000) return v.fade(t); // paused and forgotten
      const level = Math.min(1.1, Math.sqrt(smooth / FULL)), far = total < Infinity ? clamp(1 - c.left / total, 0, 1) : 0;
      speed.gain.cancelScheduledValues(t);
      speed.gain.setTargetAtTime(level, t, 0.01);
      speed.gain.setTargetAtTime(0, t + 0.12, 0.03); // if frames stop coming, so does the sound
      for (const n of nodes) n.freq.setTargetAtTime(n.from * (n.to / n.from) ** far * p.k * (n.bright ? 0.7 + 0.6 * level : 2 ** ((n.bend * level) / 12)), t, 0.02);
      if (o.pan == null) pan.pan.setTargetAtTime(clamp((is.mid / innerWidth) * 2 - 1, -1, 1) * 0.6, t, 0.03);
    }
    was = is;
    requestAnimationFrame(step);
  };
  playing.get(key)?.fade(ctx.currentTime);
  movers.get(el)?.fade(ctx.currentTime);
  playing.set(key, v);
  movers.set(el, v);
  holding.add(v);
  requestAnimationFrame(step);
  rest();
  return v;
}
// While the sound plays, its pan follows the element across the screen
function travel(v, el) {
  const x = () => { const r = el.getBoundingClientRect(); return clamp(((r.left + r.width / 2) / innerWidth) * 2 - 1, -1, 1) * 0.6; };
  const step = () => {
    if (!el.isConnected || ctx.currentTime > v.end) return;
    v.pan.setTargetAtTime(x(), ctx.currentTime, 0.03);
    requestAnimationFrame(step);
  };
  v.pan.value = x();
  requestAnimationFrame(step);
}

// A function that says, each frame: ms left, whether it's still waiting to start, and whether it's over
function clockOf(target, a, f) {
  if (a) return () => {
    const done = a.playState === 'finished' || a.playState === 'idle', n = done ? { duration: 0 } : fit(a);
    return { left: n.duration, wait: n.delay > 0, done };
  };
  if (typeof target?.totalDuration === 'function') return () => {
    const n = fitLibrary(target);
    return { left: n.duration, wait: n.delay > 0, done: target.reversed() ? target.totalTime() <= 0 : target.totalProgress() >= 1 };
  };
  const t0 = performance.now(), ends = t0 + f.delay * 1000 + f.duration;
  // Motion: its clock stands still through a delay, so time it from here
  if (target && typeof target.state === 'string') return () => ({ left: fitLibrary(target).duration, wait: performance.now() < t0 + f.delay * 1000, done: target.state !== 'running' && target.state !== 'paused' });
  return () => ({ left: ends - performance.now(), done: performance.now() >= ends });
}

// One note per item, climbing a major pentatonic over at most ten steps. Items come from a staggered GSAP tween or
// timeline, or from count and stagger (seconds). Items closer than 45 ms share a note.
// shortcut: notes are scheduled when it starts, so slowing the timeline halfway won't slow them; drive them per frame if needed
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
// What holds the items: a timeline, or the one GSAP keeps inside a staggered tween
const holder = (m) => (m?.getChildren ? m : m?.vars?.stagger ? m.timeline : null);
// Every element's tween in it, however deeply nested, with its start in seconds
const itemsIn = (m, from, rate) => holder(m).getChildren(false).flatMap((c) => {
  const at = from + c.startTime() / rate;
  if (holder(c)) return itemsIn(c, at, rate * (Math.abs(c.timeScale()) || 1));
  const el = c.targets?.()[0];
  return el?.getBoundingClientRect && c.duration() > 0 ? [{ at, el }] : []; // not callbacks
});
function run(cue, o) {
  const m = o.follow, rate = Math.abs(m?.timeScale?.()) || 1, now = m?.rawTime?.() ?? 0;
  const items = holder(m)
    ? itemsIn(m, -now / rate, rate).filter((i) => i.at >= 0).sort((a, b) => a.at - b.at)
    : Array.from({ length: Math.min(o.count ?? 1, 200) }, (_, i) => ({ at: i * (o.stagger ?? 0.06) }));
  let heard = -1;
  const notes = [];
  items.forEach(({ at, el }, i) => {
    if (heard >= 0 && at - heard < 0.045) return;
    heard = at;
    const far = items.length > 1 ? i / (items.length - 1) : 0, step = Math.round((o.direction === 'back' ? 1 - far : far) * Math.min(items.length - 1, SCALE.length - 1));
    const r = el?.getBoundingClientRect?.();
    notes.push(voice(cue, { ...o, follow: null, direction: undefined, delay: (o.delay ?? 0) + at, pitch: (o.pitch ?? 0) + SCALE[step],
      pan: o.pan ?? (r && clamp(((r.left + r.width / 2) / innerWidth) * 2 - 1, -1, 1) * 0.5) }, false));
  });
  const fade = (t) => notes.forEach((n) => n.fade(t));
  return { end: Math.max(0, ...notes.map((n) => n.end)), fade, release() { if (ctx) fade(ctx.currentTime); } };
}

// Play a cue (a name from CUES, or a cue object). Options: el, emphasis, volume, pitch (semitones), pan, delay,
// stretch, duration (ms), direction ('forward' | 'back'), force, follow. el lends its size, position and
// data-hear-* attributes. follow ties the sound to an animation. Movement cues (those with moves: true, like
// open and navigate) sound as the element moves; other cues are stretched to the animation's length. Pass true for el, an element, an Animation, a GSAP
// tween or timeline, or Motion's animate() (with el, which Motion doesn't report). For motion drawn by other
// scripts pass the element and a duration, and the pan still travels.
// Returns a handle with release().
export function play(cue, o = {}) {
  if (resolve(cue)?.steps && (o.count || holder(o.follow))) return run(cue, o);
  if (!o.follow) return voice(cue, o, false);
  const target = o.follow === true ? o.el : o.follow;
  const library = fitLibrary(target);
  const go = (a) => {
    const f = a ? fit(a) : { track: o.duration && target?.getBoundingClientRect ? target : null, ...library };
    f.duration ||= o.duration;
    f.track ??= library && o.el;
    if (f.track && f.duration) f.clock = clockOf(library || a ? target : null, a, { delay: 0, ...f });
    return voice(cue, { ...o, ...f, el: o.el ?? f.track, direction: o.direction ?? f.direction, track: f.track }, false);
  };
  const a = motionOf(target);
  // Just after reverse() the browser still reports the old direction, until the animation is ready
  const turning = a?.pending && a.currentTime > 0;
  if (!turning && (a || o.duration || !target?.getAnimations)) return go(a);
  // Frameworks often start the animation on the next frame, after the event that asked for the sound
  let h = null, gone = false;
  const later = () => { if (!gone) h = go(motionOf(target)); };
  if (turning) a.ready.then(later, () => {}); else requestAnimationFrame(later);
  return { get end() { return h?.end ?? 0; }, release() { gone = true; h?.release(); }, fade(at) { gone = true; h?.fade(at); } };
}
// Hold a cue's sustained layers until handle.release(). With a movement cue and follow: el, sound whenever el
// moves until then, whatever moves it: a drag, a scroll, a throw.
export function start(cue, o = {}) {
  const el = o.follow === true ? o.el : o.follow;
  if (!el?.getBoundingClientRect || !resolve(cue)?.moves) return voice(cue, o, true);
  return voice(cue, { ...o, el: o.el ?? el, track: el, held: true, duration: 1, clock: () => ({ left: 1, wait: true, done: false }) }, true);
}

// Render a cue offline, through the same graph, into an AudioBuffer. Needs no user gesture.
export async function renderToBuffer(cue, o = {}) {
  const def = resolve(cue), sr = o.sampleRate ?? 48000, s = params(def, o, 0, false).stretch;
  const len = Math.max(...expand(def.layers).map((L) => lengthOf(L, s, false))) + (o.tail === false ? 0.02 : 0.5);
  const c = new OfflineAudioContext(2, Math.ceil(len * sr), sr);
  render(c, makeBus(c, o.volume ?? 1), def, params(def, { ...o, volume: 1 }, 0, false));
  return c.startRendering();
}

// An AudioBuffer as a 16-bit WAV file
export function toWav(buffer) {
  const ch = buffer.numberOfChannels, n = buffer.length, data = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const str = (at, s) => [...s].forEach((x, i) => data.setUint8(at + i, x.charCodeAt(0)));
  str(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVEfmt ');
  data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
  data.setUint32(24, buffer.sampleRate, true); data.setUint32(28, buffer.sampleRate * ch * 2, true);
  data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true); str(36, 'data'); data.setUint32(40, n * ch * 2, true);
  const chans = [...Array(ch)].map((_, i) => buffer.getChannelData(i));
  for (let i = 0, p = 44; i < n; i++) for (const d of chans) { data.setInt16(p, clamp(d[i], -1, 1) * 0x7fff, true); p += 2; }
  return new Blob([data], { type: 'audio/wav' });
}

const TEXT = 'textarea, [contenteditable]:not([contenteditable=false]), input:not([type]), input[type=text], input[type=search], input[type=email], input[type=url], input[type=tel], input[type=number]';
const CHANGE = 'select, input[type=checkbox], input[type=radio], fieldset';
const quiet = (el) => el.matches?.(':disabled') || el.closest?.('[data-hear-mute]:not([data-hear-mute=false])');
// The cue an element names, if any. React writes a bare data-hear as "true", so that counts as empty.
const given = (v) => (v === 'true' ? '' : v);
const triggerOf = (h) => h.dataset.hearOn
  || (h.matches(TEXT) ? 'key' : h.matches('input[type=range]') ? 'slide' : h.matches(CHANGE) ? 'change' : 'click');
const isEmpty = (t) => (t.isContentEditable ? t.textContent : t.value) === '';

function listen(root) {
  let lastKey = 0;
  const picked = new Map();
  // The innermost [data-hear] around the event, if it listens for this trigger
  const host = (e, trigger) => {
    const h = e.target.closest?.('[data-hear]');
    return h && !quiet(e.target) && triggerOf(h) === trigger ? h : null;
  };
  // Cue name and options from the host's attributes. data-hear-follow fits the sound to an animation:
  // empty follows the host, a selector follows that element.
  const sound = (h, fallback, o = {}) => {
    const f = given(h.dataset.hearFollow);
    play(given(h.dataset.hear) || fallback, { el: h, ...o, ...(f != null && { follow: f ? document.querySelector(f) : h }) });
  };
  const on = {
    pointerdown(e) {
      if (enabled()) try { audio(); } catch { /* no audio */ }
      const h = host(e, 'press');
      if (h) sound(h, 'tap');
    },
    keydown(e) {
      const p = host(e, 'press');
      if (p) { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) sound(p, 'tap'); return; }
      const h = host(e, 'key');
      if (!h || e.target.readOnly || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || (e.repeat && e.key !== 'Backspace')) return;
      const key = e.key;
      let cue = given(h.dataset.hear) || 'type', pitch = 0;
      if (key === 'Enter') { if (e.target.matches('input')) return; cue = 'enter'; } // in a one-line field Enter submits
      else if (key === ' ') pitch = -2;
      else if (key === 'Backspace' || key === 'Delete') { if (isEmpty(e.target)) return; pitch = -4; }
      else if (key.length !== 1) return;
      // Fast typing is lighter, like real keys under quick fingers
      const gap = e.timeStamp - lastKey;
      lastKey = e.timeStamp;
      play(cue, { el: e.target, pitch, force: 0.6 + 0.4 * clamp(gap / 250, 0, 1) });
    },
    click(e) {
      const h = host(e, 'click');
      if (!h || e.target.closest('summary')) return;
      // Touch is softer and rounder than a mouse, a keyboard press shorter
      const how = e.pointerType || (e.detail === 0 ? 'keyboard' : 'mouse');
      sound(h, 'tap', how === 'touch' ? { force: 0.8, pitch: -1 } : how === 'keyboard' ? { stretch: 0.8 } : {});
    },
    change(e) {
      const c = e.target, h = host(e, 'change');
      if (!h || c.matches?.(TEXT)) return;
      const cue = given(h.dataset.hear);
      if (c.type === 'checkbox' && (!cue || cue === 'toggle')) return play(c.checked ? 'on' : 'off', { el: c });
      // A later option rises a little, an earlier one falls
      const group = c.type === 'radio' ? [...(c.form?.elements ?? root.querySelectorAll?.('input[type=radio]') ?? [])].filter((r) => r.name === c.name) : null;
      const key = group ? `radio:${c.name}` : c, at = group ? group.indexOf(c) : c.selectedIndex;
      const was = picked.get(key);
      picked.set(key, at);
      play(cue || 'select', { el: c, direction: was == null || at == null || at === was ? undefined : at > was ? 'forward' : 'back' });
    },
    // Sliders tick as they move, pitch following the value
    input(e) {
      const h = host(e, 'slide'), t = e.target;
      if (!h) return;
      const min = Number(t.min || 0), max = t.max === '' ? 100 : Number(t.max);
      play(given(h.dataset.hear) || 'tick', { el: t, pitch: ((t.value - min) / (max - min || 1) - 0.5) * 12 });
    },
    pointerover(e) {
      const h = host(e, 'hover');
      if (h && e.pointerType === 'mouse' && !h.contains(e.relatedTarget)) sound(h, 'select');
    },
    focusin(e) {
      const h = host(e, 'focus');
      if (h) sound(h, 'select');
    },
    // <details data-hear> opens and closes
    toggle(e) {
      const d = e.target;
      if (d.matches?.('details[data-hear]') && !quiet(d)) play(d.open ? 'open' : 'close', { el: d.querySelector(':scope > summary') ?? d });
    },
  };
  // toggle doesn't bubble, so it is caught on the way down
  for (const k in on) root.addEventListener(k, on[k], k === 'toggle');
  return () => { for (const k in on) root.removeEventListener(k, on[k], k === 'toggle'); };
}

const bound = new WeakMap();
// Wire every [data-hear] under root, now and added later. Binding a root twice is safe: it stays bound
// until every caller has unbound. Returns the unbind function.
export function bind(root = document) {
  let entry = bound.get(root);
  if (entry) entry.count++;
  else bound.set(root, (entry = { count: 1, off: listen(root) }));
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--entry.count === 0) { entry.off(); bound.delete(root); }
  };
}
