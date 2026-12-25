// Generates the caDSR page's field-editor figures into docs/img/userguide/cadsr/.
//   node manual-run-cadsr.mjs                 load the content, capture, tear down
//   node manual-run-cadsr.mjs --only=element  capture only the named figures: template,
//                                             element, imported-form
//   node manual-run-cadsr.mjs --no-teardown   keep the folder to inspect
//   HEADED=1 node manual-run-cadsr.mjs        watch it in a real browser
//
// The run publishes CDEs in its own folder, so point CEDAR_BASE at a local stack. It writes only
// its own figures; the directory's other images were captured by hand and are kept.
import { CADSR } from './config.mjs';
import { captureRun } from './lib.mjs';
import * as C from './cadsr-steps.mjs';
import { step1_folder } from './versioning-steps.mjs';

const onlyArg = process.argv.slice(2).find(a => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null;
const wants = figure => !only || only.has(figure);

await captureRun({
  name: 'cadsr',
  folderName: CADSR.folderName,
  replace: true,
  keep: process.argv.includes('--no-teardown'),
}, async ({ page, step }) => {
  page.on('dialog', dialog => dialog.accept().catch(() => {})); // the designers are left unsaved

  step('folder');
  const folder = await step1_folder(page, CADSR.folderName);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  step('seed');
  const { formId } = await C.seed(page, folder.folderId);

  step('template');
  if (wants('template')) await C.captureTemplate(page, folder.folderId);

  step('element');
  if (wants('element')) await C.captureElement(page, folder.folderId);

  step('imported-form');
  if (wants('imported-form')) await C.captureImportedForm(page, folder.folderId, formId);

  console.log('\n✅ caDSR screenshots in docs/img/userguide/cadsr');
});
