'use client';
import { useState } from 'react';

// text is a string, or a function that returns one
export function CopyButton({ text, label = 'Copy', ...props }) {
  const [now, setNow] = useState(label);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === 'function' ? text() : text);
      setNow('Copied');
    } catch { setNow('Copy blocked'); }
    setTimeout(() => setNow(label), 1500);
  };
  return <button type="button" onClick={copy} {...props}>{now}</button>;
}
