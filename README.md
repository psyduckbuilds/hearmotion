# hearmotion

**Sound that follows your animation, frame by frame.** A sound library for your product, made in code. One file, no audio files, no dependencies.

**[Hear it at hearmotion.pages.dev](https://hearmotion.pages.dev)**

[![Watch the 36-second film, with sound: a box slides across the screen and its sound follows its speed](video/poster.png)](https://cdn.jsdelivr.net/gh/psyduckbuilds/hearmotion@main/video/hearmotion.mp4)

```js
play('open', { follow: drawer });
```

- **Follows your motion.** Point hearmotion at an animating element and it follows the real speed, frame by frame: faster is louder and brighter, slower is softer, and when the motion stops, the sound stops. It pans across the speakers with the element too.
- **A cue for each job.** Taps, typing, choices, toggles, navigation, success, errors, loading, dragging, page wipes.
- **Shaped by the element.** Bigger controls sound a little lower, and sounds come from where they are on screen.
- **Predictable.** The same cue on the same element sounds the same every time.
- **Off until asked.** Silent until the visitor turns it on; the choice and volume are remembered.

## Install

```sh
npm install hearmotion
```

Without a build step, import it from a CDN:

```js
import { bind, play } from 'https://cdn.jsdelivr.net/npm/hearmotion@0.1.0/hearmotion.js';
```

An agent skill lives in `skills/hearmotion/`; install it with `npx skills add psyduckbuilds/hearmotion`.

## Getting started

```html
<button data-hear>Save</button>                 <!-- tap -->
<input type="text" data-hear>                   <!-- ticks as you type -->
<button data-hear="success">Publish</button>
<button data-hear="open" data-hear-follow="#drawer">Open</button>
```

```js
import { bind, enable, enabled, play, start } from 'hearmotion';

bind();
soundSwitch.onclick = () => enable(!enabled());  // in a click, so the browser lets audio start

const busy = start('loading');
try {
  await publish();
  play('success', { emphasis: 'strong' });
} catch {
  play('error');
} finally {
  busy.release();
}
```

Settings: `enable(on)`, `enabled()`, `setVolume(0–1)`, `volume()`. Both are stored in `localStorage`.

## Following motion

```js
play('open', { follow: drawer });                       // whatever is animating on or inside it
play('open', { el: drawer, follow: true });             // the same
play('navigate', { follow: card.animate(frames, 600) }); // one particular animation
```

Movement cues (`navigate`, `open`, `close`, `expand`, `send`, `drop`, `wipe`, `spring`, `drag`, or your own with `moves: true`) are driven by the element's speed, size and opacity on every frame, so eases, springs, bounces, pauses, reversals and speed changes are all heard. Other cues have a shape of their own, so they wait out the delay and are stretched to the animation's length (80 ms to 4 s).

With several animations, hearmotion follows the one that ends last and ignores endless ones. If only a colour or a rotation changes there is no movement to follow, so the cue is stretched. If nothing changes at all, hearmotion stays silent. If nothing is animating it looks again on the next frame, then plays the cue at its own length. Pass `pan` to stop it travelling, or `direction` to choose which way a cue glides.

It works with CSS transitions, CSS animations and `element.animate()`, and with GSAP and Motion if you pass what they return:

```js
play('open', { follow: gsap.to(drawer, { x: 0, duration: 0.6 }) });                   // a tween or timeline
play('open', { follow: animate(drawer, { x: 0 }, { type: 'spring' }), el: drawer });  // Motion
play('open', { follow: drawer, duration: 500 });                                      // anything else a script draws
```

Motion doesn't report repeats, so a stretched chime covers only the first pass; movement cues follow them all. A React `<motion.div>` doesn't hand out its animation: use `useAnimate()`, or pass `duration`.

**Staggers.** `reveal` plays one note per item, climbing a scale. Pass a staggered GSAP tween, or say how many items and how far apart (in seconds) for anything else:

```js
play('reveal', { follow: gsap.from(letters, { y: 40, stagger: 0.05 }) });
play('reveal', { count: letters.length, stagger: 0.05 });
```

**Drags and scrolls.** These have no end to read, so hold the sound yourself. It is silent while the element is still:

```js
const h = start('drag', { follow: card }); // on pointerdown
h.release();                               // on pointerup
```

## Cues

| Cue | Job |
| --- | --- |
| `tap` | Buttons and links |
| `type`, `enter` | Keys that edit text; Enter in a textarea |
| `select` | Options, tabs, radios, menu items |
| `tick` | Slider steps |
| `on`, `off` (`toggle`) | Switches and checkboxes |
| `open`, `close` | Menus, drawers, dialogs, disclosures |
| `expand` | A card, accordion or image growing into place |
| `send` | A message or item flying off |
| `drop` | Something landing: a dragged card, a toast from above |
| `wipe` | A page transition or curtain |
| `spring` | Anything elastic; the pitch bends with each wobble |
| `drag` | Dragging or scrolling: `start('drag', { follow: el })`, then `release()` |
| `reveal` | Items appearing one by one: a note for each |
| `navigate` | Pages, routes, carousels; `direction: 'back'` falls |
| `success`, `warning`, `error` | Done; done but needs a look; failed |
| `notify` | Something new arrived |
| `ready` | A result is there, nothing confirmed |
| `attention` | Blocked until someone answers |
| `count` | A number animating; pass `duration` to match it |
| `loading` | Held while busy: `start('loading')` |

**Which one?** Pick by the job, not the sound. Saved or copied: `success`, subtle. Paid or published: `success`, strong. Field fails validation: `error`, subtle. Long job finished while away: `ready`. Waiting for approval: `attention`. Don't play a cue per streamed token, per item in a batch, or for numbers that change constantly: play one when the work ends.

## Emphasis

How much an action matters. It changes the arrangement, not just the volume: `subtle` drops ornament layers, `strong` adds a layer only it plays.

```js
play('success', { emphasis: 'strong' });
```

```html
<div data-hear-emphasis="subtle">…a whole quiet toolbar…</div>
```

## Play options

| Option | What it does |
| --- | --- |
| `el` | Lends its size (pitch), position (pan) and `data-hear-*` attributes |
| `emphasis` | `subtle`, `normal` or `strong` |
| `volume` | `0–1`, this play only |
| `pitch` | Semitones up or down |
| `pan` | `-1` left to `1` right; overrides the position |
| `delay` | Seconds |
| `stretch` | Lengthens or shortens every envelope and glide |
| `duration` | Milliseconds the cue should last (80–4000), e.g. a counting animation |
| `follow` | `true`, an element, an `Animation`, a GSAP tween or Motion's `animate()`: fit the sound to that motion |
| `count`, `stagger` | For `reveal`: how many items, and the seconds between them |
| `direction` | `forward` steps up a little; `back` steps down and reverses glides |

`play()` and `start()` return a handle with `release()`. Playing a cue again fades its previous play instead of stacking, and each cue has a minimum interval (typing is 35 ms) so bursts don't pile up.

## Binding

`bind(root = document)` listens once at the root, so elements added later work too. It returns an unbind function. Binding the same root twice is safe: it stays bound until every caller unbinds.

| Attribute | Meaning |
| --- | --- |
| `data-hear` | The cue. Empty uses the trigger's default. |
| `data-hear-on` | Which interaction plays it. Inferred when left out. |
| `data-hear-emphasis` | Inherited from ancestors. |
| `data-hear-volume` | `0–1`. Inherited. |
| `data-hear-pitch` | Semitones. Inherited. |
| `data-hear-mute` | Nothing inside makes a sound. |
| `data-hear-follow` | Fit the sound to an animation: empty for this element, or a selector. |

| `data-hear-on` | Plays on | Default cue | Inferred for |
| --- | --- | --- | --- |
| `click` | click, so Enter and Space on buttons count | `tap` | Everything else |
| `key` | keys that edit text | `type` | Text inputs, textareas, contenteditable |
| `change` | change | `select` (`on`/`off` for checkboxes) | Selects, checkboxes, radios, fieldsets |
| `slide` | input, pitch following the value | `tick` | Range inputs |
| `press` | pointerdown, Enter or Space | `tap` | Never |
| `hover` | a mouse entering | `select` | Never |
| `focus` | focusin | `select` | Never |

The innermost marked element decides. Disabled controls stay silent.

**Typing:** printable keys, Space (lower), Backspace and Delete (lower still) play. Enter plays in a textarea, not in a one-line field where it submits. Password fields, shortcuts, arrows, IME composition and held keys stay silent; holding Backspace keeps playing until the field is empty.

## Making cues

A cue is plain data: layers that start together unless offset, each with its own envelope. Add your own to `CUES`, or pass one straight to `play()`.

```js
import { CUES, play } from 'hearmotion';

CUES.pop = {
  layers: [
    { tone: 500, glide: 1400, glideTime: 0.04, decay: 0.1, peak: 0.08 },
    { noise: 3000, decay: 0.006, peak: 0.12, from: 'normal' },
    { tone: 180, decay: 0.03, peak: 0.1, from: 'strong' },
  ],
};
play('pop');
```

| Layer option | Default | What it does |
| --- | --- | --- |
| `tone` / `noise` | | Hz. A tone is an oscillator; noise is filtered noise centred there |
| `wave` | `sine` | Tone waveform: `sine`, `triangle`, `square`, `sawtooth` |
| `color`, `filter`, `q` | `white`, `bandpass`, `1` | Noise colour (`white`, `pink`, `brown`) and its filter |
| `glide`, `glideTime` | | Sweep the pitch (or filter) to this Hz |
| `attack`, `decay`, `peak` | `0.002`, `0.2`, `0.1` | Rise, fall away, level |
| `sustain`, `release`, `hold` | `0`, `0.15`, `0.4` | Held layers: settle at this fraction of peak until released |
| `tremolo` | | `{ rate, depth }` |
| `partials` | | `[[ratio, level, decayScale]]` extra quieter overtones, e.g. a bell's `2.76` |
| `offset` | `0` | Seconds after the cue starts: arpeggios, double taps |
| `bend` | `0` | In movement cues, semitones a tone leans up at full speed |
| `from` | | `normal` or `strong`: the lowest emphasis it plays at |

| Cue option | Default | What it does |
| --- | --- | --- |
| `gain` | `1` | Scales the whole cue |
| `room` | `1` | How much it sends to the room |
| `minInterval` | `0.02` | Seconds before it can play again |
| `retrigger` | `replace` | `replace` fades the previous play; `stack` overlaps |
| `length` | from the layers | The cue's natural length in seconds, which `duration` stretches |
| `moves` | `false` | A movement cue: driven by the speed of what it follows. Needs a layer with `glide` |
| `steps` | `false` | One note per item of a stagger, like `reveal` |

## Rendering

`renderToBuffer(cue, options)` renders through the same graph into an `AudioBuffer`, without a user gesture. Use it for waveforms, measuring loudness, or export with `toWav(buffer)`. Options are the play options plus `sampleRate` (48000) and `tail` (`false` stops at the cue, leaving out the room).

```js
const wav = toWav(await renderToBuffer('success', { emphasis: 'strong' }));
```

## Working on hearmotion

A pnpm workspace. The library has no dependencies and no build step.

| Folder | What it is |
| --- | --- |
| `packages/hearmotion` | The library: one plain JavaScript file and its types |
| `apps/site` | The website, a Next.js app that uses the library as `workspace:*` |
| `skills/hearmotion` | The agent skill |

```sh
pnpm install
pnpm dev     # the site, on http://localhost:3000
pnpm test    # plays the library in a real browser and measures the sound
pnpm build   # the site as static files, in apps/site/out
```

The tests need Chromium once: `pnpm --filter hearmotion exec playwright install chromium`.

To serve the site from a subfolder, such as a GitHub project page, build with `BASE_PATH=/hearmotion pnpm build`.

## License

[MIT](LICENSE)
