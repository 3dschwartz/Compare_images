// The file list (top left): number, eye, transparency slider, trash, name.
import { dom } from './dom.js';
import { state, on, emit } from './state.js';
import { toggleItem, removeItem } from './items.js';
import { EYE_SVG, TRASH_SVG } from './icons.js';

function iconButton(cls, html, title, fn) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = cls; b.innerHTML = html;
  b.title = title; b.setAttribute('aria-label', title);
  b.addEventListener('pointerdown', (e) => e.stopPropagation());   // don't pan the stage
  b.addEventListener('dblclick', (e) => e.stopPropagation());
  b.addEventListener('click', (e) => { fn(); if (e.detail > 0) b.blur(); });
  return b;
}

function makeRow(it, i) {
  const row = document.createElement('div');
  row.className = 'row';

  const num = document.createElement('span');
  num.className = 'num';
  num.textContent = String(i + 1);

  const slider = document.createElement('input');
  slider.type = 'range'; slider.className = 'alpha';
  slider.min = '0'; slider.max = '100'; slider.step = '1';
  slider.value = String(it.alpha);
  slider.title = `Transparency: ${it.alpha} %`;
  slider.setAttribute('aria-label', `Transparency of ${it.name}`);
  slider.addEventListener('pointerdown', (e) => e.stopPropagation());
  slider.addEventListener('dblclick', (e) => e.stopPropagation());
  slider.addEventListener('input', () => {
    it.alpha = +slider.value;
    slider.title = `Transparency: ${it.alpha} %`;
    emit('display');
  });

  const label = document.createElement('span');
  label.className = 'lbl';
  label.textContent = `${it.name}  (${it.w} × ${it.h} px)`;

  row.append(
    num,
    iconButton('eye', EYE_SVG, 'Hide image', () => toggleItem(i)),
    slider,
    iconButton('trash', TRASH_SVG, 'Remove image', () => removeItem(i)),
    label
  );
  return row;
}

function build() {
  dom.names.replaceChildren(...state.items.map(makeRow));
}

// Eye state of every row
function refresh() {
  [...dom.names.children].forEach((row, i) => {
    const it = state.items[i];
    if (!it) return;
    row.classList.toggle('off', !it.active);
    const eye = row.querySelector('.eye');
    eye.setAttribute('aria-pressed', String(it.active));
    eye.title = it.active ? 'Hide image' : 'Show image';
  });
}

on('rebuild', () => { build(); refresh(); });
on('order', () => { build(); refresh(); });
on('display', refresh);
