import Link from 'next/link';
import { Code } from '../../../components/code';
import { Hold, Play } from '../../../components/demo';

export const metadata = { title: 'Cues and emphasis', description: 'The cues, emphasis levels and play options.' };

export default function Page() {
  return (
    <>
      <h1>Cues and emphasis</h1>
      <p className="lede">
        A cue names an interface job, not a sound. Write <code>success</code> where something succeeds and let hearmotion decide how that sounds.
      </p>

      <p>
        To hear each one in a small working scene, see <Link href="/docs/examples/">Examples</Link>.
      </p>

      <h2>All of them</h2>
      <table>
        <thead>
          <tr>
            <th>Cue</th>
            <th>Job</th>
            <th>Listen</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>tap</code>
            </td>
            <td>Buttons and links</td>
            <td>
              <Play cue="tap">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>type</code>
            </td>
            <td>Keys that edit text</td>
            <td>
              <Play cue="type">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>enter</code>
            </td>
            <td>Enter in a textarea</td>
            <td>
              <Play cue="enter">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>select</code>
            </td>
            <td>Options, tabs, radios, menu items</td>
            <td>
              <Play cue="select">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>tick</code>
            </td>
            <td>Slider steps</td>
            <td>
              <Play cue="tick">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>on</code>
            </td>
            <td>Switch or checkbox on</td>
            <td>
              <Play cue="on">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>off</code>
            </td>
            <td>Switch or checkbox off</td>
            <td>
              <Play cue="off">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>open</code>
            </td>
            <td>Menus, drawers, dialogs, disclosures</td>
            <td>
              <Play cue="open">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>close</code>
            </td>
            <td>Dismissing and closing</td>
            <td>
              <Play cue="close">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>expand</code>
            </td>
            <td>Something growing into place</td>
            <td>
              <Play cue="expand">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>send</code>
            </td>
            <td>A message or item flying off</td>
            <td>
              <Play cue="send">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>drop</code>
            </td>
            <td>Something falling into place</td>
            <td>
              <Play cue="drop">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>wipe</code>
            </td>
            <td>A page transition or curtain</td>
            <td>
              <Play cue="wipe">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>spring</code>
            </td>
            <td>Anything elastic</td>
            <td>
              <Play cue="spring">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>drag</code>
            </td>
            <td>Dragging or scrolling</td>
            <td>
              <Play cue="drag">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>reveal</code>
            </td>
            <td>Items appearing one by one</td>
            <td>
              <Play cue="reveal" opts={{ count: 8, stagger: 0.07 }}>
                Play
              </Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>navigate</code>
            </td>
            <td>Pages, routes, carousels</td>
            <td>
              <Play cue="navigate">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>success</code>
            </td>
            <td>Confirmed completion</td>
            <td>
              <Play cue="success">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>warning</code>
            </td>
            <td>Done, but needs a look</td>
            <td>
              <Play cue="warning">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>error</code>
            </td>
            <td>Failure or refusal</td>
            <td>
              <Play cue="error">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>notify</code>
            </td>
            <td>Something new arrived</td>
            <td>
              <Play cue="notify">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>ready</code>
            </td>
            <td>A result is there, nothing confirmed</td>
            <td>
              <Play cue="ready">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>attention</code>
            </td>
            <td>Blocked until someone answers</td>
            <td>
              <Play cue="attention">Play</Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>count</code>
            </td>
            <td>A number animating to a new value</td>
            <td>
              <Play cue="count" opts={{ duration: 800 }}>
                Play
              </Play>
            </td>
          </tr>
          <tr>
            <td>
              <code>loading</code>
            </td>
            <td>Held while busy</td>
            <td>
              <Hold cue="loading">Hold</Hold>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        <code>toggle</code> is an alias for <code>on</code>.
      </p>

      <h2>Emphasis</h2>
      <p>
        The one thing hearmotion can't guess is how much an action matters. Emphasis tells it. Each level is its own arrangement: <code>subtle</code> drops
        ornament layers, <code>strong</code> adds a layer only it plays. It is not just a volume knob.
      </p>
      <div className="demos">
        <Play cue="success" opts={{ emphasis: 'subtle' }}>
          success · subtle
        </Play>
        <Play cue="success" opts={{ emphasis: 'normal' }}>
          success · normal
        </Play>
        <Play cue="success" opts={{ emphasis: 'strong' }}>
          success · strong
        </Play>
      </div>
      <div className="demos">
        <Play cue="tap" opts={{ emphasis: 'subtle' }}>
          tap · subtle
        </Play>
        <Play cue="tap" opts={{ emphasis: 'normal' }}>
          tap · normal
        </Play>
        <Play cue="tap" opts={{ emphasis: 'strong' }}>
          tap · strong
        </Play>
      </div>
      <Code>{`play('success', { emphasis: 'strong' });`}</Code>
      <Code>{`<button data-hear data-hear-emphasis="subtle">Skip</button>
<div data-hear-emphasis="subtle">…a whole quiet toolbar…</div>`}</Code>

      <h2>Play options</h2>
      <table>
        <thead>
          <tr>
            <th>Option</th>
            <th>Type</th>
            <th>What it does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>el</code>
            </td>
            <td>Element</td>
            <td>
              Lends its size (pitch), position (pan) and <code>data-hear-*</code> attributes
            </td>
          </tr>
          <tr>
            <td>
              <code>emphasis</code>
            </td>
            <td>
              <code>subtle</code> · <code>normal</code> · <code>strong</code>
            </td>
            <td>Which arrangement plays</td>
          </tr>
          <tr>
            <td>
              <code>volume</code>
            </td>
            <td>0–1</td>
            <td>Scales this play only</td>
          </tr>
          <tr>
            <td>
              <code>pitch</code>
            </td>
            <td>semitones</td>
            <td>Shifts every tone and filter</td>
          </tr>
          <tr>
            <td>
              <code>pan</code>
            </td>
            <td>-1–1</td>
            <td>Left to right; overrides the element's position</td>
          </tr>
          <tr>
            <td>
              <code>delay</code>
            </td>
            <td>seconds</td>
            <td>Schedules the cue slightly later</td>
          </tr>
          <tr>
            <td>
              <code>stretch</code>
            </td>
            <td>multiplier</td>
            <td>Lengthens or shortens every envelope and glide</td>
          </tr>
          <tr>
            <td>
              <code>duration</code>
            </td>
            <td>ms, 80–4000</td>
            <td>Stretches the cue to last that long, e.g. a counting animation</td>
          </tr>
          <tr>
            <td>
              <code>direction</code>
            </td>
            <td>
              <code>forward</code> · <code>back</code>
            </td>
            <td>A small step up, or down with glides reversed</td>
          </tr>
          <tr>
            <td>
              <code>follow</code>
            </td>
            <td>element or animation</td>
            <td>
              Ties the sound to it. See <Link href="/docs/motion/">Sound that follows motion</Link>
            </td>
          </tr>
          <tr>
            <td>
              <code>count</code>, <code>stagger</code>
            </td>
            <td>number, seconds</td>
            <td>
              For <code>reveal</code>: how many items, and the time between them
            </td>
          </tr>
        </tbody>
      </table>
      <div className="demos">
        <Play cue="select" opts={{ pitch: -5 }}>
          select · pitch −5
        </Play>
        <Play cue="select" opts={{ pitch: 7 }}>
          select · pitch +7
        </Play>
        <Play cue="open" opts={{ stretch: 2 }}>
          open · stretch 2
        </Play>
        <Play cue="tap" opts={{ pan: -1 }}>
          tap · left
        </Play>
        <Play cue="tap" opts={{ pan: 1 }}>
          tap · right
        </Play>
        <Play cue="navigate" opts={{ direction: 'back' }}>
          navigate · back
        </Play>
        <Play cue="count" opts={{ duration: 1600 }}>
          count · 1.6 s
        </Play>
      </div>

      <h2>Which cue?</h2>
      <ul>
        <li>
          <strong>Primary buttons:</strong> <code>tap</code>. Secondary buttons: <code>tap</code>, subtle.
        </li>
        <li>
          <strong>Menus, tabs, segmented controls, list options:</strong> <code>select</code>.
        </li>
        <li>
          <strong>Switches, checkboxes, likes:</strong> <code>on</code> / <code>off</code>.
        </li>
        <li>
          <strong>Dialogs, drawers, popovers:</strong> <code>open</code> and <code>close</code>. Small popovers: subtle.
        </li>
        <li>
          <strong>Route changes, pagination:</strong> <code>navigate</code>, with <code>direction: 'back'</code> going back.
        </li>
        <li>
          <strong>Saved, synced, copied:</strong> <code>success</code>, subtle. Published or paid: <code>success</code>, strong.
        </li>
        <li>
          <strong>Partial failure, retrying:</strong> <code>warning</code>. Rejected or denied: <code>error</code>. A field fails validation:{' '}
          <code>error</code>, subtle.
        </li>
        <li>
          <strong>New message:</strong> <code>notify</code>. Export ready, long job done: <code>ready</code>. Waiting for approval:{' '}
          <code>attention</code>.
        </li>
        <li>
          <strong>Upload or build in progress:</strong> <code>start('loading')</code>.
        </li>
      </ul>
      <p>
        Don't play a cue per streamed token, per item in a batch, on hover by default, or for numbers that update constantly. Play one cue when the
        work ends.
      </p>

      <h2>Behaviour</h2>
      <ul>
        <li>
          <strong>One voice per cue:</strong> playing a cue again fades its previous play instead of stacking, unless the cue says{' '}
          <code>retrigger: 'stack'</code>.
        </li>
        <li>
          <strong>Predictable:</strong> the same cue on the same element sounds exactly the same every time, on every visit. Nothing is random.
        </li>
        <li>
          <strong>Rate limited:</strong> each cue has a <code>minInterval</code> (typing is 35 ms), so bursts don't pile up.
        </li>
        <li>
          <strong>Quiet when idle:</strong> after two seconds of silence the audio engine suspends, so it costs nothing while unused.
        </li>
      </ul>
    </>
  );
}
