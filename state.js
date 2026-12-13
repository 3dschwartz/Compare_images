// Shared state + a tiny event bus.
//
// Events:
//   'rebuild' – the set of images changed (add / remove / clear)
//   'order'   – the stack order changed
//   'display' – visibility or transparency changed
export const state = {
  items: [],          // {id,name,url,w,h,active,alpha,el} – the first item is on top
  ref: null,          // reference image = the largest one
  overviewOn: false,  // "Show all" grid active
  nextId: 1,
};

const bus = new EventTarget();
export const emit = (name) => bus.dispatchEvent(new Event(name));
export const on = (name, fn) => bus.addEventListener(name, fn);
