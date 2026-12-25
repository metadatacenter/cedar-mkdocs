// Orchestrates the tutorial run.
//   node run.mjs                full run: wipe screenshots, run all steps, tear down
//   node run.mjs --no-teardown  keep artifacts (for debugging a run)
//   HEADED=1 node run.mjs       watch it in a real browser
//
// Every run builds everything in its own "Study Folder", then deletes that folder.
import { rm, mkdir } from 'node:fs/promises';
import { IMG_DIR, RICH, BASIC, RUN_FOLDER_NAME } from './config.mjs';
import { captureRun } from './lib.mjs';
import * as S from './steps.mjs';

await captureRun({
  name: 'tutorial',
  folderName: RUN_FOLDER_NAME,
  keep: process.argv.includes('--no-teardown'),
}, async ({ context, page, step }) => {
  await rm(IMG_DIR, { recursive: true, force: true });
  await mkdir(IMG_DIR, { recursive: true });

  step('1-folder');
  const folder = await S.step1_folder(page);
  console.log(`Folder: ${folder.name}  (${folder.folderId})`);

  step('2-basic-template');
  await S.step2_basicTemplate(page, folder.folderId);

  step('3-populate-basic');
  await S.step3_populateBasic(page, folder.folderId, BASIC.templateName);

  step('4-rich-template');
  const rich = await S.step4_richTemplate(page, folder.folderId);

  step('5-populate-rich');
  await S.step5_populateRich(page, folder.folderId, RICH.templateName);

  step('6-version');
  await S.step6_version(page, folder.folderId, RICH.templateName, RICH.publish);

  step('7-openview');
  await S.step7_openview(page, context, folder.folderId, RICH.templateName, rich.templateId);

  console.log('\n✅ All steps complete. Screenshots in', IMG_DIR);
});
