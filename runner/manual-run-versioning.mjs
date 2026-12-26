// Generates User Guide "Artifact Versioning" screenshots against CEDAR Workspace
// and Template Designer (CED):
//   versioning-element-draft.png, versioning-draft-menu.png,
//   versioning-publish-dialog.png, versioning-published-menu.png,
//   versioning-published-locked.png, versioning-create-version-dialog.png,
//   versioning-series-listing.png, versioning-import-window.png,
//   versioning-template-with-element.png, versioning-update-bubbling.png,
//   versioning-template-updated.png, versioning-element-in-use.png,
//   versioning-version-history.png, versioning-latest-on.png,
//   versioning-latest-off.png
//
// Usage:
//   node manual-run-versioning.mjs
//   node manual-run-versioning.mjs --headed --no-teardown
import { VERSIONING } from './config.mjs';
import { runWorkspaceCapture, enc } from './workspace-lib.mjs';

const button = (scope, name) => scope.getByRole('button', { name, exact: true });
const textbox = (scope, name) => scope.getByRole('textbox', { name, exact: true });

await runWorkspaceCapture({
  name: 'userguide-versioning',
  viewport: { width: 1296, height: 860 },
}, async ({
  page, auth, homeId, workspace, designer, client, capture, step, onCleanup,
}) => {
  const folderId = await client.createCleanFolder(auth, homeId, VERSIONING.folderName, 'Artifact versioning demonstration');
  onCleanup(() => client.removeFolderTree(auth, folderId));
  const folderUrl = (extra = {}) => `${workspace.origin}/dashboard?${new URLSearchParams({ folderId, sort: 'name', view: 'list', ...extra })}`;

  async function setInfoPanel(open) {
    const toggle = page.locator('[aria-controls="workspace-information"]');
    await toggle.waitFor({ state: 'visible' });
    const expanded = await toggle.getAttribute('aria-expanded');
    if ((open && expanded !== 'true') || (!open && expanded === 'true')) {
      await toggle.click();
      await page.waitForTimeout(300);
    }
  }

  // ── 1. Create Principal Investigator element draft (0.0.1) ─────────────────
  step('versioning-element-draft');
  const piV0 = await client.createYaml(auth, 'template-elements', folderId, [
    'type: element',
    `name: "${VERSIONING.element.name}"`,
    `description: "${VERSIONING.element.description}"`,
    'children:',
    '  - key: "investigatorName"',
    '    type: text-field',
    '    name: "Investigator Name"',
    '    description: "Full name of the principal investigator"',
    '  - key: "orcid"',
    '    type: ext-orcid-field',
    '    name: "ORCID"',
    '    description: "The investigator\'s ORCID identifier"',
    '',
  ].join('\n'));

  await page.goto(`${designer.origin}/elements/edit/${enc(piV0.id)}`);
  await textbox(page, 'Element name').waitFor({ state: 'visible' });
  await textbox(page, 'Enter field name').nth(1).waitFor({ state: 'visible' });
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('versioning-element-draft');

  // ── 2. Draft resource menu (Publish enabled, Create Draft disabled) ────────
  step('versioning-draft-menu');
  await page.goto(folderUrl());
  await page.locator(`[data-resource-id="${piV0.id}"]`).waitFor({ state: 'visible' });
  await setInfoPanel(false);
  await button(page, `Actions for ${VERSIONING.element.name}`).click();
  await button(page, 'Publish').waitFor({ state: 'visible' });
  await capture('versioning-draft-menu');

  // ── 3. Publish dialog set to 1.0.0 ─────────────────────────────────────────
  step('versioning-publish-dialog');
  await button(page, 'Publish').click();
  const pubDialog = page.getByRole('dialog', { name: 'Publish', exact: true });
  await pubDialog.waitFor({ state: 'visible' });
  await textbox(pubDialog, 'Major').fill('1');
  await textbox(pubDialog, 'Minor').fill('0');
  await textbox(pubDialog, 'Patch').fill('0');
  await capture('versioning-publish-dialog');
  await button(pubDialog, 'Ok').click();
  await pubDialog.waitFor({ state: 'hidden' });
  const piRow1 = page.locator(`tbody tr[data-resource-id="${piV0.id}"]`);
  await piRow1.getByText('1.0.0', { exact: false }).waitFor({ state: 'visible', timeout: 15_000 });

  // ── 4. Published resource menu (Publish disabled, Create Draft enabled) ────
  step('versioning-published-menu');
  await piRow1.getByRole('button', { name: `Actions for ${VERSIONING.element.name}`, exact: true }).click();
  await button(page, 'Create Draft').waitFor({ state: 'visible' });
  await capture('versioning-published-menu');

  // ── 5. Published version opened read-only in Element Designer ──────────────
  step('versioning-published-locked');
  await page.goto(`${designer.origin}/elements/edit/${enc(piV0.id)}`);
  await page.locator('#state').filter({ hasText: /Read only/i }).waitFor({ state: 'visible', timeout: 20_000 });
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('versioning-published-locked');

  // ── 6. Create Draft dialog suggesting 1.0.1 ────────────────────────────────
  step('versioning-create-version-dialog');
  await page.goto(folderUrl());
  await piRow1.waitFor({ state: 'visible' });
  await piRow1.getByRole('button', { name: `Actions for ${VERSIONING.element.name}`, exact: true }).click();
  await button(page, 'Create Draft').click();
  const draftDialog = page.getByRole('dialog', { name: /Create Draft|Create Version/i });
  await draftDialog.waitFor({ state: 'visible' });
  await capture('versioning-create-version-dialog');
  await button(draftDialog, 'Ok').click();
  await draftDialog.waitFor({ state: 'hidden' });

  // ── 7. Series listing showing both 1.0.0 Published and 1.0.1 Draft ─────────
  step('versioning-series-listing');
  await page.goto(folderUrl());
  await page.getByText('1.0.1', { exact: false }).first().waitFor({ state: 'visible', timeout: 15_000 });
  await setInfoPanel(false);
  await capture('versioning-series-listing');

  // Find the 1.0.1 draft ID from folder contents
  const contentsRes = client.assertOk('list folder', await client.api(auth, 'GET', `/folders/${enc(folderId)}/contents?limit=50`), 200);
  const piV101 = (contentsRes.body.resources ?? []).find((r) => r['schema:name'] === VERSIONING.element.name && r['@id'] !== piV0.id);
  if (!piV101) throw new Error('Could not find created 1.0.1 draft of Principal Investigator.');
  const piV101Id = piV101['@id'];

  // ── 8 & 9. Import window showing both versions, and Study template with PI ─
  step('versioning-import-window');
  await client.waitForSearch(auth, VERSIONING.element.name, [VERSIONING.element.name]);
  await page.goto(`${designer.origin}/templates/create?folderId=${enc(folderId)}`);
  await textbox(page, 'Template name').waitFor({ state: 'visible' });
  await textbox(page, 'Template name').fill(VERSIONING.template.name);
  await textbox(page, 'Description').fill(VERSIONING.template.description);
  await button(page, 'Add field').click();
  await button(page, 'Text').click();
  await textbox(page, 'Enter field name').first().fill(VERSIONING.template.field.name);

  // Restrict search in the import picker to our Versioning Demo elements so the figure is clean
  await page.route((u) => u.hostname.startsWith('resource.') && u.pathname === '/search', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const res = await route.fetch();
    if (!res.ok()) return route.fulfill({ response: res });
    const json = await res.json();
    const resources = (json.resources ?? []).filter((r) => r['@id'] === piV0.id || r['@id'] === piV101Id);
    return route.fulfill({ response: res, json: { ...json, resources, totalCount: resources.length } });
  });

  await page.getByRole('button', { name: 'Import fields and elements', exact: true }).click();
  const importDialog = page.getByRole('dialog').last();
  await importDialog.waitFor({ state: 'visible' });
  const searchInput = importDialog.locator('#child-search, input[type="search"]').first();
  await searchInput.fill(VERSIONING.element.name);
  await button(importDialog, 'Search').click();
  await importDialog.getByText('1.0.0', { exact: false }).first().waitFor({ state: 'visible', timeout: 15_000 });
  await page.waitForTimeout(350);
  await capture('versioning-import-window');

  // Select 1.0.0 Published into Study template
  step('versioning-template-with-element');
  const row100 = importDialog.locator('tr.result-row').filter({ hasText: '1.0.0' }).first();
  await row100.click();
  await button(importDialog, 'Done').click();
  await importDialog.waitFor({ state: 'hidden' });
  const [tplResp] = await Promise.all([
    page.waitForResponse((r) => (r.request().method() === 'PUT' || r.request().method() === 'POST') && r.url().includes('/templates')),
    page.locator('#save').click(),
  ]);
  const studyTplId = (await tplResp.json())['@id'];
  await page.locator('#state').filter({ hasText: /^Saved$/ }).waitFor({ state: 'visible' });
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('versioning-template-with-element');

  // ── 10. Edit 1.0.1 draft to add Institution, publish 1.1.0, then upgrade in Study ──
  step('versioning-update-bubbling');
  await page.goto(`${designer.origin}/elements/edit/${enc(piV101Id)}`);
  await textbox(page, 'Element name').waitFor({ state: 'visible' });
  await textbox(page, 'Enter field name').nth(1).waitFor({ state: 'visible' });
  const fieldIdx = await textbox(page, 'Enter field name').count();
  await button(page, 'Add field').click();
  await button(page, 'Text').click();
  await textbox(page, 'Enter field name').nth(fieldIdx).fill(VERSIONING.element.addedField.name);
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/template-elements/')),
    page.locator('#save').click(),
  ]);
  await page.locator('#state').filter({ hasText: /^Saved$/ }).waitFor({ state: 'visible' });
  // Publish 1.1.0 so the Study template offers Upgrade to 1.1.0 on the embedded element's Version tab
  await client.publishArtifact(auth, 'template-elements', piV101Id, '1.1.0');

  // Create a 1.1.1 draft as well so we have a rich multi-version series (1.0.0, 1.1.0, 1.1.1)
  const draft111Res = client.assertOk(
    'create 1.1.1 draft',
    await client.api(auth, 'POST', '/command/create-draft-artifact', {
      '@id': piV101Id,
      newVersion: '1.1.1',
      folderId,
    }),
    200, 201,
  );
  const piV111Id = draft111Res.body['@id'];

  // Open Study template, expand embedded Principal Investigator element settings -> Version tab
  await page.goto(`${designer.origin}/templates/edit/${enc(studyTplId)}`);
  await textbox(page, 'Template name').waitFor({ state: 'visible' });
  const piSection = page.locator('.nested-header').filter({ hasText: VERSIONING.element.name }).first();
  await piSection.waitFor({ state: 'visible', timeout: 15_000 });
  const expandElem = piSection.getByRole('button', { name: /Expand element settings|Expand/i }).last();
  await expandElem.click();
  // Click the Version tab inside the nested element's settings
  const versionTab = piSection.getByRole('tab', { name: 'Version', exact: true });
  await versionTab.waitFor({ state: 'visible', timeout: 15_000 });
  await versionTab.click();
  const upgradeBtn = piSection.getByRole('button', { name: /Upgrade|Replace/i }).first();
  await upgradeBtn.waitFor({ state: 'visible', timeout: 20_000 });
  await page.waitForTimeout(400);
  await capture('versioning-update-bubbling');

  // Click Upgrade to bring 1.1.0 (with Institution field) into Study template
  step('versioning-template-updated');
  await upgradeBtn.click();
  await page.waitForTimeout(600);
  const confirmBtn = page.getByRole('dialog').last().getByRole('button', { name: /Upgrade|Replace|Confirm|Ok/i }).first();
  if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await confirmBtn.click();
  }
  await page.getByText('Institution', { exact: false }).first().waitFor({ state: 'visible', timeout: 15_000 });
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/templates/')),
    page.locator('#save').click(),
  ]);
  await page.locator('#state').filter({ hasText: /^Saved$/ }).waitFor({ state: 'visible' });
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('versioning-template-updated');

  // ── 11. Template with existing metadata instance (in-use notice / published child banner) ──
  step('versioning-element-in-use');
  // Create a metadata instance from Study template so Study is in use
  await client.createYaml(auth, 'template-instances', folderId, [
    'type: instance',
    'name: "Study metadata"',
    `isBasedOn: "${studyTplId}"`,
    'children:',
    '  studyName:',
    `    value: "${VERSIONING.template.values['Study Name']}"`,
    '',
  ].join('\n')).catch(() => {});
  // Show the Study template with the published embedded element warning banner visible
  await page.goto(`${designer.origin}/templates/edit/${enc(studyTplId)}`);
  await textbox(page, 'Template name').waitFor({ state: 'visible' });
  await page.locator('.published-warning').first().waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('versioning-element-in-use');

  // ── 12. Version History tab in Workspace Information panel ─────────────────
  step('versioning-version-history');
  await page.goto(folderUrl({ version: 'all' }));
  await page.locator(`tbody tr[data-resource-id="${piV111Id}"]`).waitFor({ state: 'visible', timeout: 15_000 });
  await setInfoPanel(true);
  await page.locator(`tbody tr[data-resource-id="${piV111Id}"] td`).nth(1).click();
  const infoPanel = page.locator('.information');
  await infoPanel.getByRole('tab', { name: 'Version', exact: true }).click();
  await infoPanel.locator('.previous-versions').waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
  await page.waitForTimeout(400);
  await capture('versioning-version-history');

  // ── 13 & 14. Latest version filter ON vs All versions ──────────────────────
  step('versioning-latest-on');
  await setInfoPanel(false);
  const versionSelect = page.getByRole('combobox', { name: 'Version', exact: true });
  await versionSelect.selectOption('latest');
  await page.waitForTimeout(700);
  await capture('versioning-latest-on');

  step('versioning-latest-off');
  await versionSelect.selectOption('all');
  await page.getByText('1.0.0', { exact: false }).first().waitFor({ state: 'visible', timeout: 15_000 });
  await page.waitForTimeout(500);
  await capture('versioning-latest-off');
});
