// Keyboard shortcuts.
import { state } from './state.js';
import { toggleItem, toggleTop } from './items.js';
import { zoomCenter, fitView } from './view.js';
import { toggleFullscreen } from './fullscreen.js';
import { setOverview } from './overview.js';
import { toggleNames } from './list.js';

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return;
  const k = e.key;
  if (k.toLowerCase() === 'f') { toggleFullscreen(); return; }
  if (k.toLowerCase() === 'n') { toggleNames(); return; }
  if (!state.items.length) return;
  if (k.toLowerCase() === 'a') { setOverview(!state.overviewOn); return; }
  if (state.overviewOn) return;
  if (k === ' ') { e.preventDefault(); toggleTop(); }
  else if (/^[1-9]$/.test(k)) { if (+k <= state.items.length) toggleItem(+k - 1); }
  else if (k === '+' || k === '=') zoomCenter(1.5);
  else if (k === '-') zoomCenter(1 / 1.5);
  else if (k === '0') fitView();
});
