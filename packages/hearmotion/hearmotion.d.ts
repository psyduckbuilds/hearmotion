export type Emphasis = 'subtle' | 'normal' | 'strong';

interface LayerOptions {
  /** Sweep the pitch, or the noise filter, to this frequency (Hz) */
  glide?: number;
  glideTime?: number;
  attack?: number;
  decay?: number;
  peak?: number;
  offset?: number;
  sustain?: number;
  release?: number;
  hold?: number;
  tremolo?: { rate: number; depth: number };
  /** The lowest emphasis it plays at */
  from?: 'normal' | 'strong';
}
export interface ToneLayer extends LayerOptions {
  /** Hz */
  tone: number;
  noise?: undefined;
  wave?: OscillatorType;
  /** Movement cues: semitones the pitch leans up at full speed */
  bend?: number;
  partials?: [ratio: number, level: number, decayScale?: number][];
}
export interface NoiseLayer extends LayerOptions {
  /** Hz the noise is centred on */
  noise: number;
  tone?: undefined;
  color?: 'white' | 'pink' | 'brown';
  filter?: BiquadFilterType;
  q?: number;
}
export interface Cue {
  layers: (ToneLayer | NoiseLayer)[];
  gain?: number;
  room?: number;
  minInterval?: number;
  retrigger?: 'replace' | 'stack';
  length?: number;
  /** Driven by the speed of the element it follows */
  moves?: boolean;
  /** One note per item of a stagger */
  steps?: boolean;
}

export type CueName =
  | 'tap' | 'type' | 'enter' | 'select' | 'tick' | 'on' | 'off' | 'toggle'
  | 'open' | 'close' | 'navigate' | 'expand' | 'wipe' | 'spring' | 'drag' | 'reveal' | 'send' | 'drop'
  | 'success' | 'warning' | 'error' | 'notify' | 'ready' | 'attention' | 'count' | 'loading';
/** A built-in cue, one you added to CUES, or a cue object */
export type CueInput = CueName | (string & {}) | Cue;

export interface PlayOptions {
  /** Lends its size (pitch), position (pan) and data-hear-* attributes */
  el?: Element | null;
  emphasis?: Emphasis;
  /** 0 to 1 */
  volume?: number;
  /** Semitones */
  pitch?: number;
  /** -1 (left) to 1 (right) */
  pan?: number;
  /** Seconds */
  delay?: number;
  stretch?: number;
  /** Milliseconds */
  duration?: number;
  direction?: 'forward' | 'back';
  /** An element, an Animation, a GSAP tween or timeline, Motion's animate(), or true for el */
  follow?: true | object | null;
  /** reveal: how many items, and the seconds between them */
  count?: number;
  stagger?: number;
}
export interface Handle {
  /** When it ends, on the audio clock */
  readonly end: number;
  release(): void;
}

export const CUES: Record<CueName, Cue> & Record<string, Cue>;
/** Whether the visitor has turned sound on */
export function enabled(): boolean;
/** Turn sound on or off, and remember it. Call it from a click. */
export function enable(on?: boolean): void;
export function volume(): number;
export function setVolume(v: number): void;
export function play(cue: CueInput, options?: PlayOptions): Handle;
/** Hold a cue until release() */
export function start(cue: CueInput, options?: PlayOptions): Handle;
/** Wire every [data-hear] element under root. Returns the unbind function. */
export function bind(root?: Document | Element): () => void;
export function renderToBuffer(cue: CueInput, options?: PlayOptions & { sampleRate?: number; tail?: boolean }): Promise<AudioBuffer>;
export function toWav(buffer: AudioBuffer): Blob;
/** The pitch multiplier a control of this size gets */
export function pitchFor(width: number, height: number): number;
