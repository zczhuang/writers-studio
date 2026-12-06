import { useEffect, useState } from 'react';
import { DRAFT_PREFIX } from '../state/initialState';

/**
 * Unfinished writing is never thrown away: a draft stays on this device until
 * the piece is submitted (or the parent resets the app). It used to expire
 * after a week, which silently deleted work the writer meant to come back to.
 */
export function readDraft(key: string | null): string | null {
  if (!key) return null;
  try {
    const raw = localStorage.getItem(DRAFT_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { text?: unknown };
    return typeof parsed.text === 'string' ? parsed.text : null;
  } catch {
    return null;
  }
}

export function writeDraft(key: string, text: string): void {
  // Written on every change: a debounce could lose the last words if the tab closed first.
  try {
    localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify({ text, savedAt: Date.now() }));
  } catch { /* storage full or unavailable — the text is still on screen */ }
}

export function removeDraft(key: string): void {
  try { localStorage.removeItem(DRAFT_PREFIX + key); } catch { /* ignore */ }
}

/**
 * Auto-saved text for one writing surface. `fallback` seeds the editor when
 * nothing has been saved under `key` yet (a revision starts from the last draft).
 */
export function useDraft(key: string | null, fallback = ''): [string, (v: string) => void, () => void] {
  const [value, setValue] = useState(fallback);

  useEffect(() => {
    let active = true;
    const nextValue = readDraft(key) ?? fallback;
    queueMicrotask(() => {
      if (active) setValue(nextValue);
    });
    return () => {
      active = false;
    };
    // `fallback` only seeds a key with no saved draft; re-reading on every change would fight typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = (v: string) => {
    setValue(v);
    if (key) writeDraft(key, v);
  };

  const clear = () => {
    if (key) removeDraft(key);
    setValue('');
  };

  return [value, update, clear];
}
