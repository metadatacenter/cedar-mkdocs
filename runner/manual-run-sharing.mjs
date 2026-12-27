// Generates User Guide "Sharing Resources" screenshots against CEDAR Workspace:
//   permissions-menu.png, permissions-dialog.png, permissions-add-user.png,
//   permissions-access-list.png, permissions-transfer-ownership.png, shared-with.png,
//   header-more-menu.png, groups-create.png, groups-manage.png,
//   groups-administrator-confirm.png, groups-delete-confirm.png
//
// Usage:
//   node manual-run-sharing.mjs
//   node manual-run-sharing.mjs --headed --no-teardown
import { SHARING } from './config.mjs';
import { runWorkspaceCapture, enc } from './workspace-lib.mjs';

await runWorkspaceCapture({
  name: 'userguide-sharing',
  viewport: { width: 1296, height: 860 },
}, async ({
  page, auth, homeId, workspace, client, capture, step, onCleanup,
}) => {
  // Groups are on the group server, beside the resource server the client calls by default.
  const groupsUrl = `${workspace.origin.replace('//workspace.', '//group.')}/groups`;

  // Remove any leftover group with the demo name first
  async function deleteGroupByName(name) {
    const res = await client.api(auth, 'GET', `${groupsUrl}?limit=500`);
    if (res.status !== 200) throw new Error(`Listing groups answered ${res.status}`);
    for (const g of res.body.groups.filter((group) => group['schema:name'] === name)) {
      const url = `${groupsUrl}/${enc(g['@id'])}`;
      const current = await client.api(auth, 'GET', url);
      const deleted = await client.api(auth, 'DELETE', url, undefined, {
        headers: { 'If-Match': current.headers.get('etag') ?? '' },
      });
      if (deleted.status !== 204) throw new Error(`Deleting the group ${name} answered ${deleted.status}`);
    }
  }

  await deleteGroupByName(SHARING.groupName);
  onCleanup(() => deleteGroupByName(SHARING.groupName));

  const folderId = await client.createCleanFolder(auth, homeId, 'Sharing Demo', 'Demo folder for sharing screenshots');
  onCleanup(() => client.removeFolderTree(auth, folderId));
  const seqFolderId = await client.createSubfolder(auth, folderId, 'Sequencing Data', 'Shared project folder');
  await client.createYaml(auth, 'templates', folderId, [
    'type: template',
    'name: "Study"',
    'description: "Study metadata template."',
    'children:',
    '  - key: "studyName"',
    '    type: text-field',
    '    name: "Study Name"',
    '',
  ].join('\n'));

  const folderUrl = `${workspace.origin}/dashboard?${new URLSearchParams({ folderId, sort: 'name', view: 'list' })}`;

  // ── 1. Header more menu showing Groups ─────────────────────────────────────
  step('header-more-menu');
  await page.goto(folderUrl);
  await page.locator(`[data-resource-id="${seqFolderId}"]`).waitFor({ state: 'visible' });
  const infoToggle = page.locator('[aria-controls="workspace-information"]');
  if (await infoToggle.getAttribute('aria-expanded') === 'true') await infoToggle.click();
  await page.locator('details.header-menu summary').nth(1).click();
  await page.getByRole('link', { name: 'Groups', exact: true }).waitFor({ state: 'visible' });
  await capture('header-more-menu');

  // ── 2. Groups page: Create group ───────────────────────────────────────────
  step('groups-create');
  await page.getByRole('link', { name: 'Groups', exact: true }).click();
  await page.locator('#create-group-tab').waitFor({ state: 'visible' });
  await page.locator('#create-group-tab').click();
  await page.locator('#new-group-name').fill(SHARING.groupName);
  await capture('groups-create');
  await page.locator('#create-group-panel button[type="submit"], #create-group-panel button.groups-primary-action').first().click();
  await page.locator('#group-name').waitFor({ state: 'visible', timeout: 15_000 });

  // ── 3. Groups page: Manage group & add collaborator ────────────────────────
  step('groups-manage');
  await page.locator('#manage-groups-tab').click();
  const groupSearch = page.locator('#group-search-picker input').first();
  await groupSearch.waitFor({ state: 'visible' });
  await groupSearch.fill(SHARING.groupName);
  // Creating the group left it open. Choosing it reads it again, which must end before anything is typed.
  await Promise.all([
    page.waitForResponse((response) => /\/groups\/[^/]+\/users$/.test(new URL(response.url()).pathname)),
    page.getByRole('option', { name: SHARING.groupName, exact: false }).first().click(),
  ]);
  await page.waitForTimeout(300);
  await page.locator('#group-description').waitFor({ state: 'visible' });
  await page.locator('#group-description').fill('Bioinformatics and genomics research team');
  await page.locator('.groups-details-actions button.groups-primary-action').click();
  await page.waitForTimeout(500);

  // Add Test User 2 as a member
  const addMemberInput = page.locator('#new-group-member input').first();
  await addMemberInput.fill(SHARING.collaborator);
  await page.getByRole('option', { name: new RegExp(SHARING.collaborator, 'i') }).first().click();
  await page.locator('.groups-add-member button.groups-primary-action').click();
  await page.locator('.groups-member-row').filter({ hasText: SHARING.collaborator }).waitFor({ state: 'visible', timeout: 15_000 });
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(400);
  await capture('groups-manage');

  // ── 4. Groups page: Group Administrator confirmation ───────────────────────
  step('groups-administrator-confirm');
  const collabRow = page.locator('.groups-member-row').filter({ hasText: SHARING.collaborator }).first();
  await collabRow.locator('.groups-admin-control input[type="checkbox"]').click();
  const confirmDialog = page.getByRole('dialog').last();
  await confirmDialog.waitFor({ state: 'visible', timeout: 10_000 });
  await page.waitForTimeout(300);
  await capture('groups-administrator-confirm');
  await confirmDialog.getByRole('button', { name: /Cancel/i }).first().click();
  await confirmDialog.waitFor({ state: 'hidden' }).catch(() => {});

  // ── 5. Groups page: Delete group confirmation ──────────────────────────────
  step('groups-delete-confirm');
  await page.locator('#delete-group-tab').click();
  const delPicker = page.locator('#delete-group-picker input').first();
  await delPicker.waitFor({ state: 'visible' });
  await delPicker.fill(SHARING.groupName);
  await page.getByRole('option', { name: SHARING.groupName, exact: false }).first().click();
  await page.locator('button.groups-delete-button').waitFor({ state: 'visible' });
  await page.locator('button.groups-delete-button').click();
  const delDialog = page.getByRole('dialog').last();
  await delDialog.waitFor({ state: 'visible', timeout: 10_000 });
  await page.waitForTimeout(300);
  await capture('groups-delete-confirm');
  await delDialog.getByRole('button', { name: /Cancel/i }).first().click();
  await delDialog.waitFor({ state: 'hidden' }).catch(() => {});

  // ── 6. Permissions menu on Sequencing Data folder ──────────────────────────
  step('permissions-menu');
  await page.goto(folderUrl);
  await page.locator(`[data-resource-id="${seqFolderId}"]`).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Actions for Sequencing Data', exact: true }).click();
  await page.getByRole('button', { name: 'Permissions', exact: true }).waitFor({ state: 'visible' });
  await capture('permissions-menu');

  // ── 7. Permissions dialog (initial state with owner + folder notice) ───────
  step('permissions-dialog');
  await page.getByRole('button', { name: 'Permissions', exact: true }).click();
  const permDialog = page.locator('cedar-permissions-dialog dialog');
  await permDialog.waitFor({ state: 'visible' });
  await permDialog.locator('.access-row').nth(1).waitFor({ state: 'visible', timeout: 15_000 });
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('permissions-dialog');

  // ── 8. Permissions dialog: adding a user ───────────────────────────────────
  step('permissions-add-user');
  const principalInput = permDialog.locator('#share-principal input').first();
  await principalInput.fill(SHARING.collaborator);
  await permDialog.getByRole('option', { name: new RegExp(SHARING.collaborator, 'i') }).first().click();
  await permDialog.locator('#share-role').selectOption('editor');
  await page.waitForTimeout(300);
  await capture('permissions-add-user');
  await permDialog.locator('button.add-button').click();
  await permDialog.locator('.access-row').filter({ hasText: SHARING.collaborator }).waitFor({ state: 'visible', timeout: 15_000 });

  // Add ABCD Lab Team (Viewer) and Everyone (Viewer)
  step('permissions-access-list');
  await principalInput.fill(SHARING.groupName);
  await permDialog.getByRole('option', { name: new RegExp(SHARING.groupName, 'i') }).first().click();
  await permDialog.locator('#share-role').selectOption('viewer');
  await permDialog.locator('button.add-button').click();
  await permDialog.locator('.access-row').filter({ hasText: SHARING.groupName }).waitFor({ state: 'visible', timeout: 15_000 });

  await principalInput.fill('Everyone');
  await permDialog.getByRole('option', { name: /^Everyone\b/i }).first().click();
  await permDialog.locator('button.add-button').click();
  await permDialog.locator('.access-row').filter({ hasText: 'Everyone' }).waitFor({ state: 'visible', timeout: 15_000 });
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(350);
  await capture('permissions-access-list');

  // ── 9. Permissions dialog: Transfer ownership confirmation ─────────────────
  step('permissions-transfer-ownership');
  const userAccessRow = permDialog.locator('.access-row').filter({ hasText: SHARING.collaborator }).first();
  await userAccessRow.locator('.owner-cell input[type="checkbox"]').click();
  const transferConfirm = page.getByRole('dialog').last();
  await transferConfirm.waitFor({ state: 'visible', timeout: 10_000 });
  await page.waitForTimeout(300);
  await capture('permissions-transfer-ownership');
  await transferConfirm.getByRole('button', { name: /Cancel/i }).first().click();

  // ── 10. The mark on a shared resource, and who it is shared with ───────────
  step('shared-with');
  const sharedName = 'Who “Sequencing Data” is shared with';
  await page.goto(folderUrl);
  await page.getByRole('button', { name: sharedName, exact: true }).click();
  const sharedWith = page.getByRole('dialog', { name: sharedName, exact: true });
  await sharedWith.getByRole('listitem').filter({ hasText: SHARING.collaborator }).waitFor({ state: 'visible', timeout: 15_000 });
  await page.waitForTimeout(300);
  await capture('shared-with');
});
