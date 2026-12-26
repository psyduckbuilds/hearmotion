'use client';
import Link from 'next/link';
import { play } from 'hearmotion';
import { REPO_URL } from '../lib/site';
import { setSound, useSound } from '../lib/sound';

const SPEAKER = 'M3 9v6h4l5 4V5L7 9H3Z';
const WAVES = 'M16.5 12a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4ZM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6Z';
const CROSS = 'm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4L16.6 12Z';
const GITHUB = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.88.87 2.34.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z';

export function Header() {
  const on = useSound();
  const toggle = (e) => { setSound(!on); if (!on) play('on', { el: e.currentTarget }); };
  return (
    <header className="site">
      <a className="skip" href="#main">Skip to content</a>
      <div className="brand">
        <Link href="/" className="name">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            <rect x="1" y="9" width="2.5" height="6" rx="1.25"/>
            <rect x="5.5" y="6.5" width="2.5" height="11" rx="1.25"/>
            <rect x="10" y="5.5" width="13" height="13" rx="3.5"/>
          </svg>
          hearmotion
        </Link>
        <button className="sound" aria-pressed={on} aria-label="Sound" onClick={toggle}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d={SPEAKER + (on ? WAVES : CROSS)} /></svg>
          <span>{on ? 'On' : 'Off'}</span>
        </button>
      </div>
      <p className="tagline">Sound that follows your animation, frame by frame.</p>
      <nav className="top" aria-label="Site">
        <Link href="/docs/examples/">Examples</Link>
        <Link href="/docs/">Docs</Link>
        <a href={REPO_URL} aria-label="GitHub"><svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="currentColor" d={GITHUB} /></svg></a>
      </nav>
    </header>
  );
}
