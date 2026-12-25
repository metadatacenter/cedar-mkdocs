// Delete leftover "Term Tutorial Run <timestamp>" folders (and contents).
//   node term-cleanup.mjs
import { RUN_FOLDER_PREFIX } from './term-config.mjs';
import { removeLeftovers } from './lib.mjs';

const removed = await removeLeftovers(name => name.startsWith(`${RUN_FOLDER_PREFIX} `));
console.log(removed.length ? `\nRemoved ${removed.length} folder(s).` : 'No leftover folders.');
