'use client';
import { useEffect } from 'react';
import { bind } from 'hearmotion';

// Listens for every data-hear element on the site
export function Sounds() {
  useEffect(() => bind(), []);
  return null;
}
