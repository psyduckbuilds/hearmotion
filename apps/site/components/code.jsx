'use client';
import { CopyButton } from './copy-button';

export function Code({ children }) {
  return <pre><code>{children}</code><CopyButton text={children} className="copy" /></pre>;
}
