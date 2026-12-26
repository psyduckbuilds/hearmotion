'use client';
// Every cue in a small working scene, with its options and the code to copy.
// React draws each cell once and owns its options; the scenes then move their own elements, as GSAP and Motion do.
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { play, start } from 'hearmotion';
import { CopyButton } from './copy-button';

const gsapLib = () => import('gsap'), motionLib = () => import('motion');

const SPEED = ['speed', 'Speed', [['Slow', 2], ['Normal', 1], ['Fast', 0.5]]];
const DAMPING = ['damping', 'Bounce', [['A little', 20], ['Normal', 11], ['A lot', 5]]];
const EMPHASIS = ['hear-emphasis', 'Emphasis', [['Subtle', 'subtle'], ['Normal', 'normal'], ['Strong', 'strong']]];
const PITCH = ['hear-pitch', 'Pitch', [['Low', -7], ['Normal', 0], ['High', 7]]];
const MOVES = [SPEED, EMPHASIS, PITCH], SOUND = [EMPHASIS, PITCH];

// The chosen options, as code: in a play() call, or as attributes
const changed = (c) => [['emphasis', c.dataset.hearEmphasis, 'normal'], ['pitch', c.dataset.hearPitch, '0']].filter(([, v, d]) => v !== d);
const opts = (c) => changed(c).map(([k, v]) => `, ${k}: ${k === 'pitch' ? v : `'${v}'`}`).join('');
const only = (c) => (opts(c) ? `, {${opts(c).slice(1)} }` : '');
const attrs = (c) => changed(c).map(([k, v]) => ` data-hear-${k}="${v}"`).join('');

const ms = (c, n) => Math.round(n * c.dataset.speed);
const Go = ({ children, ...props }) => <button className="btn" data-go="" {...props}>{children}</button>;
function say(c, text) {
  const n = c.querySelector('.say');
  n.textContent = text;
  clearTimeout(n.timer);
  n.timer = setTimeout(() => { n.textContent = ''; }, 2400);
}
// Move an element with the browser's own animation, and have a cue follow it
function move(c, el, cue, frames, time, easing = 'cubic-bezier(.6, 0, .2, 1)', o = {}) {
  el.getAnimations().forEach((a) => a.cancel());
  const follow = el.animate(frames, { duration: ms(c, time), easing, fill: 'both' });
  play(cue, { follow, el: c.querySelector('[data-go]'), ...o });
  return follow;
}
const shift = (...xs) => xs.map((x) => ({ transform: `translate(${x})` }));
const follows = (cue, name) => (c) => `const anim = ${name}.animate(frames, ${ms(c, 600)});\nplay('${cue}', { follow: anim${opts(c)} });`;
// A press, a sound, and a line saying what happened
const outcome = (cue, title, label, text) => ({ title, cues: cue, options: SOUND, scene: <Go>{label}</Go>,
  go(c, b) { play(cue, { el: b }); say(c, text); }, code: (c) => `play('${cue}'${only(c)});` });
// A control that hearmotion binds itself; changing an option plays it once
const control = (cue, title, cues, scene, code) => ({ title, cues, options: SOUND, scene, go: (c) => play(cue, { el: c.querySelector('[data-hear]') }), code });

const EXAMPLES = {
  movement: [
    { title: 'Page change', cues: 'navigate', options: MOVES,
      scene: <><div className="track"><p aria-hidden="true">Three</p><p>One</p><p>Two</p><p>Three</p><p aria-hidden="true">One</p></div><span className="ctl"><Go data-go="back">Back</Go><Go>Next</Go></span></>,
      go(c, b) {
        const from = c.page ?? 0, back = b.dataset.go === 'back', to = back ? from - 1 : from + 1;
        c.page = (to + 3) % 3;
        const at = (n) => `${(n + 1) * -20}%`;
        // Past either end, start from the copy of this page on the other side
        const start = to > 2 ? -1 : to < 0 ? 3 : from;
        move(c, c.querySelector('.track'), 'navigate', shift(at(start), at(c.page)), 600, undefined, { direction: back ? 'back' : undefined });
      },
      code: follows('navigate', 'page') },
    { title: 'Drawer', cues: 'open, close', options: MOVES, scene: <><div className="drawer">Drawer</div><Go>Open</Go></>,
      go(c, b) {
        c.open = !c.open;
        b.textContent = c.open ? 'Close' : 'Open';
        move(c, c.querySelector('.drawer'), c.open ? 'open' : 'close', c.open ? shift('-101%', '0') : shift('0', '-101%'), 500);
      },
      code: (c) => `<button data-hear="open" data-hear-follow="#drawer"${attrs(c)}>Open</button>` },
    { title: 'Growing card', cues: 'expand', options: MOVES, scene: <><div className="grow" /><Go>Expand</Go></>,
      go(c, b) {
        c.big = !c.big;
        b.textContent = c.big ? 'Shrink' : 'Expand';
        const small = { width: '56px', height: '36px' }, big = { width: '230px', height: '84px' };
        move(c, c.querySelector('.grow'), 'expand', c.big ? [small, big] : [big, small], 600, undefined, { direction: c.big ? undefined : 'back' });
      },
      code: follows('expand', 'card') },
    { title: 'Message sent', cues: 'send', options: MOVES, scene: <><div className="chip">See you at six</div><Go>Send</Go></>,
      go(c) {
        const chip = c.querySelector('.chip');
        move(c, chip, 'send', shift('0, 0', '130px, -130px'), 550, 'cubic-bezier(.5, 0, .7, .6)').finished
          .then(() => { chip.getAnimations().forEach((a) => a.cancel()); chip.animate({ opacity: [0, 1] }, 250); }, () => {}); // cancelled: sent again
      },
      code: follows('send', 'message') },
    { title: 'Card dropped', cues: 'drop', options: MOVES, scene: <><div className="chip">Dropped card</div><Go>Drop</Go></>,
      go: (c) => move(c, c.querySelector('.chip'), 'drop', shift('0, -120px', '0, 0'), 500, 'cubic-bezier(.5, 0, .9, .7)'),
      code: follows('drop', 'card') },
    { title: 'Page wipe', cues: 'wipe', options: MOVES, scene: <><p className="big">Home</p><i /><Go>Change page</Go></>,
      async go(c, b) {
        const { gsap } = await gsapLib(), panel = c.querySelector('i'), pages = ['Home', 'Work', 'About'];
        if (c.tl?.isActive()) return;
        gsap.set(panel, { x: 0, xPercent: -101 });
        c.tl = gsap.timeline()
          .to(panel, { xPercent: 0, duration: ms(c, 550) / 1000, ease: 'power3.inOut' })
          .call(() => { c.page = ((c.page ?? 0) + 1) % 3; c.querySelector('p').textContent = pages[c.page]; })
          .to(panel, { xPercent: 101, duration: ms(c, 550) / 1000, ease: 'power3.inOut' });
        play('wipe', { follow: c.tl, el: b });
      },
      code: (c) => `const tl = gsap.timeline()\n  .to(panel, { xPercent: 0, duration: ${ms(c, 550) / 1000} })\n  .to(panel, { xPercent: 100, duration: ${ms(c, 550) / 1000} });\nplay('wipe', { follow: tl${opts(c)} });` },
    { title: 'Text reveal', cues: 'reveal', options: MOVES,
      scene: <><p className="big" role="img" aria-label="Hear it land">{[...'Hear it land'].map((x, i) => (x === ' ' ? x : <span key={i}>{x}</span>))}</p><Go>Reveal</Go></>,
      async go(c, b) {
        const { gsap } = await gsapLib();
        c.notes?.release();
        c.tween?.kill();
        c.tween = gsap.fromTo(c.querySelectorAll('p span'), { yPercent: 110 }, { yPercent: 0, duration: 0.6, stagger: ms(c, 70) / 1000, ease: 'power3.out' });
        c.notes = play('reveal', { follow: c.tween, el: b });
      },
      code: (c) => `const tween = gsap.from(letters, { yPercent: 110, stagger: ${ms(c, 70) / 1000} });\nplay('reveal', { follow: tween${opts(c)} });` },
    { title: 'Spring', cues: 'spring', options: [DAMPING, EMPHASIS, PITCH], scene: <><div className="ball" /><Go>Bounce</Go></>,
      async go(c) {
        const { animate } = await motionLib(), ball = c.querySelector('.ball');
        c.spring?.stop();
        c.spring = animate(ball, { x: [-100, 0] }, { type: 'spring', stiffness: 260, damping: Number(c.dataset.damping) });
        play('spring', { follow: c.spring, el: ball });
      },
      code: (c) => `const anim = animate(ball, { x: 0 }, { type: 'spring', stiffness: 260, damping: ${c.dataset.damping} });\nplay('spring', { follow: anim, el: ball${opts(c)} });` },
    { title: 'Drag', cues: 'drag', options: SOUND, scene: <><div className="card">Drag me</div></>,
      setup(c) {
        const card = c.querySelector('.card');
        let hand = null;
        const off = new AbortController(), { signal } = off;
        card.addEventListener('pointerdown', (e) => {
          card.setPointerCapture(e.pointerId);
          card.getAnimations().forEach((a) => a.cancel());
          hand?.sound.release();
          hand = { x: e.clientX, y: e.clientY, sound: start('drag', { follow: card }) };
        }, { signal });
        card.addEventListener('pointermove', (e) => {
          if (hand) card.style.transform = `translate(${e.clientX - hand.x}px, ${e.clientY - hand.y}px)`;
        }, { signal });
        // Let go: it slides home, and the held sound follows it there
        const drop = () => {
          if (!hand) return;
          const { sound } = hand, from = card.style.transform || 'none';
          hand = null;
          card.style.transform = '';
          card.animate([{ transform: from }, { transform: 'none' }], { duration: 350, easing: 'ease-out' }).finished.then(() => sound.release(), () => sound.release());
        };
        card.addEventListener('pointerup', drop, { signal });
        card.addEventListener('pointercancel', drop, { signal });
        return () => { off.abort(); hand?.sound.release(); };
      },
      code: (c) => `card.onpointerdown = () => { sound = start('drag', { follow: card${opts(c)} }); };\ncard.onpointerup = () => sound.release();` },
    { title: 'Scroll', cues: 'drag', options: SOUND, scene: <><div className="strip" tabIndex={0} role="group" aria-label="A strip to scroll sideways"><div>{Array.from({ length: 14 }, (_, i) => <b key={i} />)}</div></div></>,
      setup(c) {
        const strip = c.querySelector('.strip');
        let roll = null, rest;
        const still = () => { roll?.release(); roll = null; };
        const scroll = () => {
          roll ??= start('drag', { follow: strip.firstElementChild });
          clearTimeout(rest);
          rest = setTimeout(still, 200);
        };
        strip.addEventListener('scroll', scroll);
        return () => { strip.removeEventListener('scroll', scroll); clearTimeout(rest); still(); };
      },
      code: (c) => `strip.addEventListener('scroll', () => {\n  sound ??= start('drag', { follow: strip.firstElementChild${opts(c)} });\n  clearTimeout(rest);\n  rest = setTimeout(() => { sound.release(); sound = null; }, 200);\n});` },
  ],
  controls: [
    control('tap', 'Button', 'tap', <button className="btn" data-hear>Save</button>, (c) => `<button data-hear${attrs(c)}>Save</button>`),
    control('type', 'Typing', 'type, enter', <textarea data-hear placeholder="Type, then press Enter" aria-label="Type anything" />, (c) => `<textarea data-hear${attrs(c)}></textarea>`),
    control('select', 'Tabs', 'select', <fieldset className="seg" data-hear aria-label="Period">{['Day', 'Week', 'Month'].map((x, i) => <label key={x}><input type="radio" name="period" defaultChecked={!i} />{x}</label>)}</fieldset>,
      (c) => `<fieldset data-hear${attrs(c)}>…radio buttons…</fieldset>`),
    control('tick', 'Slider', 'tick', <input type="range" data-hear min="0" max="10" defaultValue="5" aria-label="Level" />, (c) => `<input type="range" data-hear${attrs(c)}>`),
    control('on', 'Switch', 'on, off', <input type="checkbox" className="switch" role="switch" data-hear aria-label="Switch" />, (c) => `<input type="checkbox" role="switch" data-hear${attrs(c)}>`),
  ],
  feedback: [
    outcome('success', 'Success', 'Publish', 'Published'),
    outcome('warning', 'Warning', 'Sync files', 'Synced, 2 files skipped'),
    outcome('error', 'Error', 'Pay', 'Card declined'),
    outcome('notify', 'New message', 'Get a message', 'Mia: are you coming?'),
    outcome('ready', 'Result ready', 'Export', 'Your export is ready'),
    outcome('attention', 'Needs an answer', 'Ask me', 'Waiting for your approval'),
    { title: 'Counting number', cues: 'count', options: MOVES, scene: <><span className="num">0</span><Go>Add</Go></>,
      go(c) {
        const num = c.querySelector('.num'), from = c.value ?? 0, to = from + 1284, time = ms(c, 900), t0 = performance.now();
        cancelAnimationFrame(c.raf);
        play('count', { el: num, duration: time });
        const step = (t) => {
          const f = Math.min(1, Math.max(0, (t - t0) / time));
          c.value = Math.round(from + (to - from) * (1 - (1 - f) ** 3));
          num.textContent = c.value.toLocaleString();
          if (f < 1) c.raf = requestAnimationFrame(step);
        };
        c.raf = requestAnimationFrame(step);
      },
      code: (c) => `play('count', { el: total, duration: ${ms(c, 900)}${opts(c)} });` },
    { title: 'Loading', cues: 'loading', options: SOUND, scene: <Go>Upload</Go>,
      go(c, b) {
        if (b.disabled) return;
        const busy = start('loading', { el: b });
        b.disabled = true;
        b.textContent = 'Uploading…';
        setTimeout(() => { busy.release(); b.disabled = false; b.textContent = 'Upload'; if (b.isConnected) play('success', { el: b }); }, 2500);
      },
      code: (c) => `const busy = start('loading'${only(c)});\nawait upload();\nbusy.release();` },
  ],
};

function Example({ ex }) {
  const cell = useRef(null);
  // Options live on the cell as data attributes: hearmotion reads data-hear-* from around whatever plays
  const [chosen, setChosen] = useState(() => Object.fromEntries(ex.options.map(([key, , values]) => [`data-${key}`, String(values[1][1])])));
  useEffect(() => ex.setup?.(cell.current), [ex]);
  const go = async (button) => { try { await ex.go?.(cell.current, button); } catch { say(cell.current, 'Couldn’t load the library. Check your connection.'); } };
  const choose = (key, value) => {
    flushSync(() => setChosen({ ...chosen, [`data-${key}`]: value })); // on the cell before it plays
    go(cell.current.querySelector('[data-go=""]'));
  };
  return (
    <div ref={cell} {...chosen} onClick={(e) => { const b = e.target.closest('[data-go]'); if (b) go(b); }}>
      <div className="top"><strong>{ex.title}</strong><code>{ex.cues}</code><CopyButton className="link" label="Copy code" title={`Copy code: ${ex.title}`} text={() => ex.code(cell.current)} /></div>
      <div className="scene">{ex.scene}<span className="say" role="status" /></div>
      <div className="options">
        {ex.options.map(([key, label, values]) => (
          <label key={key}>{label}
            <select value={chosen[`data-${key}`]} onChange={(e) => choose(key, e.target.value)}>{values.map(([name, v]) => <option key={name} value={v}>{name}</option>)}</select>
          </label>
        ))}
      </div>
    </div>
  );
}

export function Examples({ group }) {
  useEffect(() => { gsapLib().catch(() => {}); motionLib().catch(() => {}); }, []);
  return <div className="grid" id={group}>{EXAMPLES[group].map((ex) => <Example key={ex.title} ex={ex} />)}</div>;
}
