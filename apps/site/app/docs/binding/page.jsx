import Link from 'next/link';
import { Code } from '../../../components/code';

export const metadata = { title: 'Binding to the DOM', description: 'Wire sounds to markup with data-hear attributes and bind().' };

export default function Page() {
  return (
    <>
      <h1>Binding to the DOM</h1>
      <p className="lede">
        <code>bind()</code> listens once at the root and plays cues for any element marked with <code>data-hear</code>, including elements added
        later.
      </p>
      <Code>{`import { bind } from 'hearmotion';

const unbind = bind();`}</Code>
      <p>
        It returns a function that removes the listeners. Bind a smaller root, like a component's container, with <code>bind(element)</code>. Binding
        the same root twice is safe: listeners stay until every caller has unbound.
      </p>

      <h2>Attributes</h2>
      <table>
        <thead>
          <tr>
            <th>Attribute</th>
            <th>Meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>data-hear</code>
            </td>
            <td>The cue. Empty uses the trigger's default cue.</td>
          </tr>
          <tr>
            <td>
              <code>data-hear-on</code>
            </td>
            <td>
              Which interaction plays it. Inferred when left out; <code>none</code> turns it off.
            </td>
          </tr>
          <tr>
            <td>
              <code>data-hear-emphasis</code>
            </td>
            <td>
              <code>subtle</code>, <code>normal</code> or <code>strong</code>. Inherited from ancestors.
            </td>
          </tr>
          <tr>
            <td>
              <code>data-hear-volume</code>
            </td>
            <td>0–1. Inherited.</td>
          </tr>
          <tr>
            <td>
              <code>data-hear-pitch</code>
            </td>
            <td>Semitones up or down. Inherited.</td>
          </tr>
          <tr>
            <td>
              <code>data-hear-follow</code>
            </td>
            <td>
              Fit the sound to an animation: empty for this element, or a selector. See <Link href="/docs/motion/">Sound that follows motion</Link>.
            </td>
          </tr>
          <tr>
            <td>
              <code>data-hear-mute</code>
            </td>
            <td>Nothing inside makes a sound.</td>
          </tr>
        </tbody>
      </table>
      <p>When marked elements nest, the innermost one decides, and one event never plays more than one cue.</p>

      <h2>Triggers</h2>
      <table>
        <thead>
          <tr>
            <th>
              <code>data-hear-on</code>
            </th>
            <th>Plays on</th>
            <th>Default cue</th>
            <th>Inferred for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>click</code>
            </td>
            <td>click, so Enter and Space on buttons count</td>
            <td>
              <code>tap</code>
            </td>
            <td>Everything else</td>
          </tr>
          <tr>
            <td>
              <code>key</code>
            </td>
            <td>keys that edit text</td>
            <td>
              <code>type</code>
            </td>
            <td>Text inputs, textareas, contenteditable</td>
          </tr>
          <tr>
            <td>
              <code>change</code>
            </td>
            <td>change</td>
            <td>
              <code>select</code>; <code>on</code>/<code>off</code> for checkboxes
            </td>
            <td>Selects, checkboxes, radios, fieldsets</td>
          </tr>
          <tr>
            <td>
              <code>slide</code>
            </td>
            <td>input, pitch following the value</td>
            <td>
              <code>tick</code>
            </td>
            <td>Range inputs</td>
          </tr>
          <tr>
            <td>
              <code>press</code>
            </td>
            <td>pointerdown, Enter or Space</td>
            <td>
              <code>tap</code>
            </td>
            <td>Never</td>
          </tr>
          <tr>
            <td>
              <code>hover</code>
            </td>
            <td>a mouse entering</td>
            <td>
              <code>select</code>
            </td>
            <td>Never</td>
          </tr>
          <tr>
            <td>
              <code>focus</code>
            </td>
            <td>focusin</td>
            <td>
              <code>select</code>
            </td>
            <td>Never</td>
          </tr>
        </tbody>
      </table>
      <div className="demos">
        <button data-hear className="btn">
          click
        </button>
        <button data-hear data-hear-on="press" className="btn">
          press
        </button>
        <span className="btn" data-hear data-hear-on="hover">
          hover
        </span>
        <button data-hear data-hear-on="focus" className="btn">
          focus
        </button>
        <button data-hear disabled className="btn" style={{ opacity: 0.45 }}>
          disabled
        </button>
      </div>
      <p>Disabled controls stay silent.</p>

      <h2>Typing</h2>
      <ul>
        <li>Printable keys, Space, Backspace and Delete play. Space plays a little lower, Backspace and Delete lower still.</li>
        <li>Enter plays in a textarea or contenteditable, not in a one-line field, where it submits.</li>
        <li>
          Shortcuts, arrows, modifier keys, IME composition and held keys stay silent. Holding Backspace keeps playing until there is nothing left to
          delete.
        </li>
        <li>Password fields never play.</li>
        <li>Fast typing is lighter: the shorter the gap between keys, the softer each one.</li>
      </ul>
      <p>
        <input type="text" data-hear placeholder="Try typing here" aria-label="Try typing" />
      </p>

      <h2>Playing for an element</h2>
      <p>When you play from code, pass the element so the sound takes its size, position and attributes:</p>
      <Code>{`form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const ok = await save();
  play(ok ? 'success' : 'error', { el: form.querySelector('[type=submit]') });
});`}</Code>
    </>
  );
}
