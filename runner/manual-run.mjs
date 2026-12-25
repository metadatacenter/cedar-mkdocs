// Generates the user-guide (manual) screenshots into docs/img/userguide/.
//   node manual-run.mjs              build content, capture, tear down
//   HEADED=1 node manual-run.mjs     watch it in a real browser
//   node manual-run.mjs --only=resource-menu,destination-dialog
//                                    build the same content but capture only the named
//                                    figures: building, filling, overview, cards,
//                                    resource-menu, destination-dialog, info-panel
//
// Reuses the tutorial's content build (a "Study Folder" with the basic Study
// template and one instance) to give the workspace representative content, then
// captures the workspace and resource-management screenshots the manual needs
// and deletes what it made. SKIP_TUTORIAL_SHOTS makes the reused build steps
// skip their own screenshots, so a manual run never touches docs/tutorials/img.
// It never wipes docs/img/userguide (other kept images live there).
process.env.SKIP_TUTORIAL_SHOTS = '1';

import { BASIC, RUN_FOLDER_NAME } from './config.mjs';
import { captureRun } from './lib.mjs';
import * as S from './steps.mjs';
import * as M from './manual-steps.mjs';

const onlyArg = process.argv.slice(2).find(a => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null;
const wants = figure => !only || only.has(figure);

await captureRun({ name: 'manual', folderName: RUN_FOLDER_NAME }, async ({ page, step }) => {
  step('build-folder');
  const folder = await S.step1_folder(page);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  // The content is always built; --only decides which figures are captured along the way.
  step('build-template');         // captures the Template Designer figures
  if (wants('building')) await M.captureBuildTemplate(page, folder.folderId);
  else await S.step2_basicTemplate(page, folder.folderId);

  step('fill-form');              // captures the empty/filled metadata form
  if (wants('filling')) await M.captureFillForm(page, folder.folderId, BASIC.templateName);
  else await S.step3_populateBasic(page, folder.folderId, BASIC.templateName);

  step('capture-overview');
  if (wants('overview')) await M.captureOverview(page, folder.folderId);

  step('capture-cards');
  if (wants('cards')) await M.captureCards(page, folder.folderId);

  step('capture-resource-menu');
  if (wants('resource-menu')) await M.captureResourceMenu(page, folder.folderId, BASIC.templateName);

  step('capture-destination-dialog');
  if (wants('destination-dialog')) await M.captureDestinationDialog(page, folder.folderId, BASIC.templateName);

  // Info panel last: opening it leaves the panel open, which would clutter the
  // menu/dialog shots above.
  step('capture-info-panel');
  if (wants('info-panel')) await M.captureInfoPanel(page, folder.folderId, BASIC.templateName);

  console.log('\n✅ user-guide screenshots in docs/img/userguide');
});
