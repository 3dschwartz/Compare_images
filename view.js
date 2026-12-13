// Zoom and pan of the stage (mouse wheel, drag, pinch, buttons).
import { $, dom } from './dom.js';
import { state, on } from './state.js';
import { toggleTop } from './items.js';

const MAX_ZOOM = 32;    // screen pixels per image pixel
const PIXEL_ZOOM = 3;   // from here on, draw without smoothing
const { stage, layer, zoomVal } = dom;

let s = 1, tx = 0, ty = 0;
let fitted = true;      // true = view follows the window size

const viewport = () => ({ w: stage.clientWidth, h: stage.clientHeight });

function fitScale() {
  const { ref } = state;
  if (!ref) return 1;
  const v = viewport();
  return Math.min((v.w - 24) / ref.w, (v.h - 24) / ref.h);
}

function clampView() {
  const { ref } = state;
  if (!ref) return;
  const v = viewport();
  const margin = 60;    // at least this much of the image stays visible
  tx = Math.min(v.w - margin, Math.max(margin - ref.w * s, tx));
  ty = Math.min(v.h - margin, Math.max(margin - ref.h * s, ty));
}

function applyView() {
  if (!stage.clientWidth) return;     // stage hidden
  clampView();
  layer.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  layer.classList.toggle('pixel', s >= PIXEL_ZOOM);
  zoomVal.textContent = Math.round(s * 100) + ' %';
}

export function fitView() {
  const { ref } = state;
  if (!ref || !stage.clientWidth) return;
  const v = viewport();
  s = fitScale();
  tx = (v.w - ref.w * s) / 2;
  ty = (v.h - ref.h * s) / 2;
  fitted = true;
  applyView();
}

function zoomAt(cx, cy, newS) {
  newS = Math.min(MAX_ZOOM, Math.max(fitScale() * 0.5, newS));
  tx = cx - (cx - tx) * newS / s;
  ty = cy - (cy - ty) * newS / s;
  s = newS;
  fitted = false;
  applyView();
}

export function zoomCenter(factor) {
  const v = viewport();
  zoomAt(v.w / 2, v.h / 2, s * factor);
}

function actualSize() {
  const v = viewport();
  zoomAt(v.w / 2, v.h / 2, 1);
}

const stagePoint = (e) => {
  const r = stage.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
};

stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  const p = stagePoint(e);
  const unit = e.deltaMode === 1 ? 16 : 1;
  zoomAt(p.x, p.y, s * Math.exp(-e.deltaY * unit * 0.0015));
}, { passive: false });

// One pointer = pan, two pointers = pinch zoom, click without moving = toggle top image
const pointers = new Map();
let moved = 0, pinchDist = 0, wasMulti = false;

stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, stagePoint(e));
  if (pointers.size === 1) { moved = 0; wasMulti = false; }
  if (pointers.size === 2) {
    wasMulti = true;
    const [a, b] = [...pointers.values()];
    pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
  }
  stage.classList.add('drag');
});

stage.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return;
  const prev = pointers.get(e.pointerId);
  const cur = stagePoint(e);
  pointers.set(e.pointerId, cur);

  if (pointers.size === 1) {
    const dx = cur.x - prev.x, dy = cur.y - prev.y;
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 4) { tx += dx; ty += dy; fitted = false; applyView(); }
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchDist > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, s * dist / pinchDist);
    pinchDist = dist;
  }
});

function endPointer(e) {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId);
  if (pointers.size === 0) {
    stage.classList.remove('drag');
    if (e.type === 'pointerup' && moved <= 4 && !wasMulti) toggleTop();
  }
  pinchDist = 0;
}
stage.addEventListener('pointerup', endPointer);
stage.addEventListener('pointercancel', endPointer);
stage.addEventListener('dblclick', fitView);

$('zoomIn').addEventListener('click', () => zoomCenter(1.5));
$('zoomOut').addEventListener('click', () => zoomCenter(1 / 1.5));
$('fit').addEventListener('click', fitView);
$('actual').addEventListener('click', actualSize);

new ResizeObserver(() => { if (fitted) fitView(); else applyView(); }).observe(stage);
on('rebuild', () => { if (state.ref) { if (fitted) fitView(); else applyView(); } });
