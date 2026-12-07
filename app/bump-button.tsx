'use client';

import { useEffect, useState, useTransition } from 'react';
import { bump } from './actions';

export function BumpButton() {
  const [pending, start] = useTransition();
  const [log, setLog] = useState<string[]>([]);

  // Records every change of document.title, so the gap is visible on the page.
  useEffect(() => {
    let last = document.title;
    const t0 = performance.now();
    const observer = new MutationObserver(() => {
      if (document.title === last) return;
      last = document.title;
      setLog((l) => [...l, `${Math.round(performance.now() - t0)} ms: document.title = ${JSON.stringify(last)}`]);
    });
    observer.observe(document, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <button disabled={pending} onClick={() => start(() => bump())}>
        Run the action
      </button>
      <ol id="log">
        {log.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
    </>
  );
}
