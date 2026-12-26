import { Code } from '../../../components/code';
import { Hold, Play } from '../../../components/demo';

export const metadata = { title: 'Layers', description: 'Tone and noise layers, envelopes, glides, overtones and tremolo.' };

export default function Page() {
  return (
    <>
      <h1>Layers</h1>
      <p className="lede">
        Every sound in hearmotion is built from two kinds of layer: a <strong>tone</strong>, an oscillator at a pitch, and a <strong>noise</strong>,
        filtered noise centred on a frequency. Envelopes, glides, overtones and offsets do the rest.
      </p>

      <h2>Shared options</h2>
      <table>
        <thead>
          <tr>
            <th>Option</th>
            <th>Default</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>attack</code>
            </td>
            <td>
              <code>0.002</code>
            </td>
            <td>Seconds to reach the peak.</td>
          </tr>
          <tr>
            <td>
              <code>decay</code>
            </td>
            <td>
              <code>0.2</code>
            </td>
            <td>
              Seconds to fall away, or to settle at <code>sustain</code>.
            </td>
          </tr>
          <tr>
            <td>
              <code>peak</code>
            </td>
            <td>
              <code>0.1</code>
            </td>
            <td>Level at the end of the attack.</td>
          </tr>
          <tr>
            <td>
              <code>sustain</code>
            </td>
            <td>
              <code>0</code>
            </td>
            <td>
              Fraction of the peak to hold at. <code>0</code> means percussive.
            </td>
          </tr>
          <tr>
            <td>
              <code>release</code>
            </td>
            <td>
              <code>0.15</code>
            </td>
            <td>Seconds to fall once released.</td>
          </tr>
          <tr>
            <td>
              <code>hold</code>
            </td>
            <td>
              <code>0.4</code>
            </td>
            <td>
              How long <code>play()</code> holds a sustained layer.
            </td>
          </tr>
          <tr>
            <td>
              <code>offset</code>
            </td>
            <td>
              <code>0</code>
            </td>
            <td>Seconds after the cue starts.</td>
          </tr>
          <tr>
            <td>
              <code>glide</code>, <code>glideTime</code>
            </td>
            <td></td>
            <td>Sweep the pitch, or the noise filter, to this frequency.</td>
          </tr>
          <tr>
            <td>
              <code>bend</code>
            </td>
            <td>
              <code>0</code>
            </td>
            <td>In movement cues, semitones a tone leans up at full speed.</td>
          </tr>
          <tr>
            <td>
              <code>from</code>
            </td>
            <td></td>
            <td>
              <code>normal</code> or <code>strong</code>: the lowest emphasis it plays at.
            </td>
          </tr>
        </tbody>
      </table>

      <h2>tone</h2>
      <p>
        An oscillator. <code>wave</code> is <code>sine</code> (pure, round), <code>triangle</code> (a little woody), <code>square</code> (hollow,
        retro) or <code>sawtooth</code> (bright, buzzy).
      </p>
      <Code>{`{ tone: 440, wave: 'triangle', glide: 660, glideTime: 0.1, decay: 0.3, peak: 0.08 }`}</Code>
      <div className="demos">
        <Play cue={{ layers: [{ tone: 440, decay: 0.3, peak: 0.08 }] }}>sine</Play>
        <Play cue={{ layers: [{ tone: 440, wave: 'triangle', decay: 0.3, peak: 0.08 }] }}>triangle</Play>
        <Play cue={{ layers: [{ tone: 440, wave: 'square', decay: 0.3, peak: 0.04 }] }}>square</Play>
        <Play cue={{ layers: [{ tone: 440, wave: 'sawtooth', decay: 0.3, peak: 0.04 }] }}>sawtooth</Play>
        <Play cue={{ layers: [{ tone: 440, glide: 660, glideTime: 0.1, decay: 0.3, peak: 0.08 }] }}>glide up</Play>
      </div>

      <h2>noise</h2>
      <p>
        Noise through a filter. <code>color</code> is <code>white</code> (hiss), <code>pink</code> (softer, like air) or <code>brown</code> (rumble).{' '}
        <code>filter</code> is any Web Audio filter type, <code>bandpass</code> by default, with <code>q</code> for how narrow. A short noise is a
        click; a long one that glides is a whoosh.
      </p>
      <Code>{`{ noise: 800, color: 'pink', glide: 3000, q: 1.5, attack: 0.05, decay: 0.2, peak: 0.15 }`}</Code>
      <div className="demos">
        <Play cue={{ layers: [{ noise: 3000, decay: 0.015, peak: 0.2 }] }}>click</Play>
        <Play cue={{ layers: [{ noise: 6000, filter: 'highpass', decay: 0.05, peak: 0.15 }] }}>hiss</Play>
        <Play cue={{ layers: [{ noise: 800, color: 'pink', glide: 3000, q: 1.5, attack: 0.05, decay: 0.2, peak: 0.15 }] }}>whoosh</Play>
        <Play cue={{ layers: [{ noise: 200, color: 'brown', filter: 'lowpass', decay: 0.15, peak: 0.3 }] }}>thud</Play>
      </div>

      <h2>partials</h2>
      <p>
        Extra, quieter overtones of a tone, as <code>[ratio, level, decayScale]</code>. Whole-number ratios sound harmonic; a ratio like{' '}
        <code>2.76</code> is what makes a bar ring like a bell. Overtones die faster than the note (<code>decayScale</code> defaults to{' '}
        <code>0.4</code>).
      </p>
      <Code>{`{ tone: 880, decay: 0.8, peak: 0.08, partials: [[2.76, 0.25], [5.4, 0.08, 0.25]] }`}</Code>
      <div className="demos">
        <Play cue={{ layers: [{ tone: 880, decay: 0.8, peak: 0.08 }] }}>plain</Play>
        <Play
          cue={{
            layers: [
              {
                tone: 880,
                decay: 0.8,
                peak: 0.08,
                partials: [
                  [2.76, 0.25],
                  [5.4, 0.08, 0.25],
                ],
              },
            ],
          }}
        >
          bell
        </Play>
        <Play
          cue={{
            layers: [
              {
                tone: 440,
                decay: 0.6,
                peak: 0.08,
                partials: [
                  [2, 0.3],
                  [3, 0.15],
                ],
              },
            ],
          }}
        >
          harmonic
        </Play>
      </div>

      <h2>tremolo</h2>
      <p>
        A wobble in level, as{' '}
        <code>
          {'{'} rate, depth {'}'}
        </code>
        : <code>rate</code> in Hz, <code>depth</code> as a fraction. Slow and deep breathes; fast and shallow shimmers.
      </p>
      <div className="demos">
        <Hold cue={{ layers: [{ tone: 330, attack: 0.3, sustain: 0.8, release: 0.4, peak: 0.05, tremolo: { rate: 1.6, depth: 0.6 } }] }}>
          hold: breathe
        </Hold>
        <Hold cue={{ layers: [{ tone: 660, attack: 0.1, sustain: 0.8, release: 0.3, peak: 0.04, tremolo: { rate: 9, depth: 0.3 } }] }}>
          hold: shimmer
        </Hold>
      </div>

      <h2>Building a sound</h2>
      <p>
        Most good interface sounds are two or three layers: a short noise for the contact, a tone for the body, and sometimes a low tone for weight at
        strong emphasis. Here is a tap built up one layer at a time:
      </p>
      <div className="demos">
        <Play cue={{ layers: [{ noise: 3200, decay: 0.015, peak: 0.2 }] }}>1 · contact</Play>
        <Play
          cue={{
            layers: [
              { noise: 3200, decay: 0.015, peak: 0.2 },
              { tone: 620, wave: 'triangle', decay: 0.05, peak: 0.1 },
            ],
          }}
        >
          2 · + body
        </Play>
        <Play
          cue={{
            layers: [
              { noise: 3200, decay: 0.015, peak: 0.2 },
              { tone: 620, wave: 'triangle', decay: 0.05, peak: 0.1 },
              { tone: 300, glide: 160, glideTime: 0.03, decay: 0.07, peak: 0.12 },
            ],
          }}
        >
          3 · + weight
        </Play>
      </div>
    </>
  );
}
