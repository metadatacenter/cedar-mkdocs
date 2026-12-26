// Generates User Guide "Working with CDEs" and "CEDAR for caDSR Users" screenshots
// into docs/img/userguide/cadsr/ against CEDAR Workspace, Template Designer (CED),
// and Metadata Editor (CEE):
//   category-leaf-node.png, element-search-dialog.png, add-cde-to-template.png,
//   metadata-editor-view.png, cde-options.png, cde-values-link.png,
//   cde-options-multi.png, element-with-cdes.png
//
// Usage:
//   CEDAR_ADMIN_USER_API_KEY=... node manual-run-cadsr.mjs
//   node manual-run-cadsr.mjs --headed --no-teardown
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CADSR } from './config.mjs';
import { runWorkspaceCapture, USERGUIDE_IMG_DIR, enc } from './workspace-lib.mjs';

const FIXTURES = resolve(dirname(fileURLToPath(import.meta.url)), 'cadsr');
const OUT_DIR = resolve(USERGUIDE_IMG_DIR, 'cadsr');
const button = (scope, name) => scope.getByRole('button', { name, exact: true });
const textbox = (scope, name) => scope.getByRole('textbox', { name, exact: true });

await runWorkspaceCapture({
  name: 'userguide-cadsr',
  viewport: { width: 1296, height: 920 },
  outputDir: OUT_DIR,
}, async ({
  page, auth, homeId, workspace, designer, client, capture, step, onCleanup,
}) => {
  const folderId = await client.createCleanFolder(auth, homeId, CADSR.folderName, 'caDSR CDE documentation demo');
  onCleanup(() => client.removeFolderTree(auth, folderId));

  // ── 1. Seed the 5 caDSR CDEs and their published value constraints ─────────
  step('seed-cdes');
  const vcFolderId = await client.createSubfolder(auth, folderId, 'caDSR Value Constraints');
  const fieldsFolderId = await client.createSubfolder(auth, folderId, 'caDSR CDE Fields');

  const cdeIds = [];
  for (const [key, entry] of Object.entries(CADSR.cdes)) {
    const { constraint, field } = JSON.parse(await readFile(resolve(FIXTURES, entry.file), 'utf8'));
    const vcVersion = constraint['pav:version'];
    const vcDraft = { ...constraint, 'pav:version': '0.0.1', 'bibo:status': 'bibo:draft' };
    const vcCreated = await client.createJson(auth, 'value-constraints', vcFolderId, vcDraft);
    await client.publishArtifact(auth, 'value-constraints', vcCreated.id, vcVersion);

    const fVersion = field['pav:version'];
    const fDraft = {
      ...field,
      'pav:version': '0.0.1',
      'bibo:status': 'bibo:draft',
      _valueConstraintRef: { id: vcCreated.id, version: vcVersion },
    };
    const fCreated = await client.createJson(auth, 'template-fields', fieldsFolderId, fDraft);
    await client.publishArtifact(auth, 'template-fields', fCreated.id, fVersion);
    cdeIds.push(fCreated.id);
    console.log(`  + seeded ${key}: ${entry.name} (${fVersion})`);
  }

  // ── 2. Category hierarchy in Workspace Categories page ─────────────────────
  step('category-leaf-node');
  const adminKey = process.env.CEDAR_ADMIN_USER_API_KEY;
  const addedCategories = [];
  if (adminKey) {
    const adminAuth = `apiKey ${adminKey}`;
    const treeRes = client.assertOk('read categories', await client.api(adminAuth, 'GET', '/categories/tree'), 200);
    const ensure = async (parent, name) => {
      parent.children ??= [];
      let cat = parent.children.find((c) => c['schema:name'] === name);
      if (!cat) {
        const created = client.assertOk(
          `add category ${name}`,
          await client.api(adminAuth, 'POST', '/categories', {
            'schema:name': name,
            'schema:description': name,
            parentCategoryId: parent['@id'],
          }),
          201,
        );
        cat = created.body;
        addedCategories.push(cat['@id']);
        parent.children.push(cat);
      }
      return cat;
    };
    let node = treeRes.body;
    for (const name of CADSR.categories.path) {
      node = await ensure(node, name);
      for (const sibling of CADSR.categories.siblings[name] ?? []) {
        await ensure(node, sibling);
      }
    }
    for (const artifactId of cdeIds) {
      client.assertOk(
        'attach category',
        await client.api(adminAuth, 'POST', '/command/attach-categories', {
          artifactId,
          categoryIds: [node['@id']],
        }),
        200,
      );
    }
    onCleanup(async () => {
      // Categories must be deleted after the folder containing the CDEs is deleted
      for (const catId of [...addedCategories].reverse()) {
        const cur = await client.api(adminAuth, 'GET', `/categories/${enc(catId)}`);
        if (cur.status === 200) {
          await client.api(adminAuth, 'DELETE', `/categories/${enc(catId)}`, undefined, {
            headers: { 'If-Match': cur.headers.get('etag') ?? '*' },
          });
        }
      }
    });
  }

  await page.goto(`${workspace.origin}/categories`);
  await page.getByRole('treeitem', { name: 'CDE', exact: true }).waitFor({ state: 'visible', timeout: 20_000 });
  for (const name of CADSR.categories.path.slice(0, -1)) {
    const item = page.getByRole('treeitem', { name, exact: true }).first();
    await item.waitFor({ state: 'visible', timeout: 10_000 });
    const expanded = await item.getAttribute('aria-expanded');
    if (expanded !== 'true') {
      await item.locator('.toggle').click();
      await page.waitForTimeout(250);
    }
  }
  const leaf = page.getByRole('treeitem', { name: CADSR.categories.path.at(-1), exact: true }).first();
  if (await leaf.isVisible().catch(() => false)) {
    await leaf.click();
    await page.waitForTimeout(350);
  }
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('category-leaf-node');

  // Wait for our seeded CDEs to appear in OpenSearch
  await client.waitForSearch(auth, CADSR.cdes.patientId.id, [CADSR.cdes.patientId.name]);

  // Filter /search results in the Designer child picker to only our seeded CDEs
  await page.route((u) => u.hostname.startsWith('resource.') && u.pathname === '/search', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const res = await route.fetch();
    if (!res.ok()) return route.fulfill({ response: res });
    const json = await res.json();
    const resources = (json.resources ?? []).filter((r) => cdeIds.includes(r['@id']));
    return route.fulfill({ response: res, json: { ...json, resources, totalCount: resources.length } });
  });

  async function importCde(cde, query = cde.id, captureDialogName = null) {
    await page.getByRole('button', { name: 'Import fields and elements', exact: true }).click();
    const dialog = page.getByRole('dialog').last();
    await dialog.waitFor({ state: 'visible' });
    const input = dialog.locator('#child-search, input[type="search"]').first();
    for (let attempt = 0; attempt < 5; attempt++) {
      await input.fill(query);
      await button(dialog, 'Search').click();
      const row = dialog.locator('tr.result-row').filter({ hasText: cde.name }).first();
      if (await row.waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false)) {
        await row.click();
        await page.waitForTimeout(350);
        if (captureDialogName) await capture(captureDialogName);
        await button(dialog, 'Done').click();
        await dialog.waitFor({ state: 'hidden' });
        await page.waitForTimeout(500);
        return;
      }
      await page.waitForTimeout(1000);
    }
    throw new Error(`Import dialog never found CDE "${cde.name}"`);
  }

  // ── 3–7. Template with CDEs: search, add, options, constraint link, required/multi, form ──
  step('template-with-cdes');
  await page.goto(`${designer.origin}/templates/create?folderId=${enc(folderId)}`);
  await textbox(page, 'Template name').waitFor({ state: 'visible' });
  await textbox(page, 'Template name').fill(CADSR.template.name);
  await textbox(page, 'Description').fill(CADSR.template.description);

  await importCde(CADSR.cdes.patientId, CADSR.cdes.patientId.id, 'element-search-dialog');
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('add-cde-to-template');

  // Expand Patient Identifier (2003301) -> Configuration tab (options / alternate labels)
  step('cde-options');
  const firstCard = page.locator('app-field-card').first();
  const expand1 = firstCard.getByRole('button', { name: 'Expand field settings', exact: true });
  if (await expand1.isVisible().catch(() => false)) await expand1.click();
  await firstCard.getByRole('tab', { name: 'Configuration', exact: true }).click();
  await page.waitForTimeout(350);
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('cde-options');
  const collapse1 = firstCard.getByRole('button', { name: 'Collapse field settings', exact: true });
  if (await collapse1.isVisible().catch(() => false)) await collapse1.click();

  // Add Patient Vital Status (5) -> Constraint tab (bound Value Constraint card)
  step('cde-values-link');
  await importCde(CADSR.cdes.vitalStatus, CADSR.cdes.vitalStatus.name);
  const secondCard = page.locator('app-field-card').nth(1);
  const expand2 = secondCard.getByRole('button', { name: 'Expand field settings', exact: true });
  if (await expand2.isVisible().catch(() => false)) await expand2.click();
  await secondCard.getByRole('tab', { name: /^Constraint/i }).first().click();
  await secondCard.locator('[data-setting="valueConstraintBinding"]').waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {});
  await page.waitForTimeout(350);
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('cde-values-link');

  // Switch to Configuration tab on Patient Vital Status -> set Required + Allow multiple
  step('cde-options-multi');
  await secondCard.getByRole('tab', { name: 'Configuration', exact: true }).click();
  await secondCard.locator('select[name="requirement"]').selectOption('required');
  await secondCard.getByRole('checkbox', { name: 'Allow multiple', exact: true }).check();
  await page.waitForTimeout(350);
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('cde-options-multi');
  // The form picture shows the CDE as an ordinary optional question.
  await secondCard.getByRole('checkbox', { name: 'Allow multiple', exact: true }).uncheck();
  await secondCard.locator('select[name="requirement"]').selectOption('optional');

  // Save template and open in Metadata Editor (CEE) showing permitted answers dropdown
  step('metadata-editor-view');
  const [tplResp] = await Promise.all([
    page.waitForResponse((r) => (r.request().method() === 'PUT' || r.request().method() === 'POST') && r.url().includes('/templates')),
    page.locator('#save').click(),
  ]);
  const tplId = (await tplResp.json())['@id'];
  await page.locator('#state').filter({ hasText: /^Saved$/ }).waitFor({ state: 'visible' });

  await page.goto(`${workspace.origin}/instances/create/${enc(tplId)}?folderId=${enc(folderId)}`);
  const cee = page.locator('cedar-embeddable-editor');
  await cee.waitFor({ state: 'visible' });
  const combo = cee.getByRole('combobox').first();
  await combo.waitFor({ state: 'visible', timeout: 25_000 });
  await combo.click();
  await page.getByRole('option').first().waitFor({ state: 'visible', timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(450);
  await capture('metadata-editor-view');

  // ── 8. Element Designer holding all 5 caDSR CDEs ───────────────────────────
  step('element-with-cdes');
  page.once('dialog', (d) => d.accept().catch(() => {}));
  await page.goto(`${designer.origin}/elements/create?folderId=${enc(folderId)}`);
  await textbox(page, 'Element name').waitFor({ state: 'visible' });
  await textbox(page, 'Element name').fill(CADSR.element.name);
  await textbox(page, 'Description').fill(CADSR.element.description);
  for (const cde of Object.values(CADSR.cdes)) {
    await importCde(cde, cde.name);
  }
  await page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); });
  await page.waitForTimeout(400);
  await capture('element-with-cdes');
});
