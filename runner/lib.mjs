// Shared helpers for the runner. Selector choices marked `CONFIRM` need one
// verification pass against the live DOM (see TRACE.md).
import { chromium, request } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import {
  BASE, STORAGE_STATE, IMG_DIR, VIEWPORT, DEVICE_SCALE_FACTOR, HEADED,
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

// Click the delete confirmation, once it can actually do something.
//
// The dialog is sweetalert, which binds its click handler as the dialog animates
// in. Playwright clicks as soon as the button is visible, stable and enabled,
// none of which implies a handler is attached yet, so the click gets swallowed
// and the delete is never issued — the same race openRowMenu settles above.
//
// Diagnosed in cedar-development/ops/e2e/login-smoke-test.mjs, which shares these
// gestures: an access log taken during a failure showed 285 requests and not one
// DELETE across five attempts. Settling here took dropped gestures from two or
// three per run to none.
export async function confirmDelete(page) {
  const yes = page.getByRole('button', { name: 'Yes, delete it!' });
  await yes.waitFor({ state: 'visible', timeout: 10_000 });
  await page.waitForTimeout(600);
  await yes.click({ timeout: 10_000 });
}

// Delete one dashboard row by name and confirm it's gone, retrying the whole
// menu→Delete→confirm gesture until the row detaches: any step of it can be
// swallowed and send no request at all, in which case only another attempt helps.
//
// The 3s wait below is not delete propagation, despite how it reads. The delete
// itself answers promptly; what lags is the search index the listing is drawn
// from. Now that confirmDelete settles, retries should be rare — if this starts
// burning attempts again, check whether a DELETE is being sent before assuming
// the backend is slow.
export async function deleteRowByName(page, name, reloadHref, attempts = 6) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    // Always (re)load the list the row lives in — the caller may be inside a
    // now-empty folder, or a prior attempt may have left a stale view.
    await page.goto(reloadHref);
    await page.getByRole('button', { name: 'New' }).waitFor();
    await page.waitForTimeout(400);
    if (!(await row(page, name).count())) return; // already gone (prior attempt lagged)
    await openRowMenu(page, name);
    await menuItem(page, 'Delete');
    await confirmDelete(page).catch(() => {});
    await page.waitForTimeout(3000); // let the search index behind the listing catch up
    // Verify by reloading and re-counting rather than waiting for the specific
    // element to detach (the list re-renders, which races a detach check).
    await page.goto(reloadHref);
    await page.getByRole('button', { name: 'New' }).waitFor();
    await page.waitForTimeout(400);
    if (!(await row(page, name).count())) return;
  }
  throw new Error(`row "${name}" would not delete after ${attempts} attempts`);
}

// Empty a folder (delete every child) then delete the folder itself. Robust to
// the flaky success toast: verifies each delete by re-counting rows and bails a
// folder rather than retrying an undeletable row forever.
export async function emptyAndDeleteFolder(page, folderId, folderName, log = console.log) {
  const folderHref = `${BASE}/dashboard?folderId=${enc(folderId)}`;
  const readRows = async () => {
    await gotoFolder(page, folderId);
    await page.waitForTimeout(800);
    return page.$$eval('div.resource-instance', els => els.map(e => ({
      title: (e.innerText || '').split('\n')[0].trim(),
      isTemplate: /\btemplate\b/.test(e.className),
    })));
  };
  for (let guard = 0; guard < 20; guard++) {
    let rows = await readRows();
    if (!rows.length) { rows = await readRows(); if (!rows.length) break; } // confirm empty (listing flickers)
    // Delete instances (and any non-template) before templates: a published
    // template can't be deleted while an instance of it still exists.
    const next = rows.find(r => !r.isTemplate) ?? rows[0];
    await deleteRowByName(page, next.title, folderHref);
    log(`  🗑  ${next.title}`);
  }
  await deleteRowByName(page, folderName, `${BASE}/dashboard`);
  log(`  🗑  folder ${folderName}`);
}

// The REST collection of each kind of resource, in the order a folder is emptied: an instance has
// to go before its template, and a template before the elements and fields it uses.
const COLLECTIONS = {
  instance: 'template-instances', template: 'templates', element: 'template-elements',
  field: 'template-fields', folder: 'folders',
};

// Delete every folder in the signed-in user's home folder whose name passes `matches`, with all it
// holds, and return their names. The dashboard only supplies the token and the home folder. The
// deletions go through the REST API, because a click on the dashboard can be swallowed. This opens
// its own browser, so it also works after the run's browser has failed.
export async function removeHomeFolders(matches, log = console.log) {
  const { browser, page } = await launch({ ownSignals: true });
  let api;
  try {
    const isHomeListing = req => /\/folders\/[^/?]+\/contents/.test(req.url())
      && req.headers().authorization;
    const [listing] = await Promise.all([
      page.waitForRequest(isHomeListing, { timeout: 60_000 }),
      page.goto(`${BASE}/dashboard`),
    ]);
    const url = new URL(listing.url());
    const homeId = decodeURIComponent(url.pathname.match(/\/folders\/([^/]+)\/contents/)[1]);
    api = await request.newContext({
      baseURL: url.origin,
      ignoreHTTPSErrors: true,
      extraHTTPHeaders: { Authorization: listing.headers().authorization },
    });

    const contents = async folderId => {
      const res = await api.get(`/folders/${enc(folderId)}/contents?limit=500`);
      if (res.status() === 404) return [];
      if (!res.ok()) throw new Error(`listing ${folderId} answered ${res.status()}`);
      return (await res.json()).resources ?? [];
    };
    const remove = async resource => {
      const path = `/${COLLECTIONS[resource.resourceType]}/${enc(resource['@id'])}`;
      const current = await api.get(path);
      if (current.status() === 404) return;
      const res = await api.delete(path, { headers: { 'If-Match': current.headers().etag ?? '*' } });
      if (!res.ok() && res.status() !== 404) {
        throw new Error(`deleting "${resource['schema:name']}" answered ${res.status()}: ${(await res.text()).slice(0, 200)}`);
      }
      log(`  🗑  ${resource['schema:name']}`);
    };
    const removeTree = async folder => {
      const order = Object.keys(COLLECTIONS);
      const inside = (await contents(folder['@id']))
        .sort((a, b) => order.indexOf(a.resourceType) - order.indexOf(b.resourceType));
      for (const resource of inside) {
        await (resource.resourceType === 'folder' ? removeTree(resource) : remove(resource));
      }
      await remove(folder);
    };

    const folders = (await contents(homeId))
      .filter(r => r.resourceType === 'folder' && matches(r['schema:name']));
    for (const folder of folders) await removeTree(folder);
    return folders.map(folder => folder['schema:name']);
  } finally {
    await api?.dispose();
    await browser.close();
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
