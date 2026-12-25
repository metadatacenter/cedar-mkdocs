// Delete what an interrupted or --no-teardown run left in the home folder, with all it holds.
//   node cleanup.mjs                       every "Tutorial Run <timestamp>" folder
//   node cleanup.mjs "Study Folder"        the folders with these names
//   node cleanup.mjs "Study Folder" --group "ABCD Lab Team"   and this group
import { parseArgs } from 'node:util';
import { RUN_FOLDER_PREFIX } from './config.mjs';
import { removeLeftovers } from './lib.mjs';

const { values, positionals: names } = parseArgs({
  allowPositionals: true,
  options: { group: { type: 'string' } },
});
const matches = names.length || values.group
  ? name => names.includes(name)
  : name => name.startsWith(`${RUN_FOLDER_PREFIX} `);
const removed = await removeLeftovers(matches, { group: values.group });
console.log(removed.length ? `\nRemoved ${removed.length} folder(s).` : 'No leftover folders.');
