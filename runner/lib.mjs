// Shared helpers for the runner. Selector choices marked `CONFIRM` need one
// verification pass against the live DOM (see TRACE.md).
import { chromium, request } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import {
  BASE, STORAGE_STATE, IMG_DIR, FAIL_DIR, VIEWPORT, DEVICE_SCALE_FACTOR, HEADED,
} from './config.mjs';

const NO_ANIM = `*,*::before,*::after{transition:none!important;animation:none!important;
  caret-color:transparent!important;scroll-behavior:auto!important}`;

// Playwright ends the process itself on an interrupt. A runner that has to clean up first passes
// ownSignals and handles the signal.
export async function launch({ ownSignals = false } = {}) {
  if (!existsSync(STORAGE_STATE)) {
    throw new Error(`No ${STORAGE_STATE}. Run \`node auth.mjs\` and log in first.`);
  }
  const browser = await chromium.launch({
    headless: !HEADED,
    handleSIGINT: !ownSignals, handleSIGTERM: !ownSignals, handleSIGHUP: !ownSignals,
  });
  const context = await browser.newContext({
    storageState: STORAGE_STATE,
    viewport: VIEWPORT,
    deviceScaleFactor: DEVICE_SCALE_FACTOR,
    colorScheme: 'light',
    ignoreHTTPSErrors: true, // allow a local CEDAR (self-signed .orgx cert) as CEDAR_BASE
  });
  await context.addInitScript(css => {
    const s = document.createElement('style'); s.textContent = css;
    document.documentElement.appendChild(s);
  }, NO_ANIM);
  const page = await context.newPage();
  return { browser, context, page };
}

export const enc = iri => encodeURIComponent(iri);

export async function gotoFolder(page, folderId) {
  await page.goto(`${BASE}/dashboard?folderId=${enc(folderId)}`);
  await page.getByRole('button', { name: 'New' }).waitFor();
}

// Open a designer page. The header writes its field labels once, as it is drawn. When the
// translations arrive after that, the labels keep their keys ("GENERIC.Name"), so load the page
// again until they read as words.
export async function openDesigner(page, url, attempts = 6) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    await page.goto(url);
    await page.getByRole('textbox', { name: 'Name' }).first().waitFor();
    await page.waitForTimeout(400);
    if (!(await page.locator('.floating-label', { hasText: 'GENERIC.' }).count())) return;
  }
  throw new Error(`the designer's header labels were still untranslated after ${attempts} loads`);
}

// Screenshot the full viewport to docs/tutorials/img/<name>.png.
// When SKIP_TUTORIAL_SHOTS=1 (set by the manual/user-guide runner, which reuses
// the tutorial build steps only to set up content), this no-ops so a manual run
// never overwrites the tutorial screenshot set — it keeps the same paint-settle
// pacing so the build steps behave identically.
export async function shot(page, name) {
  if (process.env.SKIP_TUTORIAL_SHOTS === '1') { await page.waitForTimeout(300); return; }
  await mkdir(IMG_DIR, { recursive: true });
  await page.waitForTimeout(300); // let paint settle
  await page.screenshot({ path: `${IMG_DIR}/${name}.png` });
  console.log(`  📸 ${name}.png`);
}

// The green success toast, e.g. /has been created/, /was published/, /Made Open/.
export async function waitToast(page, re) {
  await page.getByText(re).first().waitFor({ timeout: 20_000 });
}

// A dashboard row by its visible title. VERIFIED: rows are div.resource-instance.
// Match on an element with the EXACT title text so "Clinical Study" doesn't also
// match "Clinical Study metadata".
export function row(page, title) {
  return page.locator('div.resource-instance', {
    has: page.getByText(title, { exact: true }),
  }).first();
}

// Open a row's ⋮ menu. VERIFIED: the trigger is button.more-button (icon
// i.fa-ellipsis-v) inside the row.
export async function openRowMenu(page, title) {
  const r = row(page, title);
  await r.scrollIntoViewIfNeeded();
  await r.locator('button.more-button').click();
  // Let the Angular dropdown bind its click handlers before an item is clicked;
  // clicking too early fires the anchor's href="#" instead of the action.
  await page.waitForTimeout(800);
}

// Menu items are anchors. The "New" menu's have no href (no link role); the
// row-⋮ menu's do. Match by exact text on a *visible* anchor (only the open
// menu is visible), which works for both.
export async function menuItem(page, label) {
  await page.locator(`a:text-is(${JSON.stringify(label)}):visible`).first().click();
}

// The REST API as the signed-in user. The dashboard only supplies the token and the home folder.
async function openApi(page) {
  const isHomeListing = req => /\/folders\/[^/?]+\/contents/.test(req.url())
    && req.headers().authorization;
  const [listing] = await Promise.all([
    page.waitForRequest(isHomeListing, { timeout: 60_000 }),
    page.goto(`${BASE}/dashboard`),
  ]);
  const { origin, pathname } = new URL(listing.url());
  const homeId = decodeURIComponent(pathname.match(/\/folders\/([^/]+)\/contents/)[1]);
  const api = await request.newContext({
    baseURL: origin,
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: { Authorization: listing.headers().authorization },
  });
  const server = name => origin.replace('//resource.', `//${name}.`);
  return { api, homeId, groupServer: server('group'), userServer: server('user') };
}

async function answer(what, response) {
  if (response.ok()) return response.json();
  throw new Error(`${what} answered ${response.status()}: ${(await response.text()).slice(0, 200)}`);
}

async function homeFolders({ api, homeId }, matches) {
  const found = [];
  const limit = 500;
  for (let offset = 0; ; offset += limit) {
    const { resources = [] } = await answer('listing the home folder',
      await api.get(`/folders/${enc(homeId)}/contents?limit=${limit}&offset=${offset}`));
    found.push(...resources.filter(r => r.resourceType === 'folder' && matches(r['schema:name'])));
    if (resources.length < limit) return found;
  }
}

// Delete a folder and all it holds. The server lists the contents first, and deletes them only if
// that list still holds.
async function removeFolder({ api }, folder, log) {
  const name = folder['schema:name'];
  const path = `/folders/${enc(folder['@id'])}/deletion`;
  const plan = await answer(`checking the contents of "${name}"`, await api.get(path));
  if (!plan.allowed) throw new Error(`the server does not allow "${name}" to be deleted`);
  const outcome = await answer(`deleting "${name}"`,
    await api.post(path, { data: { token: plan.token }, timeout: 120_000 }));
  if (outcome.status !== 'completed') throw new Error(`deleting "${name}" stopped: ${outcome.message}`);
  for (const item of plan.items) log(`  🗑  ${item.type} ${item.name}`);
}

async function removeGroup({ api, groupServer }, name, log) {
  for (let next = `${groupServer}/groups`; next;) {
    const { groups, paging } = await answer('listing the groups', await api.get(next));
    const group = groups.find(g => g['schema:name'] === name);
    if (group) {
      const path = `${groupServer}/groups/${enc(group['@id'])}`;
      const { etag } = (await api.get(path)).headers();
      const response = await api.delete(path, { headers: { 'If-Match': etag ?? '*' } });
      if (!response.ok()) await answer(`deleting the group "${name}"`, response);
      log(`  🗑  group ${name}`);
      return;
    }
    next = paging?.next;
  }
}

// The dashboard saves its filters and the state of its information panel in the user's profile. Read
// them as the dotted paths the user server takes, such as uiPreferences.resourceVersionFilter.version.
async function readPreferences({ api, userServer }) {
  const { uiPreferences } = await answer('reading the saved preferences',
    await api.get(`${userServer}/users/me`));
  const flat = {};
  (function walk(node, path) {
    for (const [key, value] of Object.entries(node)) {
      if (value && typeof value === 'object' && !Array.isArray(value)) walk(value, `${path}.${key}`);
      else flat[`${path}.${key}`] = value;
    }
  })(uiPreferences, 'uiPreferences');
  return flat;
}

async function restorePreferences(session, saved, log) {
  const now = await readPreferences(session);
  const changed = Object.entries(saved)
    .filter(([path, value]) => JSON.stringify(now[path]) !== JSON.stringify(value));
  if (!changed.length) return;
  await answer('restoring the saved preferences',
    await session.api.patch(`${session.userServer}/users/me`, { data: Object.fromEntries(changed) }));
  for (const [path, value] of changed) log(`  ↺  ${path} is ${JSON.stringify(value)} again`);
}

// Do `work` as the signed-in user, in a browser of its own, so that it also works after a run's
// browser has closed. It uses the REST API, because a click on the dashboard can be swallowed.
async function withSession(work) {
  const { browser, page } = await launch({ ownSignals: true });
  let session;
  try {
    session = await openApi(page);
    return await work(session);
  } finally {
    await session?.api.dispose();
    await browser.close();
  }
}

// Delete every folder in the home folder whose name passes `matches`, with all it holds, then the
// group called `group`, and return the names of the folders.
async function removeContent(session, matches, group, log) {
  const folders = await homeFolders(session, matches);
  for (const folder of folders) await removeFolder(session, folder, log);
  // The folders first: they hold the grants that name the group.
  if (group) await removeGroup(session, group, log);
  return folders.map(folder => folder['schema:name']);
}

export const removeLeftovers = (matches, { group, log = console.log } = {}) =>
  withSession(session => removeContent(session, matches, group, log));

// Let an interrupted run reach its teardown. Closing the browser fails the step the run is on. A
// second interrupt ends the process at once. The browser must have been launched with ownSignals,
// or with Playwright's own signal handlers off.
export function closeOnInterrupt(browser) {
  const interrupt = { signal: null, exitCode: 0 };
  for (const [signal, number] of [['SIGINT', 2], ['SIGTERM', 15], ['SIGHUP', 1]]) {
    process.on(signal, () => {
      if (interrupt.signal) process.exit(128 + number);
      Object.assign(interrupt, { signal, exitCode: 128 + number });
      browser.close().catch(() => {});
    });
  }
  return interrupt;
}

// Run `steps`, which build their content in one folder of the home folder. However they end, remove
// that folder and put the user's saved dashboard preferences back. Steps call `step(name)` as they start, so that a failure can say where it was.
//   name         prefixes the failure screenshot
//   folderName   the folder the steps create
//   replace      first remove a folder of that name, which only an earlier run can have made
//   group        a group the steps create, to remove as well
//   keep         leave the content in place to inspect
//
// The folder is found by name, because it can exist before the run has seen it in the listing. A
// folder that was there already may be the user's own, so without `replace` the run refuses to start.
export async function captureRun({ name, folderName, replace = false, group, keep = false }, steps) {
  const { browser, context, page } = await launch({ ownSignals: true });
  const interrupt = closeOnInterrupt(browser);
  let current = 'init';
  let preferences = null; // set once the run may change something
  const step = next => {
    if (interrupt.signal) throw new Error(`stopped before ${next}`);
    current = next;
  };

  try {
    const session = await openApi(page);
    const existing = await homeFolders(session, folder => folder === folderName);
    if (existing.length && !replace) {
      throw new Error(`the home folder already holds "${folderName}". Rename it, or delete it and `
        + `all it holds with \`node cleanup.mjs ${JSON.stringify(folderName)}\``);
    }
    for (const folder of existing) {
      console.log(`Removing the "${folderName}" an earlier run left…`);
      await removeFolder(session, folder, console.log);
    }
    preferences = await readPreferences(session);
    await session.api.dispose();
    await steps({ browser, context, page, step });
  } catch (err) {
    if (!interrupt.signal) {
      console.error(`\n❌ Failed at ${current}: ${err.message}`);
      process.exitCode = 1;
      const shotPath = `${FAIL_DIR}/FAILED-${name}-${current}.png`;
      await mkdir(FAIL_DIR, { recursive: true });
      await page.screenshot({ path: shotPath })
        .then(() => console.error(`   Saved ${shotPath}`), () => {});
    }
  }
  if (interrupt.signal) {
    console.error(`\n❌ Stopped by ${interrupt.signal} at ${current}`);
    process.exitCode = interrupt.exitCode;
  }
  await browser.close().catch(() => {});

  if (!preferences) return;
  console.log(keep ? `\n--no-teardown: leaving "${folderName}"` : '\nTearing down…');
  try {
    await withSession(async session => {
      await restorePreferences(session, preferences, console.log);
      if (!keep) await removeContent(session, folder => folder === folderName, group, console.log);
    });
  } catch (err) {
    console.error(`❌ Teardown failed: ${err.message}`);
    const command = `node cleanup.mjs ${JSON.stringify(folderName)}`
      + (group ? ` --group ${JSON.stringify(group)}` : '');
    console.error(`   Run \`${command}\` to remove what is left.`);
    process.exitCode ||= 1;
  }
}

// Open or close the CATEGORIES section of the dashboard's filter sidebar.
//
// A CEDAR install accumulates categories, and a development stack carries test ones, which
// crowd a screenshot of anything else on the dashboard. The section starts open, so the
// dashboard captures close it and the run reopens it at the end: the state is held in the
// controller, so it survives navigation within a session.
export async function setCategoriesFilter(page, open) {
  const toggle = page.locator(`a[ng-click="dc.toggleFilters('category')"]`).first();
  if (!(await toggle.count())) return;                      // no category tree on this listing
  const isOpen = await toggle.locator('i.fa-caret-down').count() > 0;
  if (isOpen !== open) {
    await toggle.click();
    // The clicked anchor keeps focus, and its focus ring would show in the shot.
    await toggle.evaluate(el => el.blur()).catch(() => {});
    await page.waitForTimeout(400);
  }
}

// Parse the artifact/folder IRI out of a CEDAR editor/dashboard URL.
export function idFromUrl(url) {
  const m = url.match(/(templates\/edit\/|instances\/(?:create|edit)\/|folderId=)(.+?)(?:\?|$)/);
  return m ? decodeURIComponent(m[2]) : null;
}
