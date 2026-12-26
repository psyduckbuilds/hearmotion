'use client';
import { useSyncExternalStore } from 'react';
import { enable, enabled } from 'hearmotion';

// What several components share: whether sound is on, and the emphasis the play buttons use
let emphasis = 'normal';
const heard = new Set();
const subscribe = (f) => { heard.add(f); return () => heard.delete(f); };
const tell = () => heard.forEach((f) => f());

export const useSound = () => useSyncExternalStore(subscribe, enabled, () => false);
export const setSound = (on) => { enable(on); tell(); };
export const useEmphasis = () => useSyncExternalStore(subscribe, () => emphasis, () => 'normal');
export const setEmphasis = (e) => { emphasis = e; tell(); };
