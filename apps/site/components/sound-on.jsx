'use client';
import { Volume2 } from 'lucide-react';
import { play } from 'hearmotion';
import { setSound, useSound } from '../lib/sound';

export function SoundOn() {
  const on = useSound();
  return <button type="button" className="link" hidden={on} onClick={() => { setSound(true); play('on'); }}><Volume2 />Turn sound on</button>;
}

export const SoundState = () => (useSound() ? 'on' : 'off');
