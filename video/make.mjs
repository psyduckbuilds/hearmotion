// Makes the film: performs film.html live to record hearmotion's sound, then draws the same timeline frame by frame.
// FFMPEG=/path/to/ffmpeg node video/make.mjs [out.mp4]    STILLS=1,8.5 saves those seconds as PNGs instead
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const { chromium } = createRequire(here('../packages/hearmotion/package.json'))('playwright');
const out = process.argv[2] ?? here('hearmotion.mp4'), FPS = 60, URL_ = 'http://localhost:9/';
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

async function open(scale) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: scale });
  page.on('pageerror', (e) => { throw e; });
  await page.route('**/*', async (r) => r.fulfill(r.request().url().endsWith('.js')
    ? { contentType: 'text/javascript', body: await readFile(here('../packages/hearmotion/hearmotion.js')) }
    : { contentType: 'text/html', body: await readFile(here('film.html')) }));
  await page.addInitScript(() => { // keep a copy of everything sent to the speakers
    AudioContext.prototype.suspend = async () => {}; // hearmotion rests between sounds; the recording needs those gaps
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...a) { if (to instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) window.master = this; return connect.call(this, to, ...a); };
    window.record = async () => {
      const c = master.context, src = `registerProcessor('rec', class extends AudioWorkletProcessor { process([i]) { this.port.postMessage([currentFrame, i[0]?.slice(), i[1]?.slice()]); return true; } })`;
      await c.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      const n = new AudioWorkletNode(c, 'rec', { channelCount: 2, channelCountMode: 'explicit' }), got = [];
      n.port.onmessage = (e) => got.push(e.data); connect.call(master, n); connect.call(n, c.destination);
      await new Promise((r) => setTimeout(r, 1500)); // let the warm-up tap die away
      const from = Math.round(c.currentTime * c.sampleRate), fps = await perform(), len = Math.round(LENGTH * c.sampleRate), pcm = new Float32Array(len * 2);
      for (const [f, l, r] of got) if (l) for (let i = 0; i < l.length; i++) { const k = f - from + i; if (k >= 0 && k < len) { pcm[k * 2] = l[i]; pcm[k * 2 + 1] = (r ?? l)[i]; } }
      const bytes = new Uint8Array(pcm.buffer); let s = '';
      for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
      return { fps, rate: c.sampleRate, pcm: btoa(s) };
    };
  });
  await page.goto(URL_); await page.waitForFunction(() => window.ready);
  return page;
}

if (process.env.STILLS) {
  const page = await open(1);
  for (const t of process.env.STILLS.split(',')) { await page.evaluate((t) => render(t), Number(t)); await page.screenshot({ path: `${out}-${t}.png` }); }
} else {
  let page = await open(1);
  await page.mouse.click(5, 5); await page.evaluate(() => warm());
  const { fps, rate, pcm } = await page.evaluate(() => record());
  const raw = Buffer.from(pcm, 'base64'); await writeFile(`${out}.f32`, raw);
  let peak = 0; for (let i = 0; i < raw.length; i += 4) peak = Math.max(peak, Math.abs(raw.readFloatLE(i)));
  await page.close();
  console.log(`sound recorded: ${rate} Hz, animation ran at ${fps.toFixed(0)} fps`);
  if (!process.env.SOUND_ONLY) {
    page = await open(1.5);
    const ff = spawn(process.env.FFMPEG ?? 'ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-f', 'f32le', '-ar', rate, '-ac', 2, '-i', `${out}.f32`,
      '-af', `volume=${0.84 / peak}`, '-ar', 48000, '-c:v', 'libx264', '-crf', 16, '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = once(ff, 'close'), length = await page.evaluate(() => LENGTH);
    for (let i = 0; i < length * FPS; i++) {
      await page.evaluate((t) => render(t), i / FPS);
      if (!ff.stdin.write(await page.screenshot({ type: 'jpeg', quality: 97 }))) await once(ff.stdin, 'drain');
    }
    ff.stdin.end(); const [code] = await closed; if (code) throw new Error(`ffmpeg failed (${code})`);
    console.log('made', out);
  }
}
await browser.close();
