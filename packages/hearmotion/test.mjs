// Run: node test.mjs
import assert from 'node:assert/strict';
import { pitchFor, CUES } from './hearmotion.js';

assert.equal(pitchFor(120, 120), 1);
assert.ok(pitchFor(400, 400) < 1, 'bigger is lower');
assert.ok(pitchFor(40, 40) > 1, 'smaller is higher');
assert.equal(pitchFor(5000, 5000), 0.5);
assert.equal(pitchFor(0, 0), 2);

const names = ['tap', 'type', 'enter', 'select', 'tick', 'on', 'off', 'toggle', 'open', 'close', 'expand', 'send', 'drop', 'wipe', 'spring', 'drag', 'reveal', 'navigate',
  'success', 'warning', 'error', 'notify', 'ready', 'attention', 'count', 'loading'];
for (const name of names) {
  const cue = CUES[name];
  assert.ok(cue?.layers?.length, `${name} has layers`);
  for (const L of cue.layers) {
    assert.ok((L.tone != null) !== (L.noise != null), `${name}: a layer is a tone or a noise`);
    assert.ok((L.peak ?? 0.1) <= 0.3, `${name}: peak stays gentle`);
    assert.ok(!L.from || ['normal', 'strong'].includes(L.from), `${name}: from`);
    assert.ok(!L.sustain || (L.sustain > 0 && L.sustain <= 1), `${name}: sustain`);
  }
  // subtle must still play something
  assert.ok(cue.layers.some((L) => !L.from), `${name} plays at subtle`);
}
for (const [name, cue] of Object.entries(CUES)) if (cue.moves) {
  assert.ok(cue.layers.some((L) => L.glide && !L.from), `${name}: a movement cue needs a gliding layer at subtle`);
}
assert.ok(CUES.loading.layers.every((L) => L.sustain), 'loading is held');
console.log('ok');
