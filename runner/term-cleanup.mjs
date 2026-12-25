// Delete leftover "Term Tutorial Run <timestamp>" folders (and contents).
//   node term-cleanup.mjs
import { RUN_FOLDER_PREFIX } from './term-config.mjs';
import { removeHomeFolders } from './lib.mjs';

const removed = await removeHomeFolders(name => name.startsWith(`${RUN_FOLDER_PREFIX} `));
console.log(removed.length ? `\nRemoved ${removed.length} folder(s).` : 'No leftover folders.');
