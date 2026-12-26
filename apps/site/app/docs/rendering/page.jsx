import { Code } from '../../../components/code';
import { Renderer } from '../../../components/renderer';

export const metadata = { title: 'Offline rendering', description: 'Render any cue to an AudioBuffer for waveforms, measuring or WAV export.' };

export default function Page() {
  return (
    <>
      <h1>Offline rendering</h1>
      <p className="lede">
        <code>renderToBuffer()</code> renders a cue through the same graph that plays it, into an <code>AudioBuffer</code>. Every waveform on this
        site comes from it.
      </p>
      <Code>{`import { renderToBuffer, toWav } from 'hearmotion';

const buffer = await renderToBuffer('success', { emphasis: 'strong' });
const file = toWav(buffer); // a Blob, ready to download`}</Code>
      <p>It takes every play option, plus:</p>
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
              <code>sampleRate</code>
            </td>
            <td>
              <code>48000</code>
            </td>
            <td>Lower it for quick previews.</td>
          </tr>
          <tr>
            <td>
              <code>tail</code>
            </td>
            <td>
              <code>true</code>
            </td>
            <td>
              Include the room's tail. <code>false</code> stops at the cue.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Rendering uses <code>OfflineAudioContext</code>, which every modern browser has. It needs no user gesture and works even while sound is off,
        so it runs on page load.
      </p>

      <h2>Try it</h2>
      <Renderer />

      <h2>Uses</h2>
      <ul>
        <li>
          <strong>Waveforms:</strong> draw the buffer to a canvas, like the ones on this site.
        </li>
        <li>
          <strong>Measuring:</strong> check peak and length when tuning a cue. hearmotion's built-in cues were balanced this way: input cues sit around −30
          dB, outcomes around −22 dB.
        </li>
        <li>
          <strong>Exporting:</strong> <code>toWav()</code> turns the buffer into a 16-bit WAV file, for anywhere Web Audio isn't available: a native
          app, a video, a notification sound.
        </li>
        <li>
          <strong>Tests:</strong> render in a headless browser and assert on length and loudness in CI.
        </li>
      </ul>
    </>
  );
}
