// Capture the User Guide "Value Constraints" screenshots against a live CEDAR 3 stack.
// Run auth.mjs with CEDAR_BASE=https://workspace.metadatacenter.orgx first.
//
// Usage:
//   node manual-run-value-constraints.mjs
//   node manual-run-value-constraints.mjs --headed --no-teardown
import { chromium } from 'playwright';
import { mkdir, copyFile, access, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { closeOnInterrupt } from './lib.mjs';

const { values } = parseArgs({
  options: {
    workspace: { type: 'string', default: 'https://workspace.metadatacenter.orgx' },
    designer: { type: 'string', default: 'https://designer.metadatacenter.orgx' },
    openview: { type: 'string', default: 'https://openview.metadatacenter.orgx' },
    resource: { type: 'string', default: 'https://resource.metadatacenter.orgx' },
    folder: { type: 'string', default: 'Value Constraints Demo' },
    headed: { type: 'boolean', default: false },
    'no-teardown': { type: 'boolean', default: false },
  },
});

const workspaceBase = new URL(values.workspace);
const designerBase = new URL(values.designer);
const openviewBase = new URL(values.openview);
const resourceBase = new URL(values.resource);
const localHost = workspaceBase.hostname.endsWith('.orgx') || workspaceBase.hostname === 'localhost';
if (localHost) process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const root = dirname(fileURLToPath(import.meta.url));
const storageState = resolve(root, `storageState.${workspaceBase.hostname}.json`);
await access(storageState).catch(() => {
  throw new Error(`No saved login for ${workspaceBase.origin}. Run auth.mjs with CEDAR_BASE=${workspaceBase.origin} first.`);
});

const runId = new Date().toISOString().replace(/[:.]/g, '-');
const staging = resolve(root, 'failures', `vc-${runId}`);
const output = resolve(root, '../docs/img/userguide');
await mkdir(staging, { recursive: true });

const enc = (s) => encodeURIComponent(s);
const YAML = 'application/yaml';

async function api(auth, method, path, body, opts = {}) {
  const headers = { Authorization: auth, ...(opts.headers ?? {}) };
  let payload;
  if (body !== undefined) {
    if (typeof body === 'string') {
      headers['Content-Type'] = opts.contentType ?? YAML;
      payload = body;
    } else {
      headers['Content-Type'] = opts.contentType ?? 'application/json';
      payload = JSON.stringify(body);
    }
  }
  const res = await fetch(`${resourceBase.origin}${path}`, { method, headers, body: payload });
  const text = await res.text();
  let json;
  try { json = text ? JSON.parse(text) : null; } catch { json = null; }
  return { status: res.status, headers: res.headers, text, body: json };
}

function assertOk(what, res, ...codes) {
  if (!codes.includes(res.status)) {
    throw new Error(`${what} failed (${res.status}): ${res.text.slice(0, 400)}`);
  }
  return res;
}

const ISSVA = 'http://purl.bioontology.org/ontology/ISSVA/';
const branchYaml = (code, label, indent, operator = null) => [
  `${indent}- type: branch`,
  `${indent}  sourceAcronym: ISSVA`,
  `${indent}  sourceName: ISSVA`,
  `${indent}  termBaseIri: ${ISSVA}${code}`,
  `${indent}  termBaseLabel: "${label}"`,
  `${indent}  termMaxDepth: 0`,
  ...(operator ? [`${indent}  operator: "${operator}"`] : []),
];
const classYaml = (code, label, indent) => [
  `${indent}- type: class`,
  `${indent}  sourceAcronym: ISSVA`,
  `${indent}  termIri: ${ISSVA}${code}`,
  `${indent}  termType: class`,
  `${indent}  termLabel: "${label}"`,
];

const browser = await chromium.launch({
  headless: !values.headed,
  handleSIGINT: false, handleSIGTERM: false, handleSIGHUP: false,
});
const interrupt = closeOnInterrupt(browser);
const context = await browser.newContext({
  storageState,
  viewport: { width: 1296, height: 824 },
  deviceScaleFactor: 2,
  colorScheme: 'light',
  ignoreHTTPSErrors: localHost,
});
const page = await context.newPage();
page.setDefaultTimeout(30_000);

// Obtain the active Bearer token and home folder ID from the authenticated Workspace session.
let auth = null;
let homeId = null;
page.on('request', (req) => {
  const h = req.headers()['authorization'];
  if (h && h.startsWith('Bearer ')) auth = h;
  const m = req.url().match(/\/folders\/([^/?]+)\/contents/);
  if (m && !homeId) homeId = decodeURIComponent(m[1]);
});
await page.goto(workspaceBase.origin);
await page.getByRole('button', { name: 'New', exact: true }).waitFor({ state: 'visible', timeout: 45_000 });
if (!auth || !homeId) throw new Error('Authenticated Workspace session did not reveal Bearer token and home folder.');

// Read home folder & clean any previous leftover demo folder with the same name.
const homeRes = assertOk('read home', await api(auth, 'GET', `/folders/${enc(homeId)}/contents?limit=200`), 200);

async function removeFolderTree(folderId) {
  const endpoint = `/folders/${enc(folderId)}/deletion`;
  const preflight = await api(auth, 'GET', endpoint);
  if (preflight.status === 404) return;
  if (preflight.status === 200 && preflight.body?.allowed && preflight.body?.token) {
    const res = await api(auth, 'POST', endpoint, { token: preflight.body.token });
    if (res.status === 200 && res.body?.status === 'completed') return;
    throw new Error(`Recursive delete failed (${res.status}): ${res.text.slice(0, 300)}`);
  }
  throw new Error(`Folder ${folderId} not eligible for recursive delete (${preflight.status}): ${preflight.text.slice(0, 300)}`);
}

for (const item of homeRes.body.resources ?? []) {
  if (item.resourceType === 'folder' && item['schema:name'] === values.folder) {
    console.log(`Cleaning existing folder ${values.folder} (${item['@id']})…`);
    await removeFolderTree(item['@id']);
  }
}

const folderRes = assertOk(
  'create demo folder',
  await api(auth, 'POST', '/folders', { folderId: homeId, 'schema:name': values.folder, 'schema:description': 'Value constraints documentation demo' }),
  201,
);
const folderId = folderRes.body['@id'];
console.log(`Created demo folder: ${folderId}`);

const images = [];
async function capture(name, target = page, extra = {}) {
  await target.evaluate(() => document.fonts.ready);
  await target.waitForTimeout(350);
  await target.screenshot({
    path: resolve(staging, `${name}.png`),
    type: 'png',
    animations: 'disabled',
    caret: 'hide',
    ...extra,
  });
  images.push(`${name}.png`);
  console.log(`Captured ${name}.png`);
}

let step = 'init';
try {
  // ── 1. Workspace New menu showing "Value constraint" ───────────────────────
  step = 'vc-new-menu';
  const folderUrl = `${workspaceBase.origin}/dashboard?${new URLSearchParams({ folderId, sort: 'name', view: 'list' })}`;
  await page.goto(folderUrl);
  await page.getByRole('link', { name: values.folder, exact: true }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'New', exact: true }).click();
  await page.locator('#button-create-value-constraint').waitFor({ state: 'visible' });
  await capture('vc-new-menu');
  await page.keyboard.press('Escape');

  // ── 2. Authoring a Text Value Constraint in CEVCD ──────────────────────────
  step = 'vc-create-text';
  await page.goto(`${designerBase.origin}/value-constraints/create?folderId=${enc(folderId)}`);
  const vcEditor = page.locator('cedar-embeddable-value-constraint-designer');
  await vcEditor.waitFor({ state: 'visible' });
  await vcEditor.locator('textarea[name="vcName"]').fill('Specimen Accession Code');
  await vcEditor.locator('textarea[name="vcDescription"]').fill('Uppercase specimen accession code beginning with SP-.');
  await vcEditor.getByRole('button', { name: 'Text', exact: true }).click();
  const textInputs = vcEditor.locator('.vc-rule-grid input[type="number"]');
  await textInputs.nth(0).fill('5');
  await textInputs.nth(1).fill('16');
  const patternInput = vcEditor.locator('.vc-rule-grid input[type="text"], .vc-rule-grid textarea').first();
  await patternInput.fill('^SP-[A-Z0-9]+$');
  const [createResp] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/value-constraints/')),
    page.locator('#save').click(),
  ]);
  const specimenCodeId = (await createResp.json())['@id'];
  await page.locator('#state').filter({ hasText: /^Saved$/ }).waitFor({ state: 'visible' });
  await capture('vc-create-text');

  // Publish Specimen Code at 1.0.0 so it can be bound in Designer
  const scGet = assertOk('get specimen code', await api(auth, 'GET', `/value-constraints/${enc(specimenCodeId)}`), 200);
  assertOk(
    'publish specimen code',
    await api(auth, 'PATCH', `/value-constraints/${enc(specimenCodeId)}/publication`, { newVersion: '1.0.0' }, { headers: { 'If-Match': scGet.headers.get('etag') } }),
    200,
  );

  // ── 3 & 4. Composed Controlled-Term VC (1.0.0 & 1.1.0) + Preview ───────────
  step = 'vc-coded-composed';
  const baseYaml = [
    'type: value-constraint',
    'name: "Capillary Malformations"',
    'description: "Capillary malformation branch of the ISSVA classification."',
    'datatype: iri',
    'values:',
    ...branchYaml('ISSVA_036', 'Capillary malformation', '  '),
    '',
  ].join('\n');
  const baseDraft = assertOk('create base VC', await api(auth, 'POST', `/value-constraints?folder_id=${enc(folderId)}`, baseYaml, { contentType: YAML }), 201);
  const baseId = baseDraft.body['@id'];
  assertOk(
    'publish base VC',
    await api(auth, 'PATCH', `/value-constraints/${enc(baseId)}/publication`, { newVersion: '1.0.0' }, { headers: { 'If-Match': baseDraft.headers.get('etag') } }),
    200,
  );

  const composedV1Yaml = [
    'type: value-constraint',
    'name: "Vascular Anomaly Classification"',
    'description: "Combines Capillary Malformations with the intersection of two overlapping ISSVA branches, excluding two terms."',
    'datatype: iri',
    'values:',
    '  - type: reference',
    `    id: "${baseId}"`,
    '    version: 1.0.0',
    '  - type: intersection',
    '    of:',
    ...branchYaml('ISSVA_135', 'Simple vascular malformation', '      '),
    ...branchYaml('ISSVA_143', 'Vascular anomaly of major named vessel', '      '),
    'exclude:',
    ...classYaml('ISSVA_103', 'Nevus simplex', '  '),
    ...classYaml('ISSVA_138', 'Sporadic arteriovenous fistula', '  '),
    '',
  ].join('\n');
  const compV1Draft = assertOk('create composed v1', await api(auth, 'POST', `/value-constraints?folder_id=${enc(folderId)}`, composedV1Yaml, { contentType: YAML }), 201);
  const compV1Id = compV1Draft.body['@id'];

  // Capture the editable draft's composition and Exclude section before publishing,
  // clipped tightly around the composition and Exclude card area to avoid empty search-pane whitespace.
  step = 'vc-exclude-draft';
  await page.goto(`${designerBase.origin}/value-constraints/edit/${enc(compV1Id)}`);
  await vcEditor.waitFor({ state: 'visible' });
  const excludeSection = vcEditor.locator('details.vc-exclude');
  const compositionSection = vcEditor.locator('.vc-composition');
  await excludeSection.waitFor({ state: 'visible' });
  await vcEditor.getByText('Capillary Malformations').first().waitFor({ state: 'visible' });
  await excludeSection.getByText('Nevus simplex').first().waitFor({ state: 'visible' });
  await excludeSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const [panelBox, compBox, excludeBox] = await Promise.all([
    vcEditor.locator('.vc-panel').boundingBox(),
    compositionSection.boundingBox(),
    excludeSection.boundingBox(),
  ]);
  if (panelBox && compBox && excludeBox) {
    const padX = 20;
    const padTop = 20;
    const padBottom = 24;
    const clipX = Math.max(0, Math.floor(panelBox.x - padX));
    const clipY = Math.max(0, Math.floor(compBox.y - padTop));
    const clipRight = Math.min(1296, Math.ceil(panelBox.x + panelBox.width + padX));
    const clipBottom = Math.min(824, Math.ceil(excludeBox.y + excludeBox.height + padBottom));
    await capture('vc-exclude-draft', page, {
      clip: {
        x: clipX,
        y: clipY,
        width: Math.max(1, clipRight - clipX),
        height: Math.max(1, clipBottom - clipY),
      },
    });
  } else {
    await capture('vc-exclude-draft');
  }

  assertOk(
    'publish composed v1',
    await api(auth, 'PATCH', `/value-constraints/${enc(compV1Id)}/publication`, { newVersion: '1.0.0' }, { headers: { 'If-Match': compV1Draft.headers.get('etag') } }),
    200,
  );

  step = 'vc-coded-composed';
  await page.goto(`${designerBase.origin}/value-constraints/edit/${enc(compV1Id)}`);
  await vcEditor.waitFor({ state: 'visible' });
  await page.locator('#create-version').waitFor({ state: 'visible' });
  await vcEditor.locator('.vc-composition--readonly').getByText('Capillary Malformations').first().waitFor({ state: 'visible' });
  await capture('vc-coded-composed');

  step = 'vc-preview-terms';
  await vcEditor.locator('#vc-tab-preview').click();
  await vcEditor.locator('.vc-term-table tbody tr').first().waitFor({ state: 'visible' });
  await capture('vc-preview-terms');

  // ── 5. Create 1.1.0 revision & Capture Compare Versions semantic diff ──────
  step = 'vc-compare-versions';
  const nextDraftRes = assertOk(
    'create successor draft',
    await api(auth, 'POST', '/command/create-draft-artifact', {
      '@id': compV1Id,
      newVersion: '1.1.0',
      folderId,
    }),
    200, 201,
  );
  const compV2Id = nextDraftRes.body['@id'];
  // Update v2: remove Nevus simplex exclusion (so Nevus simplex is Added) and exclude Arteriovenous fistula (Removed)
  const v2Read = assertOk('read v2 draft', await api(auth, 'GET', `/value-constraints/${enc(compV2Id)}`), 200);
  const v2Body = structuredClone(v2Read.body);
  v2Body['schema:description'] = 'Adds Nevus simplex back into scope and excludes Arteriovenous fistula.';
  v2Body._valueConstraints.exclude = [
    {
      type: 'class',
      sourceAcronym: 'ISSVA',
      termIri: `${ISSVA}ISSVA_138`,
      termType: 'class',
      termLabel: 'Sporadic arteriovenous fistula',
    },
    {
      type: 'class',
      sourceAcronym: 'ISSVA',
      termIri: `${ISSVA}ISSVA_019`,
      termType: 'class',
      termLabel: 'Arteriovenous fistula',
    },
  ];
  const v2Put = assertOk(
    'update v2 draft',
    await api(auth, 'PUT', `/value-constraints/${enc(compV2Id)}`, v2Body, { headers: { 'If-Match': v2Read.headers.get('etag') } }),
    200,
  );
  assertOk(
    'publish v2',
    await api(auth, 'PATCH', `/value-constraints/${enc(compV2Id)}/publication`, { newVersion: '1.1.0' }, { headers: { 'If-Match': v2Put.headers.get('etag') } }),
    200,
  );

  // Open v2 in CEVCD and open its Version tab semantic comparison
  await page.goto(`${designerBase.origin}/value-constraints/edit/${enc(compV2Id)}`);
  await vcEditor.waitFor({ state: 'visible' });
  await page.locator('#create-version').waitFor({ state: 'visible' });
  await vcEditor.getByRole('tab', { name: 'Version', exact: true }).click();
  const compareBtn = vcEditor.getByRole('button', { name: 'Compare with previous version', exact: true });
  await compareBtn.waitFor({ state: 'visible' });
  await compareBtn.click();
  await vcEditor.getByText(/Added/i).first().waitFor({ state: 'visible', timeout: 20_000 });
  // Expand Added and Removed <details> sections so the changed terms are visible
  for (const label of ['Added', 'Removed']) {
    const summary = vcEditor.locator('details:not([open]) > summary').filter({ hasText: new RegExp(`\\b${label}\\b`, 'i') }).first();
    if (await summary.isVisible().catch(() => false)) {
      await summary.click();
    }
  }
  await vcEditor.getByText('Nevus simplex').first().waitFor({ state: 'visible', timeout: 10_000 });
  await capture('vc-compare-versions');

  // Helper to search and bind an exact published value constraint in the CED picker dialog.
  async function searchAndFindInPicker(dialog, query, exactName) {
    const searchBox = dialog.getByRole('searchbox').or(dialog.locator('input[type="search"], input[type="text"]')).first();
    for (let attempt = 0; attempt < 6; attempt++) {
      await searchBox.fill('');
      await page.waitForTimeout(250);
      await searchBox.fill(query);
      const item = dialog.locator('li, [role="listitem"], .vc-picker-item, .result-item, article, div')
        .filter({ has: page.getByText(exactName, { exact: true }) })
        .filter({ has: page.getByRole('button', { name: 'Bind', exact: true }) })
        .last();
      if (await item.waitFor({ state: 'visible', timeout: 3500 }).then(() => true).catch(() => false)) {
        return item;
      }
      await page.waitForTimeout(1000);
    }
    throw new Error(`Published value constraint "${exactName}" did not appear in picker.`);
  }

  // ── 6 & 7. Bind fields in Template Designer (Picker + Bound Field Card) ────
  step = 'vc-designer-bind-picker';
  await page.goto(`${designerBase.origin}/templates/create?folderId=${enc(folderId)}`);
  await page.getByRole('textbox', { name: 'Template name', exact: true }).waitFor({ state: 'visible' });
  await page.getByRole('textbox', { name: 'Template name', exact: true }).fill('Clinical Specimen');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Specimen metadata using reusable published value constraints.');

  // Add Text field "Specimen Code"
  await page.getByRole('button', { name: 'Add field', exact: true }).click();
  await page.getByRole('button', { name: 'Text', exact: true }).click();
  await page.getByRole('textbox', { name: 'Enter field name', exact: true }).first().fill('Specimen Code');
  const expandBtn = page.getByRole('button', { name: 'Expand field settings', exact: true }).first();
  if (await expandBtn.isVisible().catch(() => false)) await expandBtn.click();
  await page.getByRole('tab', { name: 'Constraint', exact: true }).click();
  await page.getByRole('button', { name: /Use published value constraint/i }).click();
  const dialog = page.getByRole('dialog').last();
  await dialog.waitFor({ state: 'visible' });
  const scPickerItem = await searchAndFindInPicker(dialog, 'Specimen Accession Code', 'Specimen Accession Code');
  await capture('vc-designer-bind-picker');

  step = 'vc-designer-bound-field';
  await scPickerItem.getByRole('button', { name: 'Bind', exact: true }).click();
  const bindingCard = page.locator('[data-setting="valueConstraintBinding"]');
  await bindingCard.waitFor({ state: 'visible' });
  await bindingCard.getByText('Specimen Accession Code').first().waitFor({ state: 'visible' });
  const [tplCreateResp] = await Promise.all([
    page.waitForResponse((r) => (r.request().method() === 'PUT' || r.request().method() === 'POST') && r.url().includes('/templates')),
    page.locator('#save').click(),
  ]);
  const templateId = (await tplCreateResp.json())['@id'];
  await page.locator('#state').filter({ hasText: /^Saved$/ }).waitFor({ state: 'visible' });
  await capture('vc-designer-bound-field');

  // Add a second field: Controlled Terms bound to Capillary Malformations (1.0.0)
  await page.getByRole('button', { name: 'Add field', exact: true }).click();
  await page.getByRole('button', { name: 'Controlled Terms', exact: true }).click();
  await page.getByRole('textbox', { name: 'Enter field name', exact: true }).nth(1).fill('Vascular Anomaly');
  const vaGroup = page.getByRole('group', { name: 'Vascular Anomaly', exact: true });
  const expand2 = vaGroup.getByRole('button', { name: 'Expand field settings', exact: true });
  if (await expand2.isVisible().catch(() => false)) await expand2.click();
  await vaGroup.getByRole('tab', { name: 'Constraint', exact: true }).click();
  await vaGroup.getByRole('button', { name: /Use published value constraint/i }).click();
  const dialog2 = page.getByRole('dialog').last();
  await dialog2.waitFor({ state: 'visible' });
  const vaPickerItem = await searchAndFindInPicker(dialog2, 'Capillary Malformations', 'Capillary Malformations');
  await vaPickerItem.getByRole('button', { name: 'Bind', exact: true }).click();
  await vaGroup.locator('[data-setting="valueConstraintBinding"]').waitFor({ state: 'visible' });
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().includes('/templates/')),
    page.locator('#save').click(),
  ]);
  await page.locator('#state').filter({ hasText: /^Saved$/ }).waitFor({ state: 'visible' });

  // ── 8. Workspace listing + Details panel showing Value Constraint & Used by ─
  step = 'vc-workspace-listing';
  await page.goto(folderUrl);
  const scRow = page.locator(`tbody tr[data-resource-id="${specimenCodeId}"]`);
  await scRow.waitFor({ state: 'visible' });
  await scRow.locator('td').nth(1).click();
  const infoPanel = page.locator('.information');
  await infoPanel.filter({ hasText: 'Specimen Accession Code' }).waitFor({ state: 'visible' });
  await infoPanel.locator('.vc-references').waitFor({ state: 'visible' });
  await capture('vc-workspace-listing');

  // ── 9. Metadata Editor enforcing bound constraints ─────────────────────────
  step = 'vc-metadata-editor';
  const tplRow = page.locator(`tbody tr[data-resource-id="${templateId}"]`);
  await tplRow.getByRole('button', { name: 'Actions for Clinical Specimen', exact: true }).click();
  await page.getByRole('button', { name: 'Populate', exact: true }).click();
  const cee = page.locator('cedar-embeddable-editor');
  await cee.waitFor({ state: 'visible' });
  const codeInput = cee.getByLabel('Specimen Code', { exact: true });
  await codeInput.waitFor({ state: 'visible' });
  await codeInput.fill('SP-2026A');
  const anomalyInput = cee.getByLabel('Vascular Anomaly', { exact: true });
  await anomalyInput.click();
  await anomalyInput.fill('Nevus');
  // Select Nevus simplex from autocomplete results
  const option = cee.getByRole('option', { name: /Nevus simplex/i }).or(page.getByRole('option', { name: /Nevus simplex/i })).first();
  if (await option.isVisible({ timeout: 8000 }).catch(() => false)) {
    await option.click();
  }
  await page.waitForTimeout(400);
  await capture('vc-metadata-editor');

  // ── 10. OpenView public page for published value constraint ────────────────
  step = 'vc-openview';
  const detailsRes = assertOk('get v2 details', await api(auth, 'GET', `/value-constraints/${enc(compV2Id)}/details`), 200);
  assertOk(
    'enable openview on v2',
    await api(auth, 'PATCH', `/value-constraints/${enc(compV2Id)}`, { isOpen: true }, {
      contentType: 'application/merge-patch+json',
      headers: { 'If-Match': detailsRes.headers.get('etag') },
    }),
    200,
  );
  await page.goto(`${openviewBase.origin}/value-constraints/${enc(compV2Id)}`);
  await page.locator('app-artifact-heading h1').filter({ hasText: 'Vascular Anomaly Classification' }).waitFor({ state: 'visible' });
  await page.locator('.vc-datatype-badge').waitFor({ state: 'visible' });
  await capture('vc-openview');

  if (images.length !== 11) throw new Error(`Expected 11 screenshots, got ${images.length}`);
  await mkdir(output, { recursive: true });
  for (const name of images) await copyFile(resolve(staging, name), resolve(output, name));
  console.log(`All 11 screenshots copied to ${output}`);
} catch (error) {
  if (interrupt.signal) {
    console.error(`Stopped by ${interrupt.signal} at step "${step}"`);
  } else {
    await page.screenshot({ path: resolve(staging, 'FAILED.png') }).catch(() => {});
    await page.locator('body').ariaSnapshot().then((s) => writeFile(resolve(staging, 'FAILED.aria.yml'), s)).catch(() => {});
    console.error(`Failed at step "${step}"; diagnostics saved in ${staging}`);
    console.error(error);
  }
  process.exitCode = interrupt.exitCode || 1;
} finally {
  await browser.close().catch(() => {});
  if (!values['no-teardown']) {
    console.log(`Cleaning up demo folder ${values.folder}…`);
    await removeFolderTree(folderId).catch((e) => {
      console.error(`Teardown failed, and "${values.folder}" is left behind. The next run removes it.`, e.message);
      process.exitCode ||= 1;
    });
  }
}
