// Generates the user guide's Sharing Resources screenshots into docs/img/userguide/.
//   node manual-run-sharing.mjs              build content, capture, tear down
//   HEADED=1 node manual-run-sharing.mjs     watch it in a real browser
//
// Builds the tutorial's run folder with its basic Study template, one instance and a
// sub-folder; creates a group with one collaborator; grants that collaborator, the group
// and Everyone access to the sub-folder; captures the Groups page and the Permissions
// dialog along the way; then deletes the folder tree and the group. It needs a second
// account on the same CEDAR host (config SHARING.collaborator), so it is meant for a local
// stack: CEDAR_BASE=https://cedar.metadatacenter.orgx. SKIP_TUTORIAL_SHOTS keeps the
// reused build steps from touching docs/tutorials/img.
process.env.SKIP_TUTORIAL_SHOTS = '1';

import { BASIC, RUN_FOLDER_NAME, SHARING } from './config.mjs';
import { captureRun } from './lib.mjs';
import * as S from './steps.mjs';
import * as G from './sharing-steps.mjs';

const SUBFOLDER = 'Sequencing Data';

await captureRun({
  name: 'sharing',
  folderName: RUN_FOLDER_NAME,
  group: SHARING.groupName,
}, async ({ page, step }) => {
  page.on('dialog', d => d.accept().catch(() => {}));

  step('build-folder');
  const folder = await S.step1_folder(page);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  step('build-content');
  await S.step2_basicTemplate(page, folder.folderId);
  await S.step3_populateBasic(page, folder.folderId, BASIC.templateName);
  await G.createSubfolder(page, folder.folderId, SUBFOLDER);

  step('capture-groups');
  await G.captureGroups(page, folder.folderId);

  step('capture-group-confirmations');
  await G.captureGroupConfirmations(page);

  step('capture-folder-permissions');
  await G.captureFolderPermissions(page, folder.folderId, SUBFOLDER);

  step('capture-template-permissions');
  await G.captureTemplatePermissions(page, folder.folderId, BASIC.templateName);

  console.log('\n✅ sharing screenshots in docs/img/userguide');
});
