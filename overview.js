// "Show all": every image side by side in a grid.
import { $, dom } from './dom.js';
import { state, on } from './state.js';

const GAP = 12, PAD = 12;
const { stage, grid, overviewBtn } = dom;

// Pick the column count that makes the tiles as large as possible.
function layoutGrid() {
  const { ref, items } = state;
  if (grid.hidden || !ref || !items.length) return;
  const W = grid.clientWidth - 2 * PAD;
  const H = grid.clientHeight - 2 * PAD;
  if (W <= 0 || H <= 0) return;
  const n = items.length;
  let best = { cols: 1, scale: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const cw = (W - GAP * (cols - 1)) / cols;
    const ch = (H - GAP * (rows - 1)) / rows;
    const sc = Math.min(cw / ref.w, ch / ref.h);
    if (sc > best.scale) best = { cols, scale: sc };
  }
  const tw = Math.max(1, Math.floor(ref.w * best.scale));
  const th = Math.max(1, Math.floor(ref.h * best.scale));
  grid.style.gridTemplateColumns = `repeat(${best.cols}, ${tw}px)`;
  grid.style.gridAutoRows = `${th}px`;
}

function buildGrid() {
  grid.replaceChildren(...state.items.map((it) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    const img = document.createElement('img');
    img.src = it.url; img.alt = it.name; img.draggable = false;
    const cap = document.createElement('span');
    cap.className = 'cap';
    cap.textContent = `${it.name}  (${it.w} × ${it.h} px)`;
    tile.append(img, cap);
    return tile;
  }));
  layoutGrid();
}

// Show/hide stage, grid and start screen; lock zoom buttons in the overview.
export function updateMode() {
  const has = state.items.length > 0;
  stage.hidden = !has || state.overviewOn;
  grid.hidden = !has || !state.overviewOn;
  dom.empty.style.display = has ? 'none' : '';
  overviewBtn.disabled = !has;
  overviewBtn.setAttribute('aria-pressed', String(state.overviewOn));
  ['zoomIn', 'zoomOut', 'fit', 'actual'].forEach((id) => { $(id).disabled = state.overviewOn; });
  if (state.overviewOn) layoutGrid();
}

export function setOverview(value) {
  state.overviewOn = value && state.items.length > 0;
  if (state.overviewOn) buildGrid();
  updateMode();
}

overviewBtn.addEventListener('click', () => setOverview(!state.overviewOn));
on('rebuild', () => { if (state.overviewOn) buildGrid(); updateMode(); });
new ResizeObserver(layoutGrid).observe(grid);
