import Link from 'next/link';
import { Code } from '../../../components/code';
import { REPO_URL } from '../../../lib/site';

export const metadata = { title: 'Agent skill', description: 'A skill that teaches coding agents to wire hearmotion into an app and design cues.' };

export default function Page() {
  return (
    <>
      <h1>Agent skill</h1>
      <p className="lede">
        hearmotion has a skill for coding agents. With it installed, your agent knows which cue fits which moment, how to wire sounds into your framework,
        how to turn a description into a cue, and which mistakes play nothing without an error.
      </p>

      <h2>Install</h2>
      <Code>{`npx skills add psyduckbuilds/hearmotion`}</Code>
      <p>
        That copies{' '}
        <a href={`${REPO_URL}/tree/main/skills/hearmotion`}>
          <code>skills/hearmotion</code>
        </a>{' '}
        from the repository into your project, for Claude Code and the other agents the skills CLI supports. You can also copy the folder into{' '}
        <code>.claude/skills/</code> by hand.
      </p>

      <h2>Ask for sounds</h2>
      <p>Once it is installed, ask in plain words:</p>
      <ul>
        <li>"Add UI sounds to this app. Keep it quiet, people have it open all day."</li>
        <li>"Make the tap softer and warmer."</li>
        <li>"Play a sound when the export finishes, even if I'm in another tab."</li>
        <li>"The success sound never plays after saving. Why?"</li>
      </ul>

      <h2>What it knows</h2>
      <table>
        <thead>
          <tr>
            <th>Section</th>
            <th>What is in it</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Wiring</td>
            <td>Bind once, the sound switch, framework setup, and fitting sounds to animations.</td>
          </tr>
          <tr>
            <td>Which cue</td>
            <td>Every cue's job, emphasis, and what to leave silent.</td>
          </tr>
          <tr>
            <td>Sound design</td>
            <td>How words like "warmer", "softer" or "more urgent" become frequencies, envelopes and layers.</td>
          </tr>
          <tr>
            <td>Silent failures</td>
            <td>The checklist for a sound that is not playing: opt-in, gestures, triggers, rate limits.</td>
          </tr>
          <tr>
            <td>Measuring</td>
            <td>Rendering cues offline to compare length and loudness with the built-ins.</td>
          </tr>
        </tbody>
      </table>

      <h2>Measuring</h2>
      <p>
        An agent cannot hear what it writes. The skill tells it to render cues with <code>renderToBuffer()</code> in a browser and compare each new
        cue's peak and length with the built-in cue doing the same job, so a new tap is never louder than <code>success</code>:
      </p>
      <Code>{`const buf = await renderToBuffer(myCue, { tail: false });
const peak = Math.max(...buf.getChannelData(0).map(Math.abs));
console.log(buf.duration, 20 * Math.log10(peak), 'dB');`}</Code>
      <p>
        The numbers say how long and how loud a cue is, never whether it sounds good. That part is yours: the{' '}
        <Link href="/docs/making-cues/">cue editor</Link> is the place to adjust by ear.
      </p>
    </>
  );
}
