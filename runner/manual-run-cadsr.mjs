// Generates the caDSR page's field-editor figures into docs/img/userguide/cadsr/.
//   node manual-run-cadsr.mjs                 load the content, capture, tear down
//   node manual-run-cadsr.mjs --only=element  capture only the named figures: template,
//                                             element, imported-form
//   node manual-run-cadsr.mjs --no-teardown   keep the folder to inspect
//   HEADED=1 node manual-run-cadsr.mjs        watch it in a real browser
//
// The run publishes CDEs in its own folder, so point CEDAR_BASE at a local stack. It writes only
// its own figures; the directory's other images were captured by hand and are kept.
import { mkdir } from 'node:fs/promises';
import { CADSR, FAIL_DIR, VIEWPORT } from './config.mjs';
import { launch } from './lib.mjs';
import * as C from './cadsr-steps.mjs';
import { step1_folder, teardown } from './versioning-steps.mjs';

const noTeardown = process.argv.includes('--no-teardown');
const onlyArg = process.argv.slice(2).find(a => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null;
const wants = figure => !only || only.has(figure);

const { browser, page } = await launch();
page.on('dialog', dialog => dialog.accept().catch(() => {})); // the designers are left unsaved
let folder = null;
let stepName = 'init';

try {
  stepName = 'folder';
  folder = await step1_folder(page, CADSR.folderName);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  stepName = 'seed';
  const { formId } = await C.seed(page, folder.folderId);

  stepName = 'template';
  if (wants('template')) await C.captureTemplate(page, folder.folderId);

  stepName = 'element';
  if (wants('element')) await C.captureElement(page, folder.folderId);

  stepName = 'imported-form';
  if (wants('imported-form')) await C.captureImportedForm(page, folder.folderId, formId);

  console.log('\n✅ caDSR screenshots in docs/img/userguide/cadsr');
} catch (err) {
  console.error(`\n❌ Failed at ${stepName}: ${err.message}`);
  await mkdir(FAIL_DIR, { recursive: true });
  await page.screenshot({ path: `${FAIL_DIR}/FAILED-cadsr-${stepName}.png` }).catch(() => {});
  console.error(`   Saved ${FAIL_DIR}/FAILED-cadsr-${stepName}.png`);
  process.exitCode = 1;
} finally {
  if (folder && !noTeardown) {
    console.log('\nTearing down…');
    try {
      await teardown(page, { folderId: folder.folderId, folderName: folder.name });
    } catch (e) {
      console.warn('Teardown incomplete:', e.message, '\n  Leftover folder:', folder.name);
    }
  }
  await browser.close();
}
