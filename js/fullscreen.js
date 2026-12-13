// Fullscreen button (F).
import { dom } from './dom.js';

const { fsBtn } = dom;
const root = document.documentElement;
const supported = !!(root.requestFullscreen || root.webkitRequestFullscreen);
const current = () => document.fullscreenElement || document.webkitFullscreenElement;

export function toggleFullscreen() {
  if (!supported) return;
  if (current()) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  } else {
    const r = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    if (r && r.catch) r.catch(() => {});
  }
}

function updateButton() {
  const on = !!current();
  fsBtn.textContent = on ? 'Exit fullscreen' : 'Fullscreen';
  fsBtn.setAttribute('aria-pressed', String(on));
}

if (!supported) fsBtn.hidden = true;
fsBtn.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', updateButton);
document.addEventListener('webkitfullscreenchange', updateButton);
