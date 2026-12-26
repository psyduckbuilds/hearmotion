---
name: hearmotion
description: Add, tune or debug interface sounds with hearmotion (hearmotion.js), a one-file Web Audio library whose sounds fit the animation they belong to. Use when someone asks for UI sounds, click or typing sounds, a success/error chime, a loading sound, a sound switch, a sound that matches an animation, a custom cue, or asks why a hearmotion sound isn't playing.
---

# hearmotion

hearmotion is a sound library for interfaces: one ES module with no dependencies and no audio files. Install it with `npm install hearmotion` and import from `hearmotion`. Read `hearmotion.d.ts` in the package before writing code against it: the exports are `bind`, `play`, `start`, `enable`, `enabled`, `setVolume`, `volume`, `CUES`, `renderToBuffer`, `toWav`, `pitchFor`.

**If something animates, follow it.** `play('open', { follow: drawer })` makes the sound from the drawer's real speed, frame by frame, until it stops. That applies to movement cues (`navigate`, `open`, `close`, `expand`, `send`, `drop`, `wipe`, `spring`, `drag`, or a cue with `moves: true`); others are stretched to the animation's length. Don't copy a duration out of the CSS by hand.

## Wiring

1. **Bind once** at the app root: `bind()` (it returns its own cleanup). In React, `useEffect(() => bind(), [])` in a client component. Never bind per component.
2. **Add a sound switch.** hearmotion is silent until `enable(true)` is called, and the call must happen inside a click so the browser lets audio start. Use `aria-pressed` on the switch. The choice persists in `localStorage`.
3. **Mark controls in markup:** `<button data-hear>` (tap), `<input type="text" data-hear>` (typing), `<input type="range" data-hear>` (ticks). Silence regions with `data-hear-mute`.
4. **Fit motion.** In markup, `data-hear="open" data-hear-follow="#drawer"`; in code, `{ follow: element }` or `{ follow: animation }`. Call `play()` after starting the animation, or in the same event. It sees CSS transitions, CSS animations and `element.animate()`. For GSAP pass the tween or timeline: `{ follow: gsap.to(...) }`. For Motion pass the controls and the element: `{ follow: animate(el, ...), el }`; `<motion.div>` has no controls, so use `useAnimate()` or add `duration`. For other script-drawn motion, pass the element and `duration` in ms.
5. **Play outcomes from code,** where the app knows the result:

```js
const busy = start('loading');
try { await save(); play('success', { el: button }); }
catch { play('error', { el: button }); }
finally { busy.release(); }
```

Pass `el` whenever there is an element: it sets pitch from size and pan from position.

## Which cue

| Moment | Cue |
| --- | --- |
| Primary button | `tap`; secondary: `tap` + `data-hear-emphasis="subtle"` |
| Typing | `type` (bound fields do this; Enter plays `enter` in textareas only) |
| Menu option, tab, radio, select | `select` |
| Switch, checkbox, like | `on` / `off` (bound checkboxes do this) |
| Slider | `tick` (bound range inputs follow the value) |
| Menu, popover, dialog, accordion | `open` / `close`, with `follow` if it animates |
| Card or image growing into place | `expand` with `follow` |
| Message or item flying off | `send` with `follow` |
| Dragged card landing, item falling into place | `drop` with `follow` |
| Page transition, curtain | `wipe` with `follow` |
| Spring or elastic ease | `spring` with `follow` |
| Drag, scroll strip | `start('drag', { follow: el })` on pointerdown, `release()` on pointerup |
| Staggered letters, cards, rows | `play('reveal', { follow: gsapTween })` or `{ count, stagger }` in seconds |
| Route change, pagination, carousel | `navigate`; `{ direction: 'back' }` going back |
| Saved, copied, synced | `success`, subtle |
| Published, paid, deployed | `success`, strong |
| Partial failure, retrying | `warning` |
| Rejected, failed | `error`; a field failing validation: subtle |
| New message | `notify` |
| Export ready, long job done | `ready` |
| Waiting on the user (approval, reminder) | `attention` |
| Animated number | `count` with `{ duration: ms }` matching the animation |
| Work in progress | `start('loading')`, released when it ends |

**Leave silent:** streamed tokens, each item in a batch, hover (unless asked), focus moves, scroll, constantly updating numbers, and anything that fires many times a minute. Play one cue when the work ends. For apps open all day, default secondary controls to subtle.

## Designing a cue

A cue is data. Add it to `CUES` or pass the object to `play()`:

```js
CUES.pop = {
  layers: [
    { tone: 500, glide: 1400, glideTime: 0.04, decay: 0.1, peak: 0.08 },
    { noise: 3000, decay: 0.006, peak: 0.12, from: 'normal' },
    { tone: 180, decay: 0.03, peak: 0.1, from: 'strong' },
  ],
};
```

Layer keys: `tone` or `noise` (Hz), `wave`, `color` (`white`/`pink`/`brown`), `filter`, `q`, `glide`, `glideTime`, `attack`, `decay`, `peak`, `sustain`, `release`, `hold`, `offset`, `tremolo: { rate, depth }`, `partials: [[ratio, level, decayScale]]`, `from: 'normal' | 'strong'`. Cue keys: `layers`, `gain`, `room`, `minInterval`, `retrigger`, `length`. Cues are deterministic: the same cue on the same element always sounds the same, so don't add randomness. Every cue needs at least one layer without `from`.

Turning words into numbers:

| Ask | Change |
| --- | --- |
| softer | lower `peak`, longer `attack` (0.005–0.01), drop the noise layer or lower its frequency |
| warmer | lower frequencies, `sine` over `triangle`, noise `color: 'pink'` or a `lowpass` filter |
| crisper, snappier | shorter `decay`, a brief high noise (3000–6000 Hz, decay ≤ 0.015) |
| heavier | add a low tone (120–300 Hz) gliding down, `from: 'strong'` |
| glassy, bell-like | sine with `partials: [[2.76, 0.25]]`, longer `decay` |
| happier | rising intervals: major third (×1.26), fifth (×1.5) |
| sadder, wrong | falling intervals: minor third down (×0.84), `triangle`, a low thud |
| more urgent | higher pitch, repeated notes via `offset`, longer ring |
| airy, motion | pink noise gliding between ~500 and ~2400 Hz with a slow `attack` |

Keep proportions: input cues under ~100 ms with peaks ≤ 0.12; outcomes can ring longer but scale them with `gain` so they sit about 8 dB above `tap`, not on top of it.

## Measuring

You cannot hear the result, so measure it. In a browser (or headless Chrome), render and compare against the built-in cue for the same job:

```js
const peakDb = async (cue) => {
  const b = await renderToBuffer(cue, { tail: false });
  let p = 0; for (const x of b.getChannelData(0)) p = Math.max(p, Math.abs(x));
  return { ms: Math.round(b.duration * 1000), db: +(20 * Math.log10(p)).toFixed(1) };
};
console.log(await peakDb(CUES.pop), await peakDb('tap'));
```

Built-in reference: input cues peak around −30 to −40 dB, motion −23 to −30, outcomes −21 to −25, `loading` −31. Say plainly that the numbers describe length and loudness, not whether it sounds good, and ask the person to listen. Offer `toWav(await renderToBuffer(cue))` to export a file for them.

## When a sound doesn't play

Check in this order:

1. `enabled()` is false: nothing calls `enable(true)`, or it isn't called from a click.
2. `bind()` never ran, ran on a root that doesn't contain the element, or its cleanup already ran.
3. The element lacks `data-hear`, or its trigger doesn't match: a `data-hear-on="press"` element ignores click; `data-hear-on="none"` never plays.
4. The control is disabled or a password field. These are silent on purpose.
5. Enter in a one-line input is silent on purpose (it submits).
6. `minInterval` dropped it: the same cue played less than 20 ms earlier (35 ms for `type`).
7. The cue name is misspelled: `play()` with an unknown name is silent. Check it exists in `CUES`.
8. It plays but ignores the animation: the motion is drawn by a script, so the browser doesn't list it in `getAnimations()`. Pass the GSAP tween or Motion controls as `follow`, or add `duration`.
9. Everything is in `from: 'strong'` layers and it's playing at subtle.
10. It's inside `data-hear-mute`.
