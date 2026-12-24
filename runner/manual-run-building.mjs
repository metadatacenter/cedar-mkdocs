// Second-pass building-page captures: controlled-term Values tab + BioPortal
// picker, the import/finder window, and the Element / stand-alone Field creation
// forms. Isolated from manual-run.mjs so it iterates fast. Never touches the
// tutorial image set (SKIP_TUTORIAL_SHOTS) and tears down what it makes.
//   node manual-run-building.mjs --only=values-and-picker,new-artifact-forms
//                                    capture only the named figures: import-window,
//                                    values-and-picker, new-artifact-forms
process.env.SKIP_TUTORIAL_SHOTS = '1';

import { FAIL_DIR, RICH } from './config.mjs';
import { launch } from './lib.mjs';
import * as S from './steps.mjs';
import * as M from './manual-steps.mjs';
import { mkdir } from 'node:fs/promises';

const onlyArg = process.argv.slice(2).find(a => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null;
const wants = figure => !only || only.has(figure);

const runId = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const { browser, page } = await launch();
page.on('dialog', d => d.accept().catch(() => {})); // auto-dismiss browser leave prompts
const artifacts = [];
let folder = null;
let stepName = 'init';

async function tryStep(name, fn) {
  stepName = name;
  try { await fn(); console.log(`  ✓ ${name}`); }
  catch (err) {
    console.error(`  ✗ ${name}: ${err.message}`);
    try { await mkdir(FAIL_DIR, { recursive: true }); await page.screenshot({ path: `${FAIL_DIR}/FAILED-building-${name}.png` }).catch(() => {}); } catch {}
  }
}

try {
  stepName = 'build-folder';
  folder = await S.step1_folder(page, runId);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  if (wants('import-window')) {
    await tryStep('import-window', () => M.captureImportWindow(page, folder.folderId));
  }
  if (wants('values-and-picker')) {
    await tryStep('values-and-picker', async () => {
      await M.captureValuesAndPicker(page, folder.folderId);
      artifacts.push({ name: RICH.templateName, kind: 'template' });
    });
  }
  if (wants('new-artifact-forms')) {
    await tryStep('new-artifact-forms', () => M.captureNewArtifactForms(page, folder.folderId, artifacts));
  }

  console.log('\n✅ building second-pass screenshots in docs/img/userguide');
} catch (err) {
  console.error(`\n❌ Failed at ${stepName}: ${err.message}`);
  try {
    await mkdir(FAIL_DIR, { recursive: true });
    await page.screenshot({ path: `${FAIL_DIR}/FAILED-building-${stepName}.png` }).catch(() => {});
    console.error(`   Saved ${FAIL_DIR}/FAILED-building-${stepName}.png`);
  } catch {}
  process.exitCode = 1;
} finally {
  if (folder) {
    console.log('\nTearing down…');
    try {
      await S.teardown(page, { folderId: folder.folderId, folderName: folder.name, artifacts });
    } catch (e) {
      console.warn('Teardown incomplete:', e.message, '\n  Leftover folder:', folder?.name);
    }
  }
  await browser.close();
}