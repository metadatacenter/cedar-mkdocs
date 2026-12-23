// Capture the User Guide "Categories" screenshots against a live CEDAR 3 stack.
// Run auth.mjs with CEDAR_BASE=https://workspace.metadatacenter.orgx first.
//
// Only an administrator can add a top-level category, so CEDAR_ADMIN_USER_API_KEY must hold the
// stack's administrator key. The run creates its own categories and artifacts and removes them.
//
// Usage:
//   node manual-run-categories.mjs
//   node manual-run-categories.mjs --headed
import { chromium } from 'playwright';
import { mkdir, copyFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: {
    workspace: { type: 'string', default: 'https://workspace.metadatacenter.orgx' },
    designer: { type: 'string', default: 'https://designer.metadatacenter.orgx' },
    resource: { type: 'string', default: 'https://resource.metadatacenter.orgx' },
    folder: { type: 'string', default: 'Coastal Survey Metadata' },
    headed: { type: 'boolean', default: false },
  },
});

const workspace = new URL(values.workspace);
const localHost = workspace.hostname.endsWith('.orgx') || workspace.hostname === 'localhost';
if (localHost) process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const adminKey = process.env.CEDAR_ADMIN_USER_API_KEY;
if (!adminKey) throw new Error('CEDAR_ADMIN_USER_API_KEY is not set.');
const admin = `apiKey ${adminKey}`;

const root = dirname(fileURLToPath(import.meta.url));
const storageState = resolve(root, `storageState.${workspace.hostname}.json`);
await access(storageState).catch(() => {
  throw new Error(`No saved login for ${workspace.origin}. Run auth.mjs with CEDAR_BASE=${workspace.origin} first.`);
});
const staging = resolve(root, 'failures', `categories-${new Date().toISOString().replace(/[:.]/g, '-')}`);
const output = resolve(root, '../docs/img/userguide');
await mkdir(staging, { recursive: true });

const enc = encodeURIComponent;
async function api(auth, method, path, body, headers = {}) {
  const yaml = typeof body === 'string';
  const res = await fetch(new URL(resolvePath(path), values.resource), {
    method,
    headers: {
      Authorization: auth,
      ...(body === undefined ? {} : { 'Content-Type': yaml ? 'application/yaml' : 'application/json' }),
      ...headers,
    },
    body: body === undefined || yaml ? body : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, headers: res.headers, text, body: json };
}
function resolvePath(path) { return path.startsWith('/') ? path : `/${path}`; }
function ok(what, res, ...codes) {
  if (!codes.includes(res.status)) throw new Error(`${what} failed (${res.status}): ${res.text.slice(0, 400)}`);
  return res;
}

const browser = await chromium.launch({ headless: !values.headed });
const context = await browser.newContext({
  storageState, viewport: { width: 1296, height: 700 }, deviceScaleFactor: 2, colorScheme: 'light',
  ignoreHTTPSErrors: localHost,
});
const page = await context.newPage();
page.setDefaultTimeout(30_000);

// The signed-in session supplies the token and the home folder.
let auth = null;
let homeId = null;
page.on('request', (req) => {
  const header = req.headers().authorization;
  if (header?.startsWith('Bearer ')) auth = header;
  const folder = req.url().match(/\/folders\/([^/?]+)\/contents/);
  if (folder && !homeId) homeId = decodeURIComponent(folder[1]);
});

const images = [];
async function capture(name) {
  await page.evaluate(() => document.fonts.ready);
  const dismiss = page.getByRole('button', { name: 'Dismiss notification', exact: true });
  if (await dismiss.isVisible()) await dismiss.click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: resolve(staging, `${name}.png`), animations: 'disabled', caret: 'hide' });
  images.push(`${name}.png`);
  console.log(`Captured ${name}.png`);
}

// Everything created, in order. Teardown runs newest first: a category cannot be deleted while an
// artifact carries it or another category is beneath it.
const created = [];
async function teardown() {
  const failures = [];
  for (const { path, by } of created.reverse()) {
    const current = await api(by, 'GET', path);
    if (current.status === 404) continue;
    const gone = await api(by, 'DELETE', path, undefined, { 'If-Match': current.headers.get('etag') ?? '*' });
    if (![200, 204, 404].includes(gone.status)) failures.push(`${path}: ${gone.status} ${gone.text.slice(0, 200)}`);
  }
  if (failures.length) throw new Error(`Left behind:\n${failures.join('\n')}`);
  console.log('Removed everything the run created.');
}

let step = 'sign in';
try {
  await page.goto(workspace.origin);
  await page.getByRole('button', { name: 'New', exact: true }).waitFor({ timeout: 45_000 });
  if (!auth || !homeId) throw new Error('The signed-in session did not reveal a token and a home folder.');
  const userId = ok('read home folder', await api(auth, 'GET', `/folders/${enc(homeId)}`), 200).body['pav:createdBy'];

  step = 'create sample categories';
  const tree = ok('read categories', await api(admin, 'GET', '/categories/tree'), 200).body;
  async function category(name, description, parent = null) {
    const taken = (function walk(node) {
      return node['schema:name'] === name || (node.children ?? []).some(walk);
    })(tree);
    if (taken) throw new Error(`A category named "${name}" already exists on this deployment.`);
    const res = ok(`create ${name}`, await api(admin, 'POST', '/categories', {
      'schema:name': name, 'schema:description': description, parentCategoryId: parent ?? tree['@id'],
    }), 201);
    const id = res.body['@id'];
    created.push({ path: `/categories/${enc(id)}`, by: admin });
    return id;
  }
  const surveys = await category('Coastal Surveys', 'Field studies of the coast and its sediments');
  await category('Sediment Samples', 'Cores and surface samples', surveys);
  await category('Water Quality', 'Salinity, temperature and nutrient readings', surveys);
  const permissions = `/categories/${enc(surveys)}/permissions`;
  const etag = ok('read roles', await api(admin, 'GET', permissions), 200).headers.get('etag');
  ok('give the account Manager', await api(admin, 'PUT', permissions,
    { userPermissions: [{ user: { '@id': userId }, role: 'manager' }], groupPermissions: [] }, { 'If-Match': etag }), 200);

  step = 'create sample artifacts';
  const folderId = ok('create folder', await api(auth, 'POST', '/folders',
    { folderId: homeId, 'schema:name': values.folder, 'schema:description': 'Templates for the coastal survey' }), 201).body['@id'];
  created.push({ path: `/folders/${enc(folderId)}`, by: auth });
  const templates = {};
  for (const [name, description] of [
    ['Boat Log', 'One entry for each survey trip'],
    ['Core Sample', 'A sediment core taken along a survey transect'],
  ]) {
    const id = ok(`create ${name}`, await api(auth, 'POST', `/templates?folder_id=${enc(folderId)}`,
      `type: template\nname: ${name}\ndescription: ${description}\n`), 201).headers.get('location');
    templates[name] = decodeURIComponent(id.split('/templates/').pop()).replace(/^(?!https)/, 'https://repo.' +
      new URL(values.resource).hostname.replace(/^resource\./, '') + '/templates/');
    created.push({ path: `/templates/${enc(templates[name])}`, by: auth });
  }

  // ── 1. The Categories page, with the category opened to every user ─────────
  step = 'categories-page';
  await page.setViewportSize({ width: 1296, height: 1130 });
  await page.goto(`${workspace.origin}/categories`);
  await page.getByRole('treeitem', { name: 'All categories', exact: true }).waitFor();
  await page.getByRole('textbox', { name: 'Find a category', exact: true }).fill('Coastal');
  await page.getByRole('treeitem', { name: 'Coastal Surveys', exact: true }).click();
  await page.getByRole('heading', { level: 2, name: 'Coastal Surveys', exact: true }).waitFor();
  await page.getByRole('textbox', { name: 'Find a category', exact: true }).fill('');
  await page.getByRole('treeitem', { name: 'Coastal Surveys', exact: true }).locator('.toggle').click();
  await page.getByRole('treeitem', { name: 'Water Quality', exact: true }).waitFor();
  await page.getByRole('combobox', { name: 'User or group', exact: true }).fill('Everyone');
  await page.getByRole('option', { name: /^Everyone\b/ }).click();
  await page.locator('cedar-category-access form').getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('combobox', { name: 'Role for Everyone', exact: true }).waitFor();
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await capture('categories-page');
  await page.setViewportSize({ width: 1296, height: 700 });

  // ── 2. The Categories tab in the information panel ─────────────────────────
  step = 'categories-tab';
  const folderUrl = `${workspace.origin}/dashboard?${new URLSearchParams({ folderId, sort: 'name', view: 'list' })}`;
  await page.goto(folderUrl);
  await page.locator(`[data-resource-id="${templates['Core Sample']}"]`).click();
  const toggle = page.locator('[aria-controls="workspace-information"]');
  if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
  const information = page.getByRole('complementary', { name: 'Resource information' });
  await information.getByRole('tab', { name: 'Categories', exact: true }).click();
  const add = information.getByRole('combobox', { name: 'Add a category', exact: true });
  await add.fill('Sediment');
  await information.getByRole('option', { name: 'Coastal Surveys / Sediment Samples', exact: true }).click();
  await information.getByRole('listitem').filter({ hasText: 'Coastal Surveys / Sediment Samples' }).waitFor();
  await add.fill('Water');
  await information.getByRole('option', { name: 'Coastal Surveys / Water Quality', exact: true }).waitFor();
  await capture('categories-tab');

  // ── 3. The Categories tab in the Template Designer ─────────────────────────
  step = 'categories-designer-tab';
  await page.goto(`${values.designer}/templates/edit/${enc(templates['Core Sample'])}`);
  const editor = page.locator('#editor');
  const settings = editor.locator('app-container-settings').first().locator('.settings-toggle');
  await settings.waitFor();
  if (await settings.getAttribute('aria-expanded') !== 'true') await settings.click();
  await editor.getByRole('tab', { name: 'Categories', exact: true }).click();
  await editor.getByRole('listitem').filter({ hasText: 'Coastal Surveys / Sediment Samples' }).waitFor();
  await capture('categories-designer-tab');

  // ── 4. The Category filter ─────────────────────────────────────────────────
  step = 'categories-filter';
  await page.goto(folderUrl);
  await page.locator(`[data-resource-id="${templates['Core Sample']}"]`).waitFor();
  await page.getByRole('group', { name: 'Resource filters' }).getByRole('button', { name: 'Category', exact: true }).click();
  const popover = page.getByRole('dialog', { name: 'Filter by category', exact: true });
  await popover.getByRole('textbox', { name: 'Search categories', exact: true }).fill('Coastal');
  await popover.getByRole('treeitem', { name: 'Coastal Surveys', exact: true }).click();
  await popover.getByRole('treeitem', { name: 'Coastal Surveys', exact: true, selected: true }).waitFor();
  await capture('categories-filter');

  for (const image of images) await copyFile(resolve(staging, image), resolve(output, image));
  console.log(`Copied ${images.length} screenshots to ${output}`);
} catch (error) {
  await page.screenshot({ path: resolve(staging, `FAILED-${step.replace(/\W+/g, '-')}.png`) }).catch(() => {});
  console.error(`Failed at "${step}". See ${staging}`);
  process.exitCode = 1;
  console.error(error);
} finally {
  await teardown().catch((error) => { process.exitCode = 1; console.error(error.message); });
  await browser.close();
}
