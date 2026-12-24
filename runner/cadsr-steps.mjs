// Steps for the caDSR page of the user guide (manual-run-cadsr.mjs). They load the page's public
// CDEs and form, insert the CDEs through the import window as the page describes, and capture the
// field card in each state the page explains. The figures show one part of the window, so they are
// clipped to it rather than taken full-frame, and land in docs/img/userguide/cadsr/.
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { BASE, CADSR, USERGUIDE_IMG_DIR } from './config.mjs';
import { enc, gotoFolder, openDesigner } from './lib.mjs';

const FIXTURES = resolve(dirname(fileURLToPath(import.meta.url)), 'cadsr');
const IMG = resolve(USERGUIDE_IMG_DIR, 'cadsr');
const FINDER_OPEN = '[ng-click*="showFinderModal"]';

// ── content ───────────────────────────────────────────────────────────────
// CEDAR starts every new artifact as draft 0.0.1, so each record is created that way and then
// published at the version caDSR gives it. The requests carry the signed-in page's own token.
//
// Older caDSR fields take their answers from the CADSR-VS catalog, and a server without that file
// refuses to index them. A local stack has no copy and nothing regenerates it. The run therefore
// stores each record without those value sets, and puts them back in the answer when a designer
// reads the record, so the cards show the constraints caDSR publishes.
const CATALOG = 'CADSR-VS';
const fields = record => [record, ...Object.values(record.properties ?? {})]
  .filter(node => node?._valueConstraints?.valueSets);

function withoutCatalog(record) {
  const copy = structuredClone(record);
  for (const { _valueConstraints: constraints } of fields(copy)) {
    constraints.valueSets = constraints.valueSets.filter(set => set.vsCollection !== CATALOG);
  }
  return copy;
}

function withCatalog(stored, record) {
  if (record._valueConstraints) stored._valueConstraints = record._valueConstraints;
  for (const [key, child] of Object.entries(record.properties ?? {})) {
    if (child?._valueConstraints) stored.properties[key]._valueConstraints = child._valueConstraints;
  }
  return stored;
}

export async function seed(page, folderId) {
  let session = null;
  const watch = request => {
    const token = request.headers().authorization;
    if (token && new URL(request.url()).hostname.startsWith('resource.')) {
      session = { token, origin: new URL(request.url()).origin };
    }
  };
  page.on('request', watch);
  await gotoFolder(page, folderId);
  await page.waitForTimeout(800);
  page.off('request', watch);
  if (!session) throw new Error('the dashboard made no request to the resource server');

  const send = async (method, path, data, expected, headers = {}) => {
    const response = await page.request.fetch(`${session.origin}${path}`, {
      method, data, headers: { Authorization: session.token, 'Content-Type': 'application/json', ...headers },
    });
    if (response.status() !== expected) {
      throw new Error(`${method} ${path.split('?')[0]} answered ${response.status()}: ${(await response.text()).slice(0, 300)}`);
    }
    return response.json();
  };
  const publish = async (collection, { file, version }) => {
    const record = JSON.parse(await readFile(resolve(FIXTURES, file), 'utf8'));
    const draft = { ...withoutCatalog(record), 'pav:version': '0.0.1', 'bibo:status': 'bibo:draft' };
    const created = await send('POST', `/${collection}?folder_id=${enc(folderId)}`, draft, 201);
    await send('PATCH', `/${collection}/${enc(created['@id'])}/publication`, { newVersion: version }, 200, { 'If-Match': '*' });
    await page.route(url => url.pathname.endsWith(`/${collection}/${enc(created['@id'])}`), async route => {
      if (route.request().method() !== 'GET') return route.continue();
      const response = await route.fetch();
      return route.fulfill({ response, json: withCatalog(await response.json(), record) });
    });
    console.log(`  ＋ ${record['schema:name']} ${version}`);
    return created['@id'];
  };
  for (const cde of Object.values(CADSR.cdes)) await publish('template-fields', cde);
  return { formId: await publish('templates', CADSR.form) };
}

// ── helpers ───────────────────────────────────────────────────────────────
// The card of one field, found by the public identifier its header shows.
const card = (page, id) => page.locator('div.field-root').filter({
  has: page.locator('.field-header').getByText(id, { exact: true }),
}).first();

const tab = (field, name) => field.locator(`.${name}-tab`);

// The terminology server has no CADSR-VS catalog to look the value sets up in, so the designer
// reports a failed lookup. That notice belongs to the local stack, not to the figure.
async function dismissNotices(page) {
  const close = page.locator('#toasty .close-button');
  for (let i = 0; i < 10 && await close.count(); i++) {
    await close.first().click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
}

async function settle(page) {
  await dismissNotices(page);
  await page.evaluate(() => {
    document.activeElement?.blur?.();
    window.getSelection?.()?.removeAllRanges?.();
  });
  await page.mouse.move(2, 500);     // off every control, so no tooltip or hover state shows
  await page.waitForTimeout(500);
}

// Capture the designer from its top bar down to the given control.
async function designerShot(page, name, last, margin = 32) {
  await settle(page);
  const box = await last.boundingBox();
  const { width, height } = page.viewportSize();
  const bottom = Math.min(height, Math.ceil(box.y + box.height + margin));
  await mkdir(IMG, { recursive: true });
  await page.screenshot({ path: `${IMG}/${name}.png`, clip: { x: 0, y: 0, width, height: bottom } });
  console.log(`  📸 userguide/cadsr/${name}.png`);
}

// Capture the area that spans the given locators, with a margin of the page around it.
async function clipShot(page, name, locators, margin = 8) {
  await settle(page);
  const boxes = [];
  for (const locator of locators) boxes.push(await locator.boundingBox());
  if (boxes.some(box => !box)) throw new Error(`${name}: part of the figure is not on the page`);
  const { width, height } = page.viewportSize();
  const x = Math.max(0, Math.min(...boxes.map(b => b.x)) - margin);
  const y = Math.max(0, Math.min(...boxes.map(b => b.y)) - margin);
  const right = Math.min(width, Math.max(...boxes.map(b => b.x + b.width)) + margin);
  const bottom = Math.max(...boxes.map(b => b.y + b.height)) + margin;
  if (bottom > height) throw new Error(`${name}: the figure ends below the ${height}px viewport`);
  await mkdir(IMG, { recursive: true });
  await page.screenshot({ path: `${IMG}/${name}.png`, clip: { x, y, width: right - x, height: bottom - y } });
  console.log(`  📸 userguide/cadsr/${name}.png`);
}

// Insert one CDE the way the page describes: search the import window for its public identifier,
// select it and choose Select.
async function insertCde(page, { name, id }) {
  await page.locator(FINDER_OPEN).first().click({ timeout: 15_000 });
  const result = page.locator('.modal div.resource-instance').filter({ hasText: name }).first();
  for (let attempt = 1; ; attempt++) {
    await page.locator('#finder-search-input').fill(`"${name}"`);
    await page.locator('#finder-search-input').press('Enter');
    try { await result.waitFor({ timeout: 6000 }); break; } catch (error) {
      if (attempt === 5) throw new Error(`the import window never found ${name}`, { cause: error });
    }
  }
  await result.locator('button.badge-button').click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Select', exact: true }).click();
  await card(page, id).waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1200);
}

async function expand(page, id) {
  const field = card(page, id);
  if (!/selected-field/.test(await field.getAttribute('class'))) {
    await field.locator('.field-header .field-icon').click();
    await tab(field, 'options').waitFor();
    await page.waitForTimeout(600);
  }
  return field;
}

async function startDesigner(page, kind, folderId, { name, description }) {
  await openDesigner(page, `${BASE}/${kind}/create?folderId=${enc(folderId)}`);
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill(name);
  await page.getByRole('textbox', { name: 'Description' }).fill(description);
  await page.waitForTimeout(1100);
}

// ── a template holding CDEs ───────────────────────────────────────────────
export async function captureTemplate(page, folderId) {
  const { patientId, menopause } = CADSR.cdes;
  await startDesigner(page, 'templates', folderId, CADSR.template);
  await insertCde(page, patientId);
  const first = await expand(page, patientId.id);
  await designerShot(page, 'add-cde-to-template', page.getByRole('button', { name: 'Save Template' }));
  await tab(first, 'options').click();
  await clipShot(page, 'label-options', [first]);

  await insertCde(page, menopause);
  const second = await expand(page, menopause.id);
  await tab(second, 'value-controlled-terms').click();
  await clipShot(page, 'cde-values-link', [second]);
}

// ── an element holding CDEs ───────────────────────────────────────────────
export async function captureElement(page, folderId) {
  const { patientId, age, menopause, vitalStatus, causeOfDeath } = CADSR.cdes;
  await startDesigner(page, 'elements', folderId, CADSR.element);
  await insertCde(page, patientId);
  await expand(page, patientId.id);
  await designerShot(page, 'add-cde-to-element', page.getByRole('button', { name: 'Save Element' }));
  for (const cde of [age, menopause, vitalStatus, causeOfDeath]) await insertCde(page, cde);

  const first = await expand(page, patientId.id);
  await clipShot(page, 'expanded-cde', [first, card(page, causeOfDeath.id)]);
  await first.locator('.ui-select-match').first().click();
  await first.locator('.ui-select-choices-row').filter({ hasText: /^\s*Scenario ID\s*$/ }).first().click();
  await tab(first, 'options').click();
  await clipShot(page, 'cde-options', [first]);

  const multiple = await expand(page, vitalStatus.id);
  await tab(multiple, 'cardinality').click();
  await multiple.locator('.yesno-multiple-yes').click();
  await clipShot(page, 'cde-options-multi', [multiple]);

  const required = await expand(page, causeOfDeath.id);
  await tab(required, 'required').click();
  await required.locator('.yesno-required-yes').click();
  await clipShot(page, 'cde-header-required', [required]);
}

// ── an imported form ──────────────────────────────────────────────────────
export async function captureImportedForm(page, folderId, formId) {
  await openDesigner(page, `${BASE}/templates/edit/${formId}?folderId=${enc(folderId)}`);
  await card(page, CADSR.form.expand).waitFor({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await expand(page, CADSR.form.expand);
  await designerShot(page, 'imported-template-contents', card(page, CADSR.form.last), 2);
}
