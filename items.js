// Operations on the image stack. Every change ends in an event (see state.js).
import { state, emit } from './state.js';

const reference = () =>
  state.items.reduce((best, it) => (!best || it.w * it.h > best.w * best.h ? it : best), null);

// Call after images were added or removed.
export function changed() {
  state.ref = reference();
  if (!state.items.length) state.overviewOn = false;
  emit('rebuild');
}

export function toggleItem(i) {
  const it = state.items[i];
  if (!it) return;
  it.active = !it.active;
  emit('display');
}

export const toggleTop = () => toggleItem(0);

export function removeItem(i) {
  const it = state.items[i];
  if (!it) return;
  URL.revokeObjectURL(it.url);
  state.items.splice(i, 1);
  changed();
}

export function clearAll() {
  state.items.forEach((it) => URL.revokeObjectURL(it.url));
  state.items = [];
  changed();
}

// Moves the item at index `from` so that it ends up at index `to`.
export function moveItem(from, to) {
  if (from === to) return;
  const [it] = state.items.splice(from, 1);
  state.items.splice(to, 0, it);
  emit('order');
}
