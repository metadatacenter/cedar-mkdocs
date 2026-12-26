// Generates User Guide "Building Basic Templates" screenshots against CEDAR
// Workspace and Template Designer (CED):
//   template-designer.png, field-palette.png, field-values-tab.png,
//   controlled-term-picker.png, field-designer.png, element-designer.png,
//   import-window.png, import-window-search.png
//
// Usage:
//   node manual-run-building.mjs
//   node manual-run-building.mjs --headed --no-teardown
import { runWorkspaceCapture, enc } from './workspace-lib.mjs';

await runWorkspaceCapture({
  name: 'userguide-building',
  viewport: { width: 1296, height: 860 },
}, async ({
  page, auth, homeId, designer, client, capture, step, onCleanup,
}) => {
  const folderId = await client.createCleanFolder(auth, homeId, 'Building Guide Demo', 'Demo folder for template-building screenshots');
  onCleanup(() => client.removeFolderTree(auth, folderId));

  // Create reusable Address element and Address Line field so searching "Address"
  // in the import dialog shows both an element and a field.
  step('seed-reusable');
  const addrElem = await client.createYaml(auth, 'template-elements', folderId, [
    'type: element',
    'name: "Address"',
    'description: "Postal mailing address with street, city, and country."',
    'children:',
    '  - key: "street"',
    '    type: text-field',
    '    name: "Street"',
    '  - key: "city"',
    '    type: text-field',
    '    name: "City"',
    '',
  ].join('\n'));
  const addrField = await client.createYaml(auth, 'template-fields', folderId, [
    'type: text-field',
    'name: "Address Line"',
    'description: "Single line of a street address."',
    '',
  ].join('\n'));
  const addrIds = new Set([addrElem.id, addrField.id]);
  await client.waitForSearch(auth, 'Address', ['Address', 'Address Line']);

  // ── 1. Empty Template Designer ─────────────────────────────────────────────
  step('template-designer');
  await page.goto(`${designer.origin}/templates/create?folderId=${enc(folderId)}`);
  await page.getByRole('textbox', { name: 'Template name', exact: true }).waitFor({ state: 'visible' });
  await page.getByRole('textbox', { name: 'Template name', exact: true }).fill('Study');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('A basic template describing a research study');
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('template-designer');

  // ── 2. Field Palette / Add field chooser ───────────────────────────────────
  step('field-palette');
  await page.getByRole('button', { name: 'Add field', exact: true }).click();
  await page.getByRole('button', { name: 'ORCID', exact: true }).waitFor({ state: 'visible' });
  await capture('field-palette');

  // ── 3. Controlled Terms field Constraint tab ───────────────────────────────
  step('field-values-tab');
  await page.getByRole('button', { name: 'Controlled Terms', exact: true }).click();
  await page.getByRole('textbox', { name: 'Enter field name', exact: true }).first().fill('Disease');
  const expandBtn = page.getByRole('button', { name: 'Expand field settings', exact: true }).first();
  if (await expandBtn.isVisible().catch(() => false)) await expandBtn.click();
  await page.getByRole('tab', { name: /^Constraint/i }).first().click();
  const editConstraintsBtn = page.getByRole('button', { name: /Select controlled-term constraints|Edit controlled-term constraints/i }).first();
  await editConstraintsBtn.waitFor({ state: 'visible' });
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('field-values-tab');

  // ── 4. Controlled-Term Picker dialog ───────────────────────────────────────
  step('controlled-term-picker');
  await editConstraintsBtn.click();
  const picker = page.getByRole('dialog', { name: 'Controlled-term constraints', exact: true });
  await picker.waitFor({ state: 'visible' });
  await picker.locator('.working').waitFor({ state: 'hidden' }).catch(() => {});
  await picker.getByRole('button', { name: /^disease in /i }).first().waitFor({ state: 'visible', timeout: 25_000 }).catch(() => {});
  await picker.locator('.working').waitFor({ state: 'hidden' }).catch(() => {});
  await capture('controlled-term-picker');
  await page.getByRole('button', { name: 'Cancel', exact: true }).last().click().catch(() => page.keyboard.press('Escape'));
  await picker.waitFor({ state: 'hidden' }).catch(() => {});

  // ── 5 & 6. Import fields and elements window (initial + search "Address") ──
  step('import-window');
  const collapseBtn = page.getByRole('button', { name: 'Collapse field settings', exact: true }).first();
  if (await collapseBtn.isVisible().catch(() => false)) await collapseBtn.click();
  await page.getByRole('button', { name: 'Import fields and elements', exact: true }).click();
  const importDialog = page.getByRole('dialog').last();
  await importDialog.waitFor({ state: 'visible' });
  await page.waitForTimeout(400);
  await capture('import-window');

  step('import-window-search');
  await page.route((u) => u.hostname.startsWith('resource.') && u.pathname === '/search', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const res = await route.fetch();
    if (!res.ok()) return route.fulfill({ response: res });
    const json = await res.json();
    const mine = (json.resources ?? []).filter((r) => addrIds.has(r['@id']));
    const others = (json.resources ?? []).filter((r) => !addrIds.has(r['@id'])).slice(0, 8);
    const resources = [...mine, ...others];
    return route.fulfill({ response: res, json: { ...json, resources, totalCount: resources.length } });
  });
  const searchInput = importDialog.locator('#child-search, input[type="search"]').first();
  await searchInput.fill('Address');
  await importDialog.getByRole('button', { name: 'Search', exact: true }).click();
  await importDialog.locator('tr.result-row').first().waitFor({ state: 'visible', timeout: 15_000 });
  await page.waitForTimeout(350);
  await capture('import-window-search');
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await importDialog.getByRole('button', { name: 'Cancel', exact: true }).click().catch(() => page.keyboard.press('Escape'));

  // ── 7. Stand-alone Field Designer ──────────────────────────────────────────
  step('field-designer');
  page.once('dialog', (d) => d.accept().catch(() => {}));
  await page.goto(`${designer.origin}/fields/create?folderId=${enc(folderId)}`);
  await page.getByRole('button', { name: 'Text', exact: true }).waitFor({ state: 'visible', timeout: 25_000 });
  await page.getByRole('button', { name: 'Text', exact: true }).click();
  await page.getByRole('textbox', { name: /Field name|Enter field name/i }).first().waitFor({ state: 'visible', timeout: 25_000 });
  await page.getByRole('textbox', { name: /Field name|Enter field name/i }).first().fill('Sample Identifier');
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(400);
  await capture('field-designer');

  // ── 8. Element Designer ────────────────────────────────────────────────────
  step('element-designer');
  page.once('dialog', (d) => d.accept().catch(() => {}));
  await page.goto(`${designer.origin}/elements/create?folderId=${enc(folderId)}`);
  await page.getByRole('textbox', { name: 'Element name', exact: true }).waitFor({ state: 'visible', timeout: 25_000 });
  await page.getByRole('textbox', { name: 'Element name', exact: true }).fill('Sample Location');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Geographic origin of the sample');
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(300);
  await capture('element-designer');
});
