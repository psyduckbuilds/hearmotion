// Listens to hearmotion in a real browser: plays cues, and measures what reaches the speakers.
// Run: pnpm test (first time: pnpm --filter hearmotion exec playwright install chromium)
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const near = (path) => fileURLToPath(new URL(path, import.meta.url));
const FILES = { '/hearmotion.js': near('hearmotion.js'), '/gsap.js': near('node_modules/gsap/dist/gsap.min.js'), '/motion.js': near('node_modules/motion/dist/motion.js') };
let browser;
before(async () => { browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); });
after(() => browser.close());

// In the page: record loudness at the speakers over time, and give tests a few helpers
function listen() {
  const heard = [], connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) {
      const ear = this.context.createAnalyser(), data = new Float32Array(ear.fftSize = 512);
      connect.call(this, ear);
      window.ac = this.context;
      setInterval(() => { ear.getFloatTimeDomainData(data); heard.push([performance.now(), Math.sqrt(data.reduce((s, x) => s + x * x, 0) / data.length)]); }, 5);
    }
    return connect.call(this, to, ...rest);
  };
  window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // The loudest moment between two times in ms, 0 when silent
  window.peak = (from, to = Infinity) => { const m = Math.max(0, ...heard.filter(([t]) => t >= from && t <= to).map(([, x]) => x)); return m < 1e-4 ? 0 : m; };
  window.box = (css = '') => { const e = document.createElement('div'); e.style.cssText = `position:fixed;top:90px;left:90px;width:80px;height:80px;background:red;${css}`; document.body.append(e); return e; };
  window.slide = (e, o) => e.animate([{ transform: 'none' }, { transform: 'translateX(500px)' }], { duration: 600, ...o });
}

// Run a function in a fresh page with hearmotion on, and fail on any page error
async function page(run, { setup, html = '' } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } }), p = await context.newPage(), errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', async (r) => {
    const file = FILES[new URL(r.request().url()).pathname];
    await r.fulfill(file ? { contentType: 'text/javascript', body: await readFile(file) } : { contentType: 'text/html', body: `<!doctype html><body>${html}` });
  });
  await p.addInitScript(listen);
  if (setup) await p.addInitScript(setup);
  await p.goto('http://hearmotion.test/');
  try {
    if (typeof run === 'function' && run.length) return await run(p);
    await p.evaluate(async () => { window.f = await import('/hearmotion.js'); f.enable(); f.play('tap'); await wait(900); });
    return await p.evaluate(run);
  } finally {
    await context.close();
    assert.deepEqual(errors, [], 'no page errors');
  }
}

test('waits out a delay, sounds while moving, stops with the motion', async () => {
  const r = await page(async () => {
    const t = performance.now();
    f.play('open', { follow: slide(box(), { delay: 300 }) });
    await wait(1400);
    return { before: peak(t, t + 250), during: peak(t + 400, t + 850), after: peak(t + 1100) };
  });
  assert.equal(r.before, 0);
  assert.ok(r.during > 0);
  assert.equal(r.after, 0);
});

test('faster is louder', async () => {
  const r = await page(async () => {
    const t = performance.now();
    f.play('open', { follow: box().animate([{ translate: '0' }, { translate: '60px', offset: 0.5 }, { translate: '660px' }], 1200) });
    await wait(1300);
    return { slow: peak(t + 200, t + 550), fast: peak(t + 800, t + 1150) };
  });
  assert.ok(r.fast > r.slow * 1.5, `${r.fast} vs ${r.slow}`);
});

test('goes quiet while paused, and resumes', async () => {
  const r = await page(async () => {
    const t = performance.now(), a = slide(box(), { duration: 800 });
    f.play('open', { follow: a });
    await wait(300); a.pause();
    await wait(600); a.play();
    await wait(300);
    return { paused: peak(t + 600, t + 850), resumed: peak(t + 1000) };
  });
  assert.equal(r.paused, 0);
  assert.ok(r.resumed > 0);
});

test('silent when nothing changes, heard when only a colour does', async () => {
  const r = await page(async () => {
    let t = performance.now();
    f.play('open', { follow: box().animate([{ transform: 'translateX(0)' }, { transform: 'translateX(0)' }], 600) });
    await wait(900);
    const still = peak(t);
    t = performance.now();
    f.play('open', { follow: box().animate([{ background: 'red' }, { background: 'blue' }], 600) });
    await wait(900);
    return { still, colour: peak(t) };
  });
  assert.equal(r.still, 0);
  assert.ok(r.colour > 0);
});

test('follows with a fixed pan, and follows endless motion until released', async () => {
  const r = await page(async () => {
    let t = performance.now();
    f.play('open', { follow: slide(box()), pan: 0 });
    await wait(700);
    const pan = peak(t);
    t = performance.now();
    const h = f.play('spring', { follow: slide(box(), { iterations: Infinity, direction: 'alternate' }) });
    await wait(1000);
    const endless = peak(t + 700);
    h.release();
    await wait(500);
    return { pan, endless, released: peak(t + 1300) };
  });
  assert.ok(r.pan > 0);
  assert.ok(r.endless > 0);
  assert.equal(r.released, 0);
});

test('follows GSAP and Motion', () => page(async (p) => {
  await p.addScriptTag({ url: '/gsap.js' });
  await p.addScriptTag({ url: '/motion.js' });
  const r = await p.evaluate(async () => {
    const f = await import('/hearmotion.js'), out = {};
    f.enable(); f.play('tap'); await wait(900);
    for (const [name, go] of [['gsap', (e) => gsap.to(e, { x: 500, duration: 0.6 })], ['motion', (e) => Motion.animate(e, { x: 500 }, { duration: 0.6 })]]) {
      const e = box(), t = performance.now();
      f.play('open', { follow: go(e), el: e });
      await wait(1200);
      out[name] = [peak(t, t + 600), peak(t + 900)];
    }
    return out;
  });
  for (const [name, [during, after]] of Object.entries(r)) {
    assert.ok(during > 0, `${name} is heard`);
    assert.equal(after, 0, `${name} stops`);
  }
}));

test('reveal plays a note per item, inside a timeline too', () => page(async (p) => {
  await p.addScriptTag({ url: '/gsap.js' });
  const notes = await p.evaluate(async () => {
    const f = await import('/hearmotion.js'), count = [];
    f.enable(); f.play('tap'); await wait(900);
    const real = AudioBufferSourceNode.prototype.start; // each note has one click of noise
    let n = 0;
    AudioBufferSourceNode.prototype.start = function (...a) { n++; return real.apply(this, a); };
    const items = () => Array.from({ length: 6 }, () => box());
    for (const m of [gsap.from(items(), { y: 9, stagger: 0.1 }), gsap.timeline().from(items(), { y: 9, stagger: 0.1 }).call(() => {})]) {
      n = 0;
      f.play('reveal', { follow: m }).release();
      count.push(n);
    }
    return count;
  });
  assert.deepEqual(notes, [6, 6]);
}));

test('turning sound off hushes what is playing', async () => {
  const r = await page(async () => {
    const t = performance.now(), h = f.start('loading');
    await wait(700);
    f.enable(false);
    await wait(600);
    h.release();
    return { on: peak(t + 300, t + 700), off: peak(t + 950) };
  });
  assert.ok(r.on > 0);
  assert.equal(r.off, 0);
});

test('markup: bare React attributes play, read-only and muted fields do not', async () => {
  const r = await page(async () => {
    document.body.innerHTML = '<button data-hear="true">a</button><input type="text" data-hear readonly><div data-hear-mute><button data-hear>b</button></div>';
    f.bind();
    const [react, muted] = document.querySelectorAll('button'), out = [];
    for (const act of [() => react.click(), () => document.querySelector('input').dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true })), () => muted.click()]) {
      const t = performance.now();
      act();
      await wait(400);
      out.push(peak(t) > 0);
    }
    return out;
  });
  assert.deepEqual(r, [true, false, false]);
});

test('an invalid volume is ignored', async () => {
  assert.equal(await page(() => { f.setVolume(0.5); f.setVolume(NaN); return f.volume(); }), 0.5);
});

test('can be turned on where storage is blocked', async () => {
  const on = await page(() => f.enabled(), { setup: () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }) });
  assert.equal(on, true);
});

test('a hidden element keeps its pitch', async () => {
  const [shown, hidden] = await page(async () => {
    const real = AudioParam.prototype.setValueAtTime, out = [], e = box('width:120px;height:120px');
    let first;
    AudioParam.prototype.setValueAtTime = function (v, t) { if (v > 100) first ??= Math.round(v); return real.call(this, v, t); };
    for (const display of ['block', 'none']) {
      e.style.display = display;
      first = undefined;
      f.play('success', { el: e });
      out.push(first);
      await wait(100);
    }
    return out;
  });
  assert.equal(shown, hidden);
});

// Acts like a browser that holds audio back until the first click
test('sounds asked for before the first click are dropped, not saved up', () => page(async (p) => {
  await p.waitForTimeout(500);
  const clicked = await p.evaluate(() => performance.now()).catch(() => 0);
  await p.mouse.click(5, 5);
  await p.waitForTimeout(700);
  const stale = await p.evaluate((t) => peak(t), clicked);
  const t = await p.evaluate(() => performance.now());
  await p.click('button');
  await p.waitForTimeout(400);
  assert.equal(stale, 0);
  assert.ok(await p.evaluate((t) => peak(t), t) > 0, 'sounds after the click play');
}, {
  html: '<button data-hear style="margin:300px">x</button><script type="module">import { bind, enable, play } from "/hearmotion.js"; enable(); bind(); play("notify"); play("success");</script>',
  setup: () => {
    const Real = AudioContext, { suspend, resume } = Real.prototype;
    let allowed = false;
    addEventListener('pointerdown', () => { allowed = true; }, true);
    Real.prototype.resume = function () { return allowed ? resume.call(this) : Promise.resolve(); };
    window.AudioContext = class extends Real { constructor(...a) { super(...a); suspend.call(this); } };
  },
}));

// Up to the browser's own rounding, far below hearing
test('the same cue is identical every time', async () => {
  assert.equal(await page(async () => {
    const [a, b] = await Promise.all([f.renderToBuffer('success'), f.renderToBuffer('success')]), x = a.getChannelData(0), y = b.getChannelData(0);
    return x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) < 1e-6);
  }), true);
});

test('a short sound is heard on time after a quiet spell, and activity wakes the audio before it is needed', async () => {
  const r = await page(async () => {
    await wait(4000);
    const t = performance.now();
    f.play('open', { follow: slide(box(), { duration: 200 }) });
    await wait(600);
    const soon = peak(t, t + 220);
    await ac.suspend();
    dispatchEvent(new PointerEvent('pointermove'));
    await wait(800);
    return { soon, state: ac.state };
  });
  assert.ok(r.soon > 0, 'heard while it moves');
  assert.equal(r.state, 'running');
});
