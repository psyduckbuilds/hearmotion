import Link from 'next/link';
import { Code } from '../../components/code';
import { Hold, Play } from '../../components/demo';
import { SoundState } from '../../components/sound-on';
import { REPO_URL } from '../../lib/site';

export const metadata = { title: 'Getting started', description: 'A sound library for your product, with sounds that fit your motion.' };

export default function Page() {
  return (
    <>
      <h1>Getting started</h1>
      <p className="lede">
        hearmotion gives your product a sound for each thing it does: a tap, a keystroke, a panel sliding open, a payment going through. Point it at an
        animating element and the sound fits the motion. Every sound is made live with Web Audio, so there are no audio files.
      </p>
      <p className="note">
        Sound is <SoundState />; the switch is next to the name. The emphasis switch in the sidebar changes every demo on these pages.
      </p>

      <h2>Install</h2>
      <Code>{`npm install hearmotion`}</Code>
      <p>Without a build step, import it from a CDN:</p>
      <Code>{`import { bind, play } from 'https://cdn.jsdelivr.net/npm/hearmotion@0.1.0/hearmotion.js';`}</Code>
      <p>It is an ES module with no dependencies. Importing it on the server is safe; sound only plays in the browser.</p>

      <h2>Add sounds in markup</h2>
      <Code>{`<button data-hear>Save</button>
<input type="text" data-hear placeholder="Search">
<button data-hear="success">Publish</button>
<button data-hear="open" data-hear-follow="#drawer">Open drawer</button>`}</Code>
      <Code>{`import { bind, enable, enabled } from 'hearmotion';

bind();
soundSwitch.onclick = () => enable(!enabled()); // in a click, so the browser lets audio start`}</Code>
      <p>
        Buttons play <code>tap</code> and text fields tick as you type. Give the attribute a value to pick another cue, and add{' '}
        <code>data-hear-follow</code> to fit the sound to an animation. See <Link href="/docs/binding/">Binding to the DOM</Link>.
      </p>
      <div className="demos">
        <Play cue="tap">tap</Play>
        <Play cue="select">select</Play>
        <Play cue="open">open</Play>
        <Play cue="success">success</Play>
        <Play cue="error">error</Play>
        <Hold cue="loading">hold loading</Hold>
      </div>

      <h2>Play from code</h2>
      <Code>{`import { play, start } from 'hearmotion';

play('open', { follow: drawer }); // lasts as long as the drawer slides

const busy = start('loading');
try {
  await publish();
  play('success', { emphasis: 'strong' });
} catch {
  play('error');
} finally {
  busy.release();
}`}</Code>
      <p>
        <code>play()</code> lets go on its own. <code>start()</code> holds a cue until you call <code>release()</code>. See{' '}
        <Link href="/docs/motion/">Sound that follows motion</Link> for <code>follow</code>.
      </p>

      <h2>Off until asked</h2>
      <p>
        hearmotion is silent until <code>enable()</code> is called, because sound nobody asked for is the fastest way to get it turned off for good. The
        choice and the volume are remembered.
      </p>
    </>
  );
}
