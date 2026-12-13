// Entry point. Import order matters: modules register their 'rebuild' listeners
// in this order (scene → list → overview → view).
import './scene.js';
import './list.js';
import './reorder.js';
import './overview.js';
import './view.js';
import './files.js';
import './fullscreen.js';
import './keys.js';

import { $ } from './dom.js';
import { clearAll, changed } from './items.js';

$('clear').addEventListener('click', clearAll);
changed();   // initial render (start screen)
