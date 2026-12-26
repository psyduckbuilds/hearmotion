'use client';
import { Play, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { play } from 'hearmotion';
import { Code } from './code';
import { SoundOn } from './sound-on';

const START = { library: 'browser', speed: '1', duration: '1.2', delay: '0', easing: 'ease-in-out', ease: 'power3.inOut', bounce: '0.4', cue: 'navigate' };
const delayed = (v, ms) => (Number(v.delay) ? ` delay: ${v.delay * ms},` : '');

// What each library does differently. v is the form's values; from is only given by Play, which starts again from the left.
const LIBS = {
  browser: {
    label: 'CSS / browser',
    load: async () => null,
    run(_, el, x, from, v) {
      const now = new DOMMatrix(getComputedStyle(el).transform).e;
      el.getAnimations().forEach((a) => a.cancel());
      const a = el.animate([{ transform: `translateX(${from ?? now}px)` }, { transform: `translateX(${x}px)` }],
        { duration: v.duration * 1000, delay: v.delay * 1000, easing: v.easing, fill: 'both' });
      a.playbackRate = Number(v.speed);
      return a;
    },
    alive: (a) => a.playState === 'running',
    busy: (a) => a.playState === 'running' && a.playbackRate > 0,
    turn: (a) => a.reverse(),
    stop: () => {},
    speed: (a, s) => { a.playbackRate = a.playbackRate < 0 ? -s : s; },
    code: (v) => `const anim = box.animate({ transform: ['none', 'translateX(300px)'] }, {
  duration: ${Math.round(v.duration * 1000)},${delayed(v, 1000)} easing: '${v.easing}',
})${v.speed !== '1' ? `\nanim.playbackRate = ${v.speed}` : ''}
play('${v.cue}', { follow: anim })`,
  },
  gsap: {
    label: 'GSAP',
    load: () => import('gsap'),
    run({ gsap }, el, x, from, v) {
      const to = { x, duration: Number(v.duration), delay: Number(v.delay), ease: v.ease, overwrite: true };
      return (from == null ? gsap.to(el, to) : gsap.fromTo(el, { x: from }, to)).timeScale(Number(v.speed));
    },
    alive: (t) => t.isActive(),
    busy: (t) => t.totalProgress() < 1 && !t.reversed(),
    turn: (t) => t.reverse(),
    stop: (t) => t.kill(),
    speed: (t, s) => t.timeScale(t.reversed() ? -s : s),
    code: (v) => `const tween = gsap.to(box, {
  x: 300, duration: ${v.duration},${delayed(v, 1)} ease: '${v.ease}',
})${v.speed !== '1' ? `\ntween.timeScale(${v.speed})` : ''}
play('${v.cue}', { follow: tween })`,
  },
  motion: {
    label: 'Motion',
    load: () => import('motion'),
    run({ animate }, el, x, from, v) {
      const m = animate(el, { x: from == null ? x : [from, x] }, { type: 'spring', duration: Number(v.duration), bounce: Number(v.bounce), delay: Number(v.delay) });
      m.speed = Number(v.speed);
      return m;
    },
    alive: (m) => m.state === 'running',
    busy: (m) => m.state === 'running' && m.speed > 0,
    turn: (m) => { m.speed = -m.speed; },
    stop: (m) => m.stop(),
    speed: (m, s) => { m.speed = m.speed < 0 ? -s : s; },
    code: (v) => `const controls = animate(box, { x: 300 }, {
  type: 'spring', duration: ${v.duration}, bounce: ${v.bounce},${delayed(v, 1)}
})${v.speed !== '1' ? `\ncontrols.speed = ${v.speed}` : ''}
play('${v.cue}', { follow: controls, el: box })`,
  },
};

const Slider = ({ name, label, unit = '', value, ...range }) => (
  <label>{label} <input type="range" name={name} defaultValue={START[name]} {...range} /><output>{value}{unit}</output></label>
);
const Pick = ({ name, label, options }) => (
  <label>{label} <select name={name} defaultValue={START[name]}>{options.map((o) => <option key={o}>{o}</option>)}</select></label>
);

// One square, moved by the browser, GSAP or Motion, with hearmotion following it
export function Playground() {
  const form = useRef(null), stage = useRef(null), running = useRef(null), [v, setV] = useState(START), [status, setStatus] = useState('');

  // The form holds the values, so a handler never sees an old render's
  const read = () => Object.fromEntries(new FormData(form.current));
  const stop = () => { if (running.current) LIBS[running.current.name].stop(running.current.anim); running.current = null; };

  async function go(back) {
    const { library: name } = read(), lib = LIBS[name];
    let mod;
    try { mod = await lib.load(); setStatus(''); } catch { setStatus('Couldn’t load the library. Check your connection and try again.'); return; }
    if (!form.current || read().library !== name) return; // left the page, or switched library, while it loaded
    const now = read(), el = stage.current.querySelector(`[data-lib=${name}]`), reach = stage.current.clientWidth / 2;
    const anim = running.current?.name === name ? running.current.anim : null;
    if (back && anim && lib.busy(anim)) lib.turn(anim); // turn around mid-flight
    else if (back && Math.abs(new DOMMatrix(getComputedStyle(el).transform).e) < 1) return; // already home: nothing to move or hear
    else {
      stop();
      running.current = { name, anim: back ? lib.run(mod, el, 0, null, now) : lib.run(mod, el, reach, 0, now) };
    }
    play(now.cue, { follow: running.current.anim, el, direction: back ? 'back' : 'forward' });
  }

  function change(e) {
    const now = read(), r = running.current;
    setV(now);
    if (e.target.name === 'speed' && r) LIBS[r.name].speed(r.anim, Number(now.speed)); // live, even mid-flight
  }

  // React's onChange fires all through a drag; the browser's own change event says when the slider is let go
  useEffect(() => {
    const el = form.current;
    const done = (e) => {
      const r = running.current;
      if (e.target.name !== 'speed' || !r || !LIBS[r.name].alive(r.anim)) go(false); // a new speed is already heard
    };
    el.addEventListener('change', done);
    LIBS.gsap.load().catch(() => {});
    LIBS.motion.load().catch(() => {});
    return () => { el.removeEventListener('change', done); stop(); };
  }, []);

  return (
    <>
      <form className="motion" ref={form} onChange={change} onSubmit={(e) => { e.preventDefault(); go(false); }}>
        <fieldset className="seg" aria-label="Library">
          {Object.entries(LIBS).map(([name, lib]) => <label key={name}><input type="radio" name="library" value={name} defaultChecked={name === START.library} />{lib.label}</label>)}
        </fieldset>
        <div className="stage" ref={stage}>
          <div className="goal" />
          {Object.keys(LIBS).map((name) => <div key={name} className="box" data-lib={name} hidden={name !== v.library} />)}
        </div>
        <div className="knobs">
          <Slider name="speed" label="Speed" unit="×" value={v.speed} min="0.25" max="3" step="0.25" />
          <Slider name="duration" label="Duration" unit=" s" value={v.duration} min="0.2" max="3" step="0.1" />
          <Slider name="delay" label="Delay" unit=" s" value={v.delay} min="0" max="1" step="0.1" />
          <div hidden={v.library !== 'browser'}><Pick name="easing" label="Ease" options={['linear', 'ease-in', 'ease-out', 'ease-in-out']} /></div>
          <div hidden={v.library !== 'gsap'}><Pick name="ease" label="Ease" options={['none', 'power3.out', 'power3.inOut', 'back.out', 'bounce.out', 'elastic.out']} /></div>
          <div hidden={v.library !== 'motion'}><Slider name="bounce" label="Bounce" value={v.bounce} min="0" max="0.6" step="0.1" /></div>
          <Pick name="cue" label="Cue" options={['navigate', 'open', 'close', 'spring', 'wipe', 'expand', 'send', 'drop']} />
        </div>
        <div className="bar">
          <button className="btn primary"><Play />Play</button>
          <button type="button" className="btn" onClick={() => go(true)}><Undo2 />Reverse</button>
          <span role="status">{status}</span>
          <SoundOn />
        </div>
      </form>
      <Code>{LIBS[v.library].code(v)}</Code>
    </>
  );
}
