import Link from 'next/link';
import { Code } from '../components/code';
import { Playground } from '../components/playground';
import { REPO_URL } from '../lib/site';
import { Header } from '../components/header';

export default function Home() {
  return (
    <div className="home">
      <Header />
      <main id="main">
        <p>
          hearmotion is a sound library for your product. Point it at something that moves and it follows the real speed, frame by frame: faster is louder
          and brighter, slower is softer, and when the motion stops, the sound stops.
        </p>

        <Playground />

        <h2>Install</h2>
        <p>One file, no dependencies, no audio files.</p>
        <Code>{`npm install hearmotion`}</Code>

        <h2>Or in your HTML</h2>
        <p>
          Call <code>bind()</code> once and name what to follow.
        </p>
        <Code>{`<button data-hear="open" data-hear-follow="#drawer">Open</button>`}</Code>

        <h2>Everything else</h2>
        <p>
          Page wipes, text reveals, drags, springs, and the parts that don’t move too: taps, typing, success, errors and loading.{' '}
          <Link href="/docs/examples/">Try every sound</Link>
        </p>
      </main>
      <footer>
        <Link href="/docs/">Docs</Link>
        <a href={REPO_URL}>GitHub</a>
      </footer>
    </div>
  );
}
