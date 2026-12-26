'use client';
import { play } from 'hearmotion';
import { setSound, useSound } from '../lib/sound';

export function SoundOn() {
  const on = useSound();
  return <button type="button" className="link" hidden={on} onClick={() => { setSound(true); play('on'); }}>Turn sound on</button>;
}

export const SoundState = () => (useSound() ? 'on' : 'off');
