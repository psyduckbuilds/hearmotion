import { renderToBuffer } from 'hearmotion';

// Draw a cue's waveform, rendered offline, and return its buffer
export async function drawWave(canvas, cue, opts = {}) {
  const buf = await renderToBuffer(cue, { tail: false, ...opts });
  const g = canvas.getContext('2d'), d = buf.getChannelData(0), w = canvas.width, h = canvas.height, step = Math.ceil(d.length / w);
  let max = 0;
  for (const x of d) max = Math.max(max, Math.abs(x));
  g.clearRect(0, 0, w, h);
  g.fillStyle = getComputedStyle(canvas).color;
  for (let x = 0; x < w; x++) {
    let peak = 0;
    for (let i = x * step; i < (x + 1) * step && i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    const bar = Math.max(1, (peak / (max || 1)) * h);
    g.fillRect(x, (h - bar) / 2, 1, bar);
  }
  return buf;
}
