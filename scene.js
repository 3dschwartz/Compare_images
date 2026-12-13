// The picture layer: one <img> per image, stacked in the reference size.
import { dom } from './dom.js';
import { state, on } from './state.js';

function build() {
  const { layer } = dom;
  const { ref, items } = state;
  layer.replaceChildren();
  if (!ref) return;
  layer.style.width = ref.w + 'px';
  layer.style.height = ref.h + 'px';
  items.forEach((it) => {
    const img = document.createElement('img');
    img.src = it.url; img.alt = it.name; img.draggable = false;
    layer.appendChild(img);
    it.el = img;
  });
}

// Stack order (first = top), visibility and per-image transparency.
function refresh() {
  const { items } = state;
  items.forEach((it, i) => {
    if (!it.el) return;
    it.el.style.zIndex = String(items.length - i);
    it.el.style.opacity = String(1 - it.alpha / 100);
    it.el.classList.toggle('on', it.active);
  });
}

on('rebuild', () => { build(); refresh(); });
on('order', refresh);
on('display', refresh);
