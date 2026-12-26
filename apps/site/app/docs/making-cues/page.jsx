import Link from 'next/link';
import { Code } from '../../../components/code';
import { CueEditor } from '../../../components/cue-editor';
import { Hold } from '../../../components/demo';

export const metadata = { title: 'Making cues', description: 'Build cues from layers, emphasis and timing, with a live editor.' };

export default function Page() {
  return (
    <>
      <h1>Making cues</h1>
      <p className="lede">
        A cue is plain data: a list of layers that start together, each shaped by its own envelope. Add yours to <code>CUES</code> and play it by
        name, or pass the object straight to <code>play()</code>.
      </p>
      <Code>{`import { CUES, play } from 'hearmotion';

CUES.pop = {
  layers: [
    { tone: 500, glide: 1400, glideTime: 0.04, decay: 0.1, peak: 0.08 },
    { noise: 3000, decay: 0.006, peak: 0.12, from: 'normal' },
    { tone: 180, decay: 0.03, peak: 0.1, from: 'strong' },
  ],
};

play('pop');`}</Code>

      <h2>Try it</h2>
      <p>Start from any built-in cue, change the numbers, and listen. The waveform updates as you type. Copy the result into your app.</p>
      <CueEditor />

      <h2>Cue options</h2>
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
              <code>layers</code>
            </td>
            <td>required</td>
            <td>
              The layers. See <Link href="/docs/layers/">Layers</Link>.
            </td>
          </tr>
          <tr>
            <td>
              <code>gain</code>
            </td>
            <td>
              <code>1</code>
            </td>
            <td>Scales the whole cue.</td>
          </tr>
          <tr>
            <td>
              <code>room</code>
            </td>
            <td>
              <code>1</code>
            </td>
            <td>How much the cue sends to the shared room. Results that should land use more.</td>
          </tr>
          <tr>
            <td>
              <code>minInterval</code>
            </td>
            <td>
              <code>0.02</code>
            </td>
            <td>Seconds before the same cue can play again.</td>
          </tr>
          <tr>
            <td>
              <code>retrigger</code>
            </td>
            <td>
              <code>replace</code>
            </td>
            <td>
              <code>replace</code> fades the previous play, <code>stack</code> lets them overlap.
            </td>
          </tr>
          <tr>
            <td>
              <code>length</code>
            </td>
            <td>from the layers</td>
            <td>
              The cue's natural length in seconds, so <code>duration</code> can stretch it to fit.
            </td>
          </tr>
          <tr>
            <td>
              <code>moves</code>
            </td>
            <td>
              <code>false</code>
            </td>
            <td>
              A movement cue: driven by the speed of what it follows. Needs a layer with <code>glide</code>.
            </td>
          </tr>
          <tr>
            <td>
              <code>steps</code>
            </td>
            <td>
              <code>false</code>
            </td>
            <td>
              One note per item of a stagger, like <code>reveal</code>.
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Timing layers</h2>
      <p>
        Every layer starts at the same moment unless it has an <code>offset</code> in seconds. Offsets build arpeggios, double taps and swells under
        clicks:
      </p>
      <Code>{`layers: [
  { tone: 660, decay: 0.3, peak: 0.1 },
  { tone: 830, offset: 0.07, decay: 0.3, peak: 0.1 },
  { tone: 990, offset: 0.14, decay: 0.35, peak: 0.1, from: 'strong' },
]`}</Code>

      <h2>Emphasis</h2>
      <p>
        Give a layer <code>from: 'normal'</code> to drop it at subtle, or <code>from: 'strong'</code> to play it only at strong. Ornament goes on{' '}
        <code>normal</code>, weight goes on <code>strong</code>. Every cue must keep at least one layer with no <code>from</code>, so it still plays
        at subtle.
      </p>

      <h2>Held sounds</h2>
      <p>
        With <code>sustain</code> between 0 and 1, a layer settles at that fraction of its peak. <code>start()</code> holds it until{' '}
        <code>release()</code>; <code>play()</code> holds it for <code>hold</code> seconds. Then it falls over <code>release</code>.
      </p>
      <Code>{`const hum = {
  layers: [{ tone: 220, attack: 0.3, sustain: 0.7, release: 0.5, peak: 0.05, tremolo: { rate: 3, depth: 0.3 } }],
};

const handle = start(hum);
handle.release();`}</Code>
      <div className="demos">
        <Hold cue={{ layers: [{ tone: 220, attack: 0.3, sustain: 0.7, release: 0.5, peak: 0.05, tremolo: { rate: 3, depth: 0.3 } }] }}>
          hold the hum
        </Hold>
      </div>

      <h2>Keep it in proportion</h2>
      <ul>
        <li>Input cues (tap, type, select) are short and quiet: under 100 ms, peaks around 0.1.</li>
        <li>
          Outcome cues can ring longer, but scale them with <code>gain</code> so they sit above taps, not on top of them.
        </li>
        <li>
          Check new cues against the built-ins with <Link href="/docs/rendering/">offline rendering</Link>.
        </li>
      </ul>
    </>
  );
}
