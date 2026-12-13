// Loading images: Upload button, file dialog, drag & drop from the file manager.
import { $, dom } from './dom.js';
import { state } from './state.js';
import { changed } from './items.js';

const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;

// Mobile browsers sometimes report no MIME type or no file extension,
// so anything that looks like an image is tried; undecodable files are skipped.
const isAllowed = (f) => (f.type ? f.type.startsWith('image/') : true) || ALLOWED_EXT.test(f.name);

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (!img.naturalWidth) { URL.revokeObjectURL(url); reject(new Error(file.name)); return; }
      resolve({
        id: state.nextId++, name: file.name, url,
        w: img.naturalWidth, h: img.naturalHeight, active: true, alpha: 0, el: null,
      });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(file.name)); };
    img.src = url;
  });
}

export async function addFiles(fileList) {
  const valid = [...fileList].filter(isAllowed);   // copy first: the input gets reset afterwards
  const results = await Promise.allSettled(valid.map(loadImage));
  results.forEach((r) => { if (r.status === 'fulfilled') state.items.push(r.value); });
  changed();
}

// Upload button
$('upload').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; });

// Drag & drop of files anywhere on the window
let depth = 0;
const hasFiles = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
window.addEventListener('dragenter', (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault(); depth++; dom.overlay.classList.add('show');
});
window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
window.addEventListener('dragleave', (e) => {
  if (!hasFiles(e)) return;
  depth = Math.max(0, depth - 1);
  if (!depth) dom.overlay.classList.remove('show');
});
window.addEventListener('drop', (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  depth = 0; dom.overlay.classList.remove('show');
  addFiles(e.dataTransfer.files);
});
