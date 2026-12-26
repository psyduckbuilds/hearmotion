'use client';
import { Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CUES, renderToBuffer, toWav } from 'hearmotion';
import { drawWave } from '../lib/wave';

// Pick a cue, see its waveform, length and peak, and download it
export function Renderer() {
  const [cue, setCue] = useState('success'), [emphasis, setEmphasis] = useState('normal'), [tail, setTail] = useState(true);
  const [stats, setStats] = useState(''), [url, setUrl] = useState(), wave = useRef(null);
  useEffect(() => {
    let old = false, made;
    (async () => {
      const opts = { emphasis, tail };
      await drawWave(wave.current, cue, opts);
      const full = await renderToBuffer(cue, opts);
      if (old) return;
      let peak = 0;
      for (const x of full.getChannelData(0)) peak = Math.max(peak, Math.abs(x));
      setStats(`${Math.round(full.duration * 1000)} ms · peak ${(20 * Math.log10(peak)).toFixed(1)} dB`);
      setUrl(made = URL.createObjectURL(toWav(full)));
    })().catch((e) => { if (!old) setStats(e.message); });
    return () => { old = true; if (made) URL.revokeObjectURL(made); };
  }, [cue, emphasis, tail]);
  return (
    <div className="editor">
      <div className="bar">
        <label>Cue <select value={cue} onChange={(e) => setCue(e.target.value)}>{Object.keys(CUES).filter((n) => n !== 'toggle').map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>Emphasis <select value={emphasis} onChange={(e) => setEmphasis(e.target.value)}>{['subtle', 'normal', 'strong'].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label><input type="checkbox" checked={tail} onChange={(e) => setTail(e.target.checked)} /> Room tail</label>
        <a className="btn primary" href={url} download={`${cue}-${emphasis}.wav`}><Download />Download WAV</a>
        <span className="status" role="status">{stats}</span>
      </div>
      <canvas className="wave" ref={wave} width="1280" height="120" aria-hidden="true" style={{ height: 60 }} />
    </div>
  );
}
