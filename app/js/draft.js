// The unsent letter, kept in this browser so a refresh doesn't lose it.
import { normalizeGift } from './codec.js';

const KEY = 'paperthread.draft.v1';
export const blankDraft = () => ({ gift: normalizeGift({}), step: 'card', picked: false });
// Names alone are quick to retype, so they don't count as a letter worth protecting.
export const hasDraft = (d) => Boolean(d.picked || d.gift.text || d.gift.items.length);

export function loadDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.gift) return { gift: normalizeGift(saved.gift), step: saved.step || 'card', picked: Boolean(saved.picked) };
  } catch { /* nothing usable saved */ }
  return blankDraft();
}

export function saveDraft(draft) {
  try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* storage full or blocked */ }
}
