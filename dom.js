// Central place for DOM references.
export const $ = (id) => document.getElementById(id);

export const dom = {
  stage: $('stage'),
  layer: $('layer'),
  empty: $('empty'),
  names: $('names'),
  grid: $('grid'),
  overlay: $('dropOverlay'),
  zoomVal: $('zoomVal'),
  overviewBtn: $('overview'),
  fsBtn: $('fullscreen'),
};
