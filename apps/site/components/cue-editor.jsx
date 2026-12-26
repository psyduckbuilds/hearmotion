'use client';
import { Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CUES, play } from 'hearmotion';
import { drawWave } from '../lib/wave';
import { CopyButton } from './copy-button';

const json = (name) => JSON.stringify(CUES[name], null, 2);
function parse(src) {
  try {
    const cue = JSON.parse(src);
    if (!Array.isArray(cue.layers) || !cue.layers.length) throw new Error('A cue needs a non-empty layers array.');
    return { cue };
  } catch (e) { return { error: e.message }; }
}

export function CueEditor() {
  const [src, setSrc] = useState(() => json('success')), [length, setLength] = useState(''), [bad, setBad] = useState(''), wave = useRef(null);
  const { cue, error } = parse(src);
  useEffect(() => {
    const { cue } = parse(src);
    setLength('');
    setBad('');
    if (!cue) return;
    let old = false;
    const timer = setTimeout(() => drawWave(wave.current, cue).then(
      (b) => { if (!old) setLength(` · ${Math.round(b.duration * 1000)} ms`); },
      (e) => { if (!old) setBad(e.message); }), 150);
    return () => { old = true; clearTimeout(timer); };
  }, [src]);
  const asCode = () => `CUES.mine = ${JSON.stringify(cue, null, 2).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'")};`;
  return (
    <div className="editor">
      <div className="bar">
        <label>Start from <select defaultValue="success" onChange={(e) => setSrc(json(e.target.value))}>
          {Object.keys(CUES).filter((n) => n !== 'toggle').map((n) => <option key={n}>{n}</option>)}
        </select></label>
        <button className="btn primary" disabled={!cue} onClick={(e) => play(cue, { el: e.currentTarget })}><Play />Play</button>
        <CopyButton className="btn" label="Copy as code" text={asCode} disabled={!cue} />
        <span className={error || bad ? 'status bad' : 'status'} role="status">{error || bad || `${cue.layers.length} layer${cue.layers.length > 1 ? 's' : ''}${length}`}</span>
      </div>
      <textarea spellCheck={false} aria-label="Cue as JSON" value={src} onChange={(e) => setSrc(e.target.value)} />
      <canvas className="wave" ref={wave} width="1280" height="96" aria-hidden="true" style={{ height: 48 }} />
    </div>
  );
}
