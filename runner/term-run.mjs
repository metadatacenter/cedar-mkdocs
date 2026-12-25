// Orchestrates the controlled-term tutorial run.
//   node term-run.mjs                full run + teardown
//   node term-run.mjs --no-teardown  keep the folder to inspect
//   HEADED=1 node term-run.mjs       watch it
import { rm, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, removeHomeFolders } from './lib.mjs';
import { RUN_FOLDER_PREFIX, TERM } from './term-config.mjs';
import * as T from './term-steps.mjs';

const IMG = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'tutorials', 'term-img');
const FAIL = resolve(dirname(fileURLToPath(import.meta.url)), 'failures');
const argv = new Set(process.argv.slice(2));
const noTeardown = argv.has('--no-teardown');
const runId = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const folderName = `${RUN_FOLDER_PREFIX} ${runId}`;

const { browser, page } = await launch({ ownSignals: true });
let step = 'init';

// An interrupted run still removes its folder. Closing the browser fails the current step, which
// brings the run to its teardown. A second interrupt stops at once.
let interrupted = null;
for (const [signal, number] of [['SIGINT', 2], ['SIGTERM', 15], ['SIGHUP', 1]]) {
  process.on(signal, () => {
    if (interrupted) process.exit(128 + number);
    interrupted = { signal, exitCode: 128 + number };
    browser.close().catch(() => {});
  });
}

try {
  await rm(IMG, { recursive: true, force: true });
  await mkdir(IMG, { recursive: true });

  step = 'folder';
  const folder = await T.createFolder(page, folderName);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  step = 'build-template';
  await T.buildTemplate(page, folder.folderId);

  step = 'fill-instance';
  await T.fillInstance(page, folder.folderId, TERM.templateName);

  console.log('\n✅ All steps complete. Screenshots in', IMG);
} catch (err) {
  if (interrupted) {
    console.error(`\n❌ Stopped by ${interrupted.signal} at ${step}`);
  } else {
    console.error(`\n❌ Failed at ${step}: ${err.message}`);
    try {
      await mkdir(FAIL, { recursive: true });
      await page.screenshot({ path: `${FAIL}/FAILED-term-${step}.png` });
      console.error(`   Saved ${FAIL}/FAILED-term-${step}.png`);
    } catch {}
  }
  process.exitCode = interrupted?.exitCode ?? 1;
} finally {
  await browser.close().catch(() => {});
  if (noTeardown) {
    console.log('\n--no-teardown: leaving folder', folderName);
  } else {
    console.log('\nTearing down…');
    try {
      // By name, because a folder can exist before the run has seen it in the listing.
      await removeHomeFolders(name => name === folderName);
    } catch (e) {
      console.error(`❌ Teardown failed: ${e.message}\n   "${folderName}" may be left behind. Run \`node term-cleanup.mjs\`.`);
      process.exitCode ||= 1;
    }
  }
}
