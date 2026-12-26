import Link from 'next/link';
import { Code } from '../../../components/code';
import { Playground } from '../../../components/playground';

export const metadata = { title: 'Sound that follows motion', description: 'Movement cues follow the real speed of an element, frame by frame.' };

export default function Page() {
  return (
    <>
      <h1>Sound that follows motion</h1>
      <p className="lede">
        Most interface sounds are a fixed clip: a short whoosh over a slow drawer, or one that's still ringing after the panel has settled. hearmotion
        watches the element move and makes the sound from its speed.
      </p>

      <h2>Try it</h2>
      <Playground />

      <p>Drag the speed while it's moving, or press Reverse halfway: the sound stays with it. Use headphones to hear it travel from side to side.</p>

      <h2>On real sites</h2>
      <p>
        Page wipes, text reveals, drags and scrolls are what sites built with GSAP and Motion do all the time. Hear them, and every other sound, on
        the <Link href="/docs/examples/">Examples</Link> page.
      </p>
      <Code>{`play('wipe', { follow: pageTimeline });                            // GSAP timeline
play('reveal', { follow: gsap.from(letters, { y: 40, stagger: 0.05 }) }); // one note per letter

const h = start('drag', { follow: card });                         // pointerdown
h.release();                                                       // pointerup
play('spring', { follow: animate(card, { x: 0 }, { type: 'spring' }), el: card });`}</Code>
      <p>
        <code>reveal</code> reads a staggered GSAP tween. Motion doesn't report its items, so tell it:{' '}
        <code>
          play('reveal', {'{'} count: letters.length, stagger: 0.05 {'}'})
        </code>
        . <code>start()</code> with a movement cue sounds whenever the element moves, whatever moves it, until you release it.
      </p>

      <h2>Use it</h2>
      <Code>{`<button data-hear="open" data-hear-follow="#drawer">Open drawer</button>`}</Code>
      <Code>{`// whatever is animating on or inside the drawer
play('open', { follow: drawer });

// one particular animation
play('navigate', { follow: card.animate(frames, 600) });`}</Code>
      <p>
        An empty <code>data-hear-follow</code> follows the marked element itself. A selector follows that element.
      </p>

      <h2>How it follows</h2>
      <table>
        <thead>
          <tr>
            <th>The element</th>
            <th>The sound</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Speeds up, slows down</td>
            <td>Gets louder and brighter, then softer. Eases, springs and bounces are all audible.</td>
          </tr>
          <tr>
            <td>Stops, or waits out a delay</td>
            <td>Is silent, and picks up when the motion does.</td>
          </tr>
          <tr>
            <td>Crosses the screen</td>
            <td>
              Pans with it. Pass <code>pan</code> to hold it still.
            </td>
          </tr>
          <tr>
            <td>Goes back</td>
            <td>
              Turns around: a rising whoosh falls. Pass <code>direction</code> to decide yourself.
            </td>
          </tr>
          <tr>
            <td>Grows or fades</td>
            <td>Counts as movement too.</td>
          </tr>
        </tbody>
      </table>
      <p>
        This is for the movement cues: <code>navigate</code>, <code>open</code>, <code>close</code>, <code>expand</code>, <code>send</code>,{' '}
        <code>drop</code>, <code>wipe</code>, <code>spring</code> and <code>drag</code>, and your own with <code>moves: true</code>. A chime like{' '}
        <code>success</code> has a shape of its own, so with <code>follow</code> it waits for the delay and is stretched to the animation's length,
        from 80 ms to 4 seconds.
      </p>
      <p>
        If several animations are running, hearmotion follows the one that ends last, and ignores endless ones like spinners. If only a colour or a
        rotation changes, there is no movement to follow, so the cue is stretched instead. If nothing changes at all, hearmotion stays silent. If nothing is animating, hearmotion looks again on the next
        frame, then plays the cue at its own length.
      </p>

      <h2>What it works with</h2>
      <p>
        <strong>The browser's own animations:</strong> CSS transitions, CSS animations and <code>element.animate()</code>. Pass the element.
      </p>
      <p>
        <strong>GSAP:</strong> pass the tween or timeline. Delays, repeats, <code>timeScale()</code> and <code>reverse()</code> are read from it.
      </p>
      <Code>{`play('open', { follow: gsap.to(drawer, { x: 0, duration: 0.6 }) });`}</Code>
      <p>
        <strong>Motion:</strong> pass what <code>animate()</code> returns, springs included, and the element as <code>el</code>. In React,{' '}
        <code>animate</code> comes from <code>useAnimate()</code>; a <code>&lt;motion.div&gt;</code> doesn't hand out its animation, so pass{' '}
        <code>duration</code> there. Motion doesn't report repeats, so a stretched chime covers only the first pass; movement cues follow them all.
      </p>
      <Code>{`play('open', { follow: animate(drawer, { x: 0 }, { type: 'spring' }), el: drawer });`}</Code>
      <p>
        <strong>Anything else</strong> a script draws: pass the element and the length.
      </p>
      <Code>{`play('open', { follow: drawer, duration: 500 });`}</Code>
      <p>
        For a number that counts up, there's no path to follow, so <code>duration</code> alone is enough:
      </p>
      <Code>{`play('count', { el: total, duration: 900 });`}</Code>

      <h2>Reduced motion</h2>
      <p>
        When you shorten or remove an animation for people who prefer reduced motion, the sound follows: it gets shorter, or the cue plays at its own
        length.
      </p>
    </>
  );
}
