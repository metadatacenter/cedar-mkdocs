// Second-pass building-page captures: controlled-term Values tab + BioPortal
// picker, the import/finder window, and the Element / stand-alone Field creation
// forms. Isolated from manual-run.mjs so it iterates fast. Never touches the
// tutorial image set (SKIP_TUTORIAL_SHOTS) and tears down what it makes.
//   node manual-run-building.mjs --only=values-and-picker,new-artifact-forms
//                                    capture only the named figures: import-window,
//                                    values-and-picker, new-artifact-forms
process.env.SKIP_TUTORIAL_SHOTS = '1';

import { FAIL_DIR, RUN_FOLDER_NAME } from './config.mjs';
import { captureRun } from './lib.mjs';
import * as S from './steps.mjs';
import * as M from './manual-steps.mjs';
import { mkdir } from 'node:fs/promises';

const onlyArg = process.argv.slice(2).find(a => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null;
const wants = figure => !only || only.has(figure);

await captureRun({ name: 'building', folderName: RUN_FOLDER_NAME }, async ({ browser, page, step }) => {
  page.on('dialog', d => d.accept().catch(() => {})); // auto-dismiss browser leave prompts

  // One figure that fails does not stop the others. A closed browser does.
  async function tryStep(name, fn) {
    step(name);
    try { await fn(); console.log(`  ✓ ${name}`); }
    catch (err) {
      if (!browser.isConnected()) throw err;
      console.error(`  ✗ ${name}: ${err.message}`);
      try { await mkdir(FAIL_DIR, { recursive: true }); await page.screenshot({ path: `${FAIL_DIR}/FAILED-building-${name}.png` }).catch(() => {}); } catch {}
    }
  }

  step('build-folder');
  const folder = await S.step1_folder(page);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  if (wants('import-window')) {
    await tryStep('import-window', () => M.captureImportWindow(page, folder.folderId));
  }
  if (wants('values-and-picker')) {
    await tryStep('values-and-picker', () => M.captureValuesAndPicker(page, folder.folderId));
  }
  if (wants('new-artifact-forms')) {
    await tryStep('new-artifact-forms', () => M.captureNewArtifactForms(page, folder.folderId));
  }

  console.log('\n✅ building second-pass screenshots in docs/img/userguide');
});
