// Steps for the CDE pages of the user guide (manual-run-cadsr.mjs). They load the CDEs the pages
// name, insert them through the import window as the pages describe, and capture each state the pages
// explain. The figures show one part of the window, so they are clipped to it rather than taken
// full-frame, and land in docs/img/userguide/cadsr/.
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { request } from 'playwright';
import { BASE, CADSR, USERGUIDE_IMG_DIR } from './config.mjs';
import { enc, gotoFolder, idFromUrl, openDesigner } from './lib.mjs';

const FIXTURES = resolve(dirname(fileURLToPath(import.meta.url)), 'cadsr');
const IMG = resolve(USERGUIDE_IMG_DIR, 'cadsr');
const FINDER_OPEN = '[ng-click*="showFinderModal"]';

// ── content ───────────────────────────────────────────────────────────────
async function answer(response, expected, what) {
  if (response.status() !== expected) {
    throw new Error(`${what} answered ${response.status()}: ${(await response.text()).slice(0, 300)}`);
  }
  return response.json();
}

// Load each CDE the way the caDSR import does. Its value constraint is published first, and its field
// is then bound to that published version. CEDAR starts every new artifact as draft 0.0.1, so each
// record is created that way and published at the version it carries. The requests use the signed-in
// page's own token.
export async function seed(page, folderId) {
  let session = null;
  const watch = req => {
    const token = req.headers().authorization;
    if (token && new URL(req.url()).hostname.startsWith('resource.')) {
      session = { token, origin: new URL(req.url()).origin };
    }
  };
  page.on('request', watch);
  await gotoFolder(page, folderId);
  await page.waitForTimeout(800);
  page.off('request', watch);
  if (!session) throw new Error('the dashboard made no request to the resource server');

  const send = async (method, path, data, expected, headers = {}) => answer(
    await page.request.fetch(`${session.origin}${path}`, {
      method, data, headers: { Authorization: session.token, 'Content-Type': 'application/json', ...headers },
    }), expected, `${method} ${path.split('?')[0]}`);
  const folder = async name => (await send('POST', '/folders',
    { folderId, 'schema:name': name, 'schema:description': name }, 201))['@id'];
  const publish = async (collection, into, record) => {
    const version = record['pav:version'];
    const draft = { ...record, 'pav:version': '0.0.1', 'bibo:status': 'bibo:draft' };
    const { '@id': id } = await send('POST', `/${collection}?folder_id=${enc(into)}`, draft, 201);
    await send('PATCH', `/${collection}/${enc(id)}/publication`, { newVersion: version }, 200, { 'If-Match': '*' });
    console.log(`  ＋ ${record['schema:name']} ${version}`);
    return { id, version };
  };

  const constraints = await folder('caDSR Value Constraints');
  const fields = await folder('caDSR CDE Fields');
  const cdes = [];
  for (const { file } of Object.values(CADSR.cdes)) {
    const { constraint, field } = JSON.parse(await readFile(resolve(FIXTURES, file), 'utf8'));
    const ref = await publish('value-constraints', constraints, constraint);
    cdes.push((await publish('template-fields', fields, { ...field, _valueConstraintRef: ref })).id);
  }

  // A stack that has imported caDSR already holds these CDEs, so show only the run's own in a search.
  await page.route(url => url.hostname.startsWith('resource.') && url.pathname === '/search', async route => {
    if (route.request().method() !== 'GET') return route.continue();
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response });
    const found = await response.json();
    const resources = found.resources.filter(resource => cdes.includes(resource['@id']));
    return route.fulfill({ response, json: { ...found, resources, totalCount: resources.length } });
  });
  return { cdes, origin: session.origin };
}

// ── categories ────────────────────────────────────────────────────────────
// Only an administrator can add a category here, so this part needs the stack's administrator key.
// It adds the categories the stack lacks, and removeCategories removes only those.
const added = [];

async function asAdministrator(work) {
  const key = process.env.CEDAR_ADMIN_USER_API_KEY;
  if (!key) throw new Error('CEDAR_ADMIN_USER_API_KEY is not set, and the category figure needs it');
  const api = await request.newContext({
    ignoreHTTPSErrors: true, extraHTTPHeaders: { Authorization: `apiKey ${key}` },
  });
  try { return await work(api); } finally { await api.dispose(); }
}

export const categorize = ({ origin, cdes }) => asAdministrator(async api => {
  const ensure = async (parent, name) => {
    parent.children ??= [];
    let category = parent.children.find(child => child['schema:name'] === name);
    if (!category) {
      category = await answer(await api.post(`${origin}/categories`, {
        data: { 'schema:name': name, 'schema:description': name, parentCategoryId: parent['@id'] },
      }), 201, `adding the category "${name}"`);
      added.push({ url: `${origin}/categories/${enc(category['@id'])}`, name });
      parent.children.push(category);
    }
    return category;
  };
  const { path, siblings } = CADSR.categories;
  let node = await answer(await api.get(`${origin}/categories/tree`), 200, 'reading the categories');
  for (const name of path) {
    node = await ensure(node, name);
    for (const sibling of siblings[name] ?? []) await ensure(node, sibling);
  }
  for (const artifactId of cdes) {
    await answer(await api.post(`${origin}/command/attach-categories`, {
      data: { artifactId, categoryIds: [node['@id']] },
    }), 200, 'adding the category to a CDE');
  }
});

// A category cannot be deleted while an artifact has it or another category is beneath it. Call this
// once the run's folder is gone. It deletes the newest first.
export async function removeCategories() {
  if (!added.length) return;
  await asAdministrator(async api => {
    while (added.length) {
      const { url, name } = added.at(-1);
      const { etag } = (await api.get(url)).headers();
      const response = await api.delete(url, { headers: { 'If-Match': etag ?? '*' } });
      if (!response.ok()) {
        throw new Error(`deleting the category "${name}" answered ${response.status()}: ${(await response.text()).slice(0, 300)}`);
      }
      added.pop();
      console.log(`  🗑  category ${name}`);
    }
  });
}

// ── helpers ───────────────────────────────────────────────────────────────
// The card of one field, found by the public identifier its header shows.
const card = (page, id) => page.locator('div.field-root').filter({
  has: page.locator('.field-header').getByText(id, { exact: true }),
}).first();

const tab = (field, name) => field.locator(`.${name}-tab`);

async function settle(page) {
  await page.evaluate(() => {
    document.activeElement?.blur?.();
    window.getSelection?.()?.removeAllRanges?.();
  });
  await page.mouse.move(2, 500);     // off every control, so no tooltip or hover state shows
  await page.waitForTimeout(500);
}

async function save(page, name, clip) {
  await mkdir(IMG, { recursive: true });
  await page.screenshot({ path: `${IMG}/${name}.png`, clip });
  console.log(`  📸 userguide/cadsr/${name}.png`);
}

// Capture the window from its top bar down to the given control.
async function windowShot(page, name, last, margin = 32) {
  await settle(page);
  const box = await last.boundingBox();
  const { width, height } = page.viewportSize();
  await save(page, name, { x: 0, y: 0, width, height: Math.min(height, Math.ceil(box.y + box.height + margin)) });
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
  await save(page, name, { x, y, width: right - x, height: bottom - y });
}

// Search the import window for one CDE, and leave it selected.
async function findCde(page, { name }, query = `"${name}"`) {
  await page.locator(FINDER_OPEN).first().click({ timeout: 15_000 });
  const result = page.locator('.modal div.resource-instance').filter({ hasText: name }).first();
  for (let attempt = 1; ; attempt++) {
    await page.locator('#finder-search-input').fill(query);
    await page.locator('#finder-search-input').press('Enter');
    try { await result.waitFor({ timeout: 6000 }); break; } catch (error) {
      if (attempt === 5) throw new Error(`the import window never found ${name}`, { cause: error });
    }
  }
  await result.locator('button.badge-button').click();
  await page.waitForTimeout(500);
}

async function selectCde(page, { id }) {
  await page.getByRole('button', { name: 'Select', exact: true }).click();
  await card(page, id).waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1200);
}

async function insertCde(page, cde) {
  await findCde(page, cde);
  await selectCde(page, cde);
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

// ── the CDEs of one category ──────────────────────────────────────────────
export async function captureCategory(page) {
  const { path } = CADSR.categories;
  // The other top-level categories of a stack are not part of the figure.
  await page.route(url => url.pathname === '/categories/tree', async route => {
    const response = await route.fetch();
    const tree = await response.json();
    tree.children = tree.children.filter(child => child['schema:name'] === path[0]);
    return route.fulfill({ response, json: tree });
  });
  await page.goto(`${BASE}/dashboard`);
  const tree = page.locator('.category-tree-container');
  await tree.waitFor({ timeout: 30_000 });
  await page.locator(`a[ng-click="dc.toggleFilters('type')"]`).first().click();
  const node = name => tree.locator('.category-link-wrapper').filter({
    has: page.getByText(name, { exact: true }),
  }).first();
  for (const name of path.slice(0, -1)) {
    await node(name).locator('.category-open-link a').click();
    await page.waitForTimeout(300);
  }
  await node(path.at(-1)).locator('.category-search-link a').click();
  const last = page.locator('div.resource-instance').filter({ hasText: CADSR.cdes.causeOfDeath.name });
  await last.waitFor({ timeout: 20_000 });
  await page.waitForTimeout(800);
  await clipShot(page, 'category-leaf-node', [
    page.getByRole('button', { name: 'New' }), tree, last,
  ], 16);
}

// ── a template holding CDEs, and the form it makes ────────────────────────
export async function captureTemplate(page, folderId) {
  const { patientId, vitalStatus } = CADSR.cdes;
  await startDesigner(page, 'templates', folderId, CADSR.template);
  await findCde(page, patientId, patientId.id);
  await captureFinder(page);
  await selectCde(page, patientId);

  const first = await expand(page, patientId.id);
  await windowShot(page, 'add-cde-to-template', page.getByRole('button', { name: 'Save Template' }));
  await first.locator('.ui-select-match').first().click();
  await first.locator('.ui-select-choices-row').filter({ hasText: /^\s*Participant ID\s*$/ }).first().click();
  await tab(first, 'options').click();
  await clipShot(page, 'cde-options', [first]);

  await insertCde(page, vitalStatus);
  const second = await expand(page, vitalStatus.id);
  await tab(second, 'value-controlled-terms').click();
  await clipShot(page, 'cde-values-link', [second]);
  await tab(second, 'required').click();
  await second.locator('.yesno-required-yes').click();
  await tab(second, 'cardinality').click();
  await second.locator('.yesno-multiple-yes').click();
  await clipShot(page, 'cde-options-multi', [second]);

  await page.getByRole('button', { name: 'Save Template' }).click();
  await page.waitForURL(/\/templates\/edit\//, { timeout: 30_000 });
  await page.goto(`${BASE}/instances/create/${idFromUrl(page.url())}?folderId=${enc(folderId)}`);
  const label = page.locator('cedar-embeddable-editor').getByText('Participant ID', { exact: true }).first();
  await label.waitFor({ timeout: 60_000 });
  await page.getByPlaceholder('Start typing to filter').click();
  await page.getByRole('option', { name: 'Not Reported' }).waitFor({ timeout: 20_000 });
  await page.waitForTimeout(800);
  const top = await label.boundingBox();
  const values = await page.getByRole('listbox').first().boundingBox();
  await save(page, 'metadata-editor-view', {     // the list of values closes if the page loses focus
    x: values.x - 24, y: top.y - 20, width: values.width + 48, height: values.y + values.height - top.y + 44,
  });
}

// The search box, the results and what the panel says about the CDE, above where it is stored.
async function captureFinder(page) {
  await settle(page);
  const dialog = await page.locator('.modal-content:visible').first().boundingBox();
  const location = await page.locator('.modal').getByText('Location', { exact: true }).first().boundingBox();
  await save(page, 'element-search-dialog', {
    x: dialog.x + 2, y: dialog.y + 2, width: dialog.width - 4, height: location.y - dialog.y - 8,
  });
}

// ── an element holding CDEs ───────────────────────────────────────────────
export async function captureElement(page, folderId) {
  await startDesigner(page, 'elements', folderId, CADSR.element);
  for (const cde of Object.values(CADSR.cdes)) await insertCde(page, cde);
  await windowShot(page, 'element-with-cdes', card(page, CADSR.cdes.causeOfDeath.id), 16);
}
