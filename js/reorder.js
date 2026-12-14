// Reorder the stack by dragging rows of the file list.
// Only the thumbnail and the file name act as handles, so sliders and buttons keep working.
import { dom } from './dom.js';
import { moveItem } from './items.js';

const names = dom.names;
let dragFrom = null, dropPos = null;

const rowsOf = () => [...names.children];
const clearMarks = () => rowsOf().forEach((r) => r.classList.remove('ins-before', 'ins-after'));
const resetDraggable = () => rowsOf().forEach((r) => { r.draggable = false; });

names.addEventListener('pointerdown', (e) => {
  const grip = e.target.closest('.thumb, .lbl');
  if (!grip) return;
  e.stopPropagation();                      // don't pan the stage
  grip.closest('.row').draggable = true;
});
names.addEventListener('pointerup', resetDraggable);

names.addEventListener('dragstart', (e) => {
  const row = e.target.closest && e.target.closest('.row');
  if (!row) return;
  dragFrom = rowsOf().indexOf(row);
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', String(dragFrom));
});

function updateDrop(e) {
  const rows = rowsOf();
  const nr = names.getBoundingClientRect();
  const inside = e.clientX >= nr.left - 40 && e.clientX <= nr.right + 40 &&
                 e.clientY >= nr.top - 30 && e.clientY <= nr.bottom + 30;
  clearMarks();
  if (!inside || !rows.length) { dropPos = null; return; }
  dropPos = rows.length;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i].getBoundingClientRect();
    if (e.clientY < r.top + r.height / 2) { dropPos = i; break; }
  }
  if (dropPos < rows.length) rows[dropPos].classList.add('ins-before');
  else rows[rows.length - 1].classList.add('ins-after');
}

function commitDrop() {
  const from = dragFrom;
  let to = dropPos;
  dragFrom = null; dropPos = null;
  clearMarks(); resetDraggable();
  if (from === null || to === null) return;
  if (to > from) to--;
  moveItem(from, to);
}

window.addEventListener('dragover', (e) => {
  if (dragFrom === null) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  updateDrop(e);
});
window.addEventListener('drop', (e) => {
  if (dragFrom === null) return;
  e.preventDefault();
  commitDrop();
});
window.addEventListener('dragend', () => {
  dragFrom = null; dropPos = null;
  clearMarks(); resetDraggable();
});
