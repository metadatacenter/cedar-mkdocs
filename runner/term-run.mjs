// Orchestrates the controlled-term tutorial run.
//   node term-run.mjs                full run + teardown
//   node term-run.mjs --no-teardown  keep the folder to inspect
//   HEADED=1 node term-run.mjs       watch it
import { rm, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { captureRun } from './lib.mjs';
import { RUN_FOLDER_PREFIX, TERM } from './term-config.mjs';
import * as T from './term-steps.mjs';

const IMG = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'tutorials', 'term-img');
const runId = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const folderName = `${RUN_FOLDER_PREFIX} ${runId}`;

await captureRun({
  name: 'term',
  folderName,
  keep: process.argv.includes('--no-teardown'),
}, async ({ page, step }) => {
  await rm(IMG, { recursive: true, force: true });
  await mkdir(IMG, { recursive: true });

  step('folder');
  const folder = await T.createFolder(page, folderName);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  step('build-template');
  await T.buildTemplate(page, folder.folderId);

  step('fill-instance');
  await T.fillInstance(page, folder.folderId, TERM.templateName);

  console.log('\n✅ All steps complete. Screenshots in', IMG);
});
