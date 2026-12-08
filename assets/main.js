import { initTheme } from './theme.js';
import { initCatalog } from './catalog.js';
import { initBuild } from './build.js';
import { initCompare } from './compare.js';
import { initAtlas } from './atlas.js';

initTheme();
const page = document.body.className;
if (page === 'page-index') initAtlas();
if (page === 'page-catalog') initCatalog();
if (page === 'page-build') initBuild();
if (page === 'page-compare') initCompare();
