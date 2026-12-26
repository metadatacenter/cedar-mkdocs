// Shared Playwright + REST helpers for CEDAR Workspace / Designer / OpenView
// documentation screenshot runners.
import { chromium } from 'playwright';
import { access, copyFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { closeOnInterrupt } from './lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const RUNNER_DIR = __dirname;
export const USERGUIDE_IMG_DIR = resolve(__dirname, '..', 'docs', 'img', 'userguide');
export const FAIL_DIR = resolve(__dirname, 'failures');
export const YAML = 'application/yaml';
export const enc = (s) => encodeURIComponent(s);

export function parseRunnerArgs(extraOptions = {}) {
  const { values } = parseArgs({
    options: {
      workspace: { type: 'string', default: process.env.CEDAR_WORKSPACE ?? 'https://workspace.metadatacenter.orgx' },
      designer: { type: 'string', default: process.env.CEDAR_DESIGNER ?? 'https://designer.metadatacenter.orgx' },
      openview: { type: 'string', default: process.env.CEDAR_OPENVIEW ?? 'https://openview.metadatacenter.orgx' },
      resource: { type: 'string', default: process.env.CEDAR_RESOURCE ?? 'https://resource.metadatacenter.orgx' },
      headed: { type: 'boolean', default: !!process.env.HEADED },
      'no-teardown': { type: 'boolean', default: false },
      only: { type: 'string', default: '' },
      ...extraOptions,
    },
    strict: false,
  });
  const workspace = new URL(values.workspace);
  const designer = new URL(values.designer);
  const openview = new URL(values.openview);
  const resource = new URL(values.resource);
  const localHost = workspace.hostname.endsWith('.orgx') || workspace.hostname === 'localhost';
  if (localHost) process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  const only = values.only ? new Set(values.only.split(',').map((s) => s.trim()).filter(Boolean)) : null;
  const wants = (name) => !only || only.has(name);
  return { values, workspace, designer, openview, resource, localHost, wants };
}

export function createApiClient(resourceOrigin) {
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
    const url = path.startsWith('http') ? path : `${resourceOrigin}${path.startsWith('/') ? '' : '/'}${path}`;
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(url, { method, headers, body: payload });
      const text = await res.text();
      if ([502, 503, 504].includes(res.status) && attempt < 2) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
      let json = null;
      try { json = text ? JSON.parse(text) : null; } catch { /* not JSON */ }
      return { status: res.status, headers: res.headers, text, body: json };
    }
  }

  function assertOk(what, res, ...codes) {
    if (!codes.includes(res.status)) {
      throw new Error(`${what} failed (${res.status}): ${res.text.slice(0, 500)}`);
    }
    return res;
  }

  async function removeFolderTree(auth, folderId) {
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

  async function cleanFolderByName(auth, homeId, folderName) {
    const homeRes = assertOk('read home', await api(auth, 'GET', `/folders/${enc(homeId)}/contents?limit=500`), 200);
    for (const item of homeRes.body.resources ?? []) {
      if (item.resourceType === 'folder' && item['schema:name'] === folderName) {
        await removeFolderTree(auth, item['@id']);
      }
    }
  }

  async function createCleanFolder(auth, homeId, name, description = '') {
    await cleanFolderByName(auth, homeId, name);
    const res = assertOk(
      `create folder ${name}`,
      await api(auth, 'POST', '/folders', { folderId: homeId, 'schema:name': name, 'schema:description': description }),
      201,
    );
    return res.body['@id'];
  }

  async function createSubfolder(auth, parentId, name, description = '') {
    const res = assertOk(
      `create subfolder ${name}`,
      await api(auth, 'POST', '/folders', { folderId: parentId, 'schema:name': name, 'schema:description': description }),
      201,
    );
    return res.body['@id'];
  }

  const repoBase = `https://repo.${new URL(resourceOrigin).hostname.replace(/^resource\./, '')}`;

  async function createYaml(auth, collection, folderId, yaml) {
    const res = assertOk(
      `create ${collection}`,
      await api(auth, 'POST', `/${collection}?folder_id=${enc(folderId)}`, yaml, { contentType: YAML }),
      201,
    );
    let id = res.body?.['@id'];
    if (!id) {
      const loc = res.headers.get('location') ?? '';
      const tail = decodeURIComponent(loc.split(`/${collection}/`).pop() ?? '');
      id = tail.startsWith('http') ? tail : `${repoBase}/${collection}/${tail}`;
    }
    return { id, etag: res.headers.get('etag'), body: res.body };
  }

  async function createJson(auth, collection, folderId, json) {
    const res = assertOk(
      `create ${collection}`,
      await api(auth, 'POST', `/${collection}?folder_id=${enc(folderId)}`, json),
      201,
    );
    return { id: res.body['@id'], etag: res.headers.get('etag'), body: res.body };
  }

  async function publishArtifact(auth, collection, id, newVersion) {
    const getRes = assertOk(`read ${collection} for publish`, await api(auth, 'GET', `/${collection}/${enc(id)}`), 200);
    return assertOk(
      `publish ${collection} ${newVersion}`,
      await api(auth, 'PATCH', `/${collection}/${enc(id)}/publication`, { newVersion }, {
        headers: { 'If-Match': getRes.headers.get('etag') },
      }),
      200,
    );
  }

  async function setOpenView(auth, collection, id, isOpen = true) {
    const detailsRes = assertOk(`read ${collection} details`, await api(auth, 'GET', `/${collection}/${enc(id)}/details`), 200);
    return assertOk(
      `set OpenView=${isOpen} on ${collection}`,
      await api(auth, 'PATCH', `/${collection}/${enc(id)}`, { isOpen }, {
        contentType: 'application/merge-patch+json',
        headers: { 'If-Match': detailsRes.headers.get('etag') },
      }),
      200,
    );
  }

  async function waitForSearch(auth, query, expected = 1, timeoutMs = 25_000) {
    const deadline = Date.now() + timeoutMs;
    const names = Array.isArray(expected) ? expected : null;
    const minCount = typeof expected === 'number' ? expected : names.length;
    while (Date.now() < deadline) {
      const res = await api(auth, 'GET', `/search?q=${enc(query)}&limit=50&sort=-lastUpdatedOnTS&version=all`);
      const items = res.body?.resources ?? [];
      if (res.status === 200 && items.length >= minCount) {
        if (!names || names.every((n) => items.some((r) => r['schema:name'] === n))) {
          return items;
        }
      }
      await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error(`Search for "${query}" did not return expected results within ${timeoutMs}ms.`);
  }

  return {
    api, assertOk, removeFolderTree, cleanFolderByName, createCleanFolder, createSubfolder,
    createYaml, createJson, publishArtifact, setOpenView, waitForSearch, repoBase,
  };
}

export async function runWorkspaceCapture({
  name,
  viewport = { width: 1296, height: 824 },
  outputDir = USERGUIDE_IMG_DIR,
  extraArgs = {},
}, body) {
  const cfg = parseRunnerArgs(extraArgs);
  const { workspace, resource, localHost, values } = cfg;
  const storageState = resolve(RUNNER_DIR, `storageState.${workspace.hostname}.json`);
  await access(storageState).catch(() => {
    throw new Error(`No saved login for ${workspace.origin}. Run auth.mjs with CEDAR_BASE=${workspace.origin} first.`);
  });

  const runId = new Date().toISOString().replace(/[:.]/g, '-');
  const staging = resolve(FAIL_DIR, `${name}-${runId}`);
  await mkdir(staging, { recursive: true });

  const browser = await chromium.launch({
    headless: !values.headed,
    handleSIGINT: false, handleSIGTERM: false, handleSIGHUP: false,
  });
  const interrupt = closeOnInterrupt(browser);
  const context = await browser.newContext({
    storageState,
    viewport,
    deviceScaleFactor: 2,
    colorScheme: 'light',
    ignoreHTTPSErrors: localHost,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);

  let auth = null;
  let homeId = null;
  page.on('request', (req) => {
    const h = req.headers().authorization;
    if (h?.startsWith('Bearer ')) auth = h;
    const m = req.url().match(/\/folders\/([^/?]+)\/contents/);
    if (m && !homeId) homeId = decodeURIComponent(m[1]);
  });

  const client = createApiClient(resource.origin);
  const images = [];
  const cleanups = [];
  const onCleanup = (fn) => cleanups.push(fn);

  async function capture(imgName, target = page, extra = {}) {
    await target.evaluate(() => document.fonts.ready);
    const menuOpen = await target.getByRole('group', { name: 'Artifact actions', exact: true }).isVisible().catch(() => false);
    if (!menuOpen) {
      const dismiss = target.getByRole('button', { name: 'Dismiss notification', exact: true });
      if (await dismiss.isVisible().catch(() => false)) {
        await dismiss.click().catch(() => {});
      }
    }
    await target.waitForTimeout(350);
    const filename = imgName.endsWith('.png') ? imgName : `${imgName}.png`;
    await target.screenshot({
      path: resolve(staging, filename),
      type: 'png',
      animations: 'disabled',
      caret: 'hide',
      ...extra,
    });
    images.push(filename);
    console.log(`  ✓ Captured ${filename}`);
  }

  let currentStep = 'sign-in';
  const step = (s) => { currentStep = s; console.log(`→ [${name}] ${s}`); };

  try {
    await page.goto(workspace.origin);
    await page.getByRole('button', { name: 'New', exact: true }).waitFor({ state: 'visible', timeout: 45_000 });
    if (!auth || !homeId) {
      throw new Error('Authenticated Workspace session did not reveal Bearer token and home folder.');
    }
    await body({
      ...cfg, browser, context, page, auth, homeId, client, capture, step, onCleanup, staging,
    });
    await mkdir(outputDir, { recursive: true });
    for (const filename of images) {
      await copyFile(resolve(staging, filename), resolve(outputDir, filename));
    }
    console.log(`Copied ${images.length} screenshots to ${outputDir}`);
  } catch (error) {
    if (interrupt.signal) {
      console.error(`Stopped by ${interrupt.signal} at "${currentStep}"`);
    } else {
      await page.screenshot({ path: resolve(staging, `FAILED-${currentStep.replace(/\W+/g, '-')}.png`) }).catch(() => {});
      await page.locator('body').ariaSnapshot()
        .then((s) => writeFile(resolve(staging, 'FAILED.aria.yml'), s)).catch(() => {});
      console.error(`Failed at "${currentStep}"; diagnostics in ${staging}`);
      console.error(error);
    }
    process.exitCode = interrupt.exitCode || 1;
  } finally {
    if (!values['no-teardown']) {
      for (const fn of cleanups.reverse()) {
        await fn().catch((e) => {
          console.error(`Cleanup error: ${e.message}`);
          process.exitCode ||= 1;
        });
      }
    }
    await browser.close().catch(() => {});
  }
}
