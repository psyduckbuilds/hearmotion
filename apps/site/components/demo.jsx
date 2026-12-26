'use client';
import { useEffect, useRef, useState } from 'react';
import { Play as PlayIcon, Pointer } from 'lucide-react';
import { play, start } from 'hearmotion';
import { useEmphasis } from '../lib/sound';

// Play a cue (a name or a cue object) at the sidebar's emphasis
export function Play({ cue, opts, children }) {
  const emphasis = useEmphasis();
  return <button className="btn" onClick={(e) => play(cue, { el: e.currentTarget, emphasis, ...opts })}><PlayIcon />{children}</button>;
}

// Sound for as long as it's pressed
export function Hold({ cue, children }) {
  const emphasis = useEmphasis(), held = useRef(null), [on, setOn] = useState(false);
  const down = (e) => {
    if (held.current || (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter')) return;
    e.preventDefault();
    held.current = start(cue, { el: e.currentTarget, emphasis });
    setOn(true);
  };
  useEffect(() => {
    const up = () => { held.current?.release(); held.current = null; setOn(false); };
    const ends = ['pointerup', 'pointercancel', 'keyup', 'blur'];
    ends.forEach((t) => addEventListener(t, up));
    return () => { ends.forEach((t) => removeEventListener(t, up)); held.current?.release(); };
  }, []);
  return <button className={on ? 'btn primary' : 'btn'} onPointerDown={down} onKeyDown={down}><Pointer />{children}</button>;
}
