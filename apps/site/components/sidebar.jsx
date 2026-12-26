'use client';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { play, setVolume, volume } from 'hearmotion';
import { NAV } from '../lib/site';
import { setEmphasis, useEmphasis } from '../lib/sound';

const pages = NAV.flatMap(([, items]) => items);
const useHere = () => { const path = usePathname().replace(/\/?$/, '/'); return pages.findIndex((p) => p.href === path); };

export function Sidebar() {
  const here = useHere(), emphasis = useEmphasis(), vol = useRef(null);
  useEffect(() => { vol.current.value = volume(); }, []); // remembered in the browser, so not known on the server
  const pick = (e) => (ev) => { setEmphasis(e); play('select', { el: ev.currentTarget, emphasis: e }); };
  return (
    <nav className="side" aria-label="Docs">
      <div className="emphasis" hidden={!pages[here]?.demos} role="group" aria-label="Emphasis for the demos on this page">
        {['subtle', 'normal', 'strong'].map((e) => <button key={e} aria-pressed={e === emphasis} onClick={pick(e)}>{e}</button>)}
      </div>
      <label className="vol">Volume <input ref={vol} type="range" min="0" max="1" step="0.05" defaultValue="0.7" aria-label="Volume" onChange={(e) => setVolume(Number(e.target.value))} /></label>
      {NAV.map(([group, items]) => (
        <div key={group}>
          <h2>{group}</h2>
          <ul>{items.map((p) => <li key={p.href}><Link href={p.href} aria-current={p === pages[here] ? 'page' : undefined}>{p.label}</Link></li>)}</ul>
        </div>
      ))}
    </nav>
  );
}

export function Pager() {
  const here = useHere(), prev = pages[here - 1], next = pages[here + 1];
  return (
    <nav className="pager" aria-label="Pages">
      {prev ? <Link href={prev.href}><small>Previous</small><span><ArrowLeft />{prev.label}</span></Link> : <span />}
      {next && <Link className="next" href={next.href}><small>Next</small><span>{next.label}<ArrowRight /></span></Link>}
    </nav>
  );
}
