'use client';
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';
import { play } from 'hearmotion';

const system = () => matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (document.documentElement.dataset.theme || (system().matches ? 'dark' : 'light')) === 'dark';
const told = new Set();
const subscribe = (f) => {
  const s = system();
  told.add(f); s.addEventListener('change', f);
  return () => { told.delete(f); s.removeEventListener('change', f); };
};

function change() {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { /* blocked: lasts until the page closes */ }
  flushSync(() => told.forEach((f) => f()));
}

// The new theme opens as a circle from where you clicked, until it covers the page
function toggle(e) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
  const el = e.currentTarget, b = el.getBoundingClientRect();
  const [x, y] = e.detail ? [e.clientX, e.clientY] : [b.left + b.width / 2, b.top + b.height / 2]; // no pointer: from the button
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), at = `at ${x}px ${y}px`, duration = 700;
  document.startViewTransition(change).ready.then(() => {
    document.documentElement.animate({ clipPath: [`circle(0 ${at})`, `circle(${far}px ${at})`] }, { duration, easing: 'cubic-bezier(.6, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' });
    play('wipe', { el, duration });
  }, () => {}); // skipped by a quick second click
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false), Icon = dark ? Sun : Moon;
  return <button className="icon" aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={toggle}><Icon /></button>;
}
