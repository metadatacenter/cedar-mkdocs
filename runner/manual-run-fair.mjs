// Generates User Guide "More FAIR Templates Using Semantics" screenshots against
// CEDAR Template Designer's controlled-term picker (CETP) and value-constraint picker:
//   search-for-terms-list-results-20191229.png
//   search-for-term-advanced-options-20191229.png
//   search-for-term-restrict-ontologies-20191229.png
//   search-for-terms-show-details-20191229.png
//   search-for-terms-open-branch-20191229.png
//   search-for-branch-20191229.png
//   select-branch-for-addition-20191229.png
//   search-for-ontology-20191229.png
//   search-for-value-set-20191229.png
//   arrange-terms-20210807.png
//
// Usage:
//   node manual-run-fair.mjs
//   node manual-run-fair.mjs --headed --no-teardown
import { runWorkspaceCapture, enc } from './workspace-lib.mjs';

const button = (scope, name) => scope.getByRole('button', { name, exact: true });

await runWorkspaceCapture({
  name: 'userguide-fair',
  viewport: { width: 1296, height: 920 },
}, async ({
  page, auth, homeId, designer, client, capture, step, onCleanup,
}) => {
  const folderId = await client.createCleanFolder(auth, homeId, 'FAIR Semantics Demo', 'Demo folder for controlled-term picker screenshots');
  onCleanup(() => client.removeFolderTree(auth, folderId));

  // Open a new template with a "Study Type" controlled-term field
  step('open-picker');
  await page.goto(`${designer.origin}/templates/create?folderId=${enc(folderId)}`);
  await page.getByRole('textbox', { name: 'Template name', exact: true }).waitFor({ state: 'visible' });
  await page.getByRole('textbox', { name: 'Template name', exact: true }).fill('Study Metadata');
  await button(page, 'Add field').click();
  await button(page, 'Controlled Terms').click();
  await page.getByRole('textbox', { name: 'Enter field name', exact: true }).first().fill('Study Type');
  const expandBtn = button(page, 'Expand field settings').first();
  if (await expandBtn.isVisible().catch(() => false)) await expandBtn.click();
  await page.getByRole('tab', { name: /^Constraint/i }).first().click();
  await page.getByRole('button', { name: /Select controlled-term constraints|Edit controlled-term constraints/i }).first().click();

  const dialog = page.getByRole('dialog', { name: 'Controlled-term constraints', exact: true });
  await dialog.waitFor({ state: 'visible' });
  const searchbox = dialog.getByRole('searchbox').first();
  await searchbox.waitFor({ state: 'visible' });

  const ontFilterBtn = () => dialog.locator('.narrowing .filter-chip button[aria-haspopup="dialog"]').first();

  async function settleSearch() {
    await page.waitForTimeout(450);
    await dialog.locator('.working').waitFor({ state: 'hidden' }).catch(() => {});
    await dialog.getByText('reading more…', { exact: true }).waitFor({ state: 'hidden' }).catch(() => {});
  }

  async function search(query, tab) {
    await searchbox.fill(query);
    await settleSearch();
    if (tab) {
      await dialog.getByRole('tab', { name: new RegExp(`^${tab}(?: |$)`) }).click();
      await settleSearch();
    }
  }

  // ── 1. Search results list for "Study Type" ────────────────────────────────
  step('search-for-terms-list-results');
  await search('Study Type', 'Terms');
  await dialog.getByRole('tabpanel').getByRole('button').first().waitFor({ state: 'visible', timeout: 25_000 });
  await capture('search-for-terms-list-results-20191229');

  // ── 2. Ontology filter / narrow-search panel open ──────────────────────────
  step('search-for-term-advanced-options');
  await ontFilterBtn().click();
  await dialog.locator('input[type="checkbox"]').first().waitFor({ state: 'visible', timeout: 15_000 });
  await capture('search-for-term-advanced-options-20191229');

  // ── 3. Narrowing search to specific ontologies ─────────────────────────────
  step('search-for-term-restrict-ontologies');
  const cbs = dialog.locator('input[type="checkbox"]');
  const cbCount = await cbs.count();
  let checked = 0;
  for (const acr of ['CTO', 'NCIT', 'OBI', 'EDAM', 'MESH']) {
    const match = dialog.getByRole('checkbox', { name: new RegExp(`^${acr}\\b`) }).first();
    if (await match.isVisible().catch(() => false)) {
      await match.check();
      checked++;
      if (checked >= 2) break;
    }
  }
  if (checked === 0 && cbCount > 0) {
    await cbs.first().check();
    if (cbCount > 1) await cbs.nth(1).check();
  }
  await page.waitForTimeout(300);
  await capture('search-for-term-restrict-ontologies-20191229');
  // Cancel or Clear the filter so subsequent searches are clean
  const clearOrCancel = dialog.getByRole('button', { name: /^(Cancel|Clear)$/i }).first();
  if (await clearOrCancel.isVisible().catch(() => false)) {
    await clearOrCancel.click();
  } else {
    await page.keyboard.press('Escape');
  }
  await settleSearch();

  // ── 4. Term details + Hierarchy tree ───────────────────────────────────────
  step('search-for-terms-show-details');
  const firstGroup = dialog.getByRole('button', { name: /in \d+ ontolog/i }).first();
  await firstGroup.waitFor({ state: 'visible', timeout: 20_000 });
  await firstGroup.click();
  const firstEntry = dialog.locator('.children button, .children.terms .opens').first();
  await firstEntry.waitFor({ state: 'visible', timeout: 15_000 });
  await firstEntry.click();
  await dialog.getByRole('heading', { name: /Term details/i }).waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
  await settleSearch();
  await capture('search-for-terms-show-details-20191229');

  // ── 5. Open branch in Hierarchy tree ───────────────────────────────────────
  step('search-for-terms-open-branch');
  await search('Study Type', 'Branches');
  const branchGroup = dialog.getByRole('button', { name: /\d+ ontolog/i }).first();
  await branchGroup.waitFor({ state: 'visible', timeout: 20_000 });
  await branchGroup.click();
  const branchEntry = dialog.locator('.children button').first();
  await branchEntry.waitFor({ state: 'visible', timeout: 15_000 });
  await branchEntry.click();
  await dialog.getByRole('list', { name: 'Hierarchy', exact: true }).waitFor({ state: 'visible', timeout: 20_000 }).catch(() => {});
  await settleSearch();
  await capture('search-for-terms-open-branch-20191229');

  // ── 6. Searching for a Branch in a specific ontology (DOID disease) ────────
  step('search-for-branch');
  await search('Human Disease Ontology', 'Ontologies');
  await dialog.getByRole('button', { name: /Human Disease Ontology\s*DOID/ }).first().waitFor({ state: 'visible', timeout: 20_000 });
  await ontFilterBtn().click();
  await dialog.getByRole('checkbox', { name: /DOID Human Disease Ontology/ }).first().check();
  await button(dialog, 'Apply').click();
  await settleSearch();
  await search('disease', 'Branches');
  await dialog.getByRole('button', { name: /disease\s+1 ontolog/i }).first().waitFor({ state: 'visible', timeout: 20_000 });
  await capture('search-for-branch-20191229');

  // ── 7. Selecting a branch for addition ─────────────────────────────────────
  step('select-branch-for-addition');
  await dialog.getByRole('button', { name: /disease\s+1 ontolog/i }).first().click();
  await dialog.getByRole('button', { name: /^DOID\s*· Human Disease Ontology/ }).first().click();
  await dialog.getByRole('list', { name: 'Hierarchy', exact: true }).waitFor({ state: 'visible', timeout: 20_000 });
  await button(dialog, 'Select').waitFor({ state: 'visible' });
  await settleSearch();
  await capture('select-branch-for-addition-20191229');

  // Select this branch so we can demonstrate excluding terms on the constraint row
  await button(dialog, 'Select').click();
  await dialog.getByRole('region', { name: 'Field constraints' }).getByText(/disease/i).first().waitFor({ state: 'visible' });

  // ── 8. Excluding / customizing terms on a selected constraint ──────────────
  step('arrange-terms');
  const constraintToggle = dialog.locator('.constraint-toggle').first();
  if (await constraintToggle.isVisible().catch(() => false)) {
    await constraintToggle.click();
    await page.waitForTimeout(400);
    const excludeInput = dialog.locator('input[aria-label*="exclude" i], input[placeholder*="exclude" i]').first();
    if (await excludeInput.isVisible().catch(() => false)) {
      await excludeInput.scrollIntoViewIfNeeded();
      await excludeInput.fill('http://purl.obolibrary.org/obo/DOID_0050117');
      const excludeBtn = dialog.getByRole('button', { name: 'Exclude', exact: true }).first();
      if (await excludeBtn.isVisible().catch(() => false)) {
        await excludeBtn.click();
        await page.waitForTimeout(400);
      }
    }
  }
  const constraintsRegion = dialog.getByRole('region', { name: 'Field constraints' }).first();
  await constraintsRegion.scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(350);
  const cBox = await constraintsRegion.boundingBox().catch(() => null);
  const vp = page.viewportSize();
  if (cBox && vp && cBox.height > 120) {
    const pad = 16;
    const x = Math.max(0, Math.floor(cBox.x - pad));
    const y = Math.max(0, Math.floor(cBox.y - pad));
    await capture('arrange-terms-20210807', page, {
      clip: {
        x, y,
        width: Math.min(vp.width - x, Math.ceil(cBox.width + pad * 2)),
        height: Math.min(vp.height - y, Math.ceil(cBox.height + pad * 2)),
      },
    });
  } else {
    await capture('arrange-terms-20210807');
  }

  // Clear DOID ontology filter before searching Ontologies
  const chipClear = dialog.locator('.narrowing .filter-chip button[aria-label*="Clear" i]').first();
  if (await chipClear.isVisible().catch(() => false)) {
    await chipClear.click();
  } else {
    await ontFilterBtn().click();
    const clearOnt = dialog.getByRole('button', { name: /Clear/i }).first();
    if (await clearOnt.isVisible().catch(() => false)) await clearOnt.click();
    if (await button(dialog, 'Apply').isVisible().catch(() => false)) await button(dialog, 'Apply').click();
  }
  await settleSearch();

  // ── 9. Searching for Ontologies ────────────────────────────────────────────
  step('search-for-ontology');
  await search('Disease Ontology', 'Ontologies');
  await dialog.getByRole('button', { name: /Human Disease Ontology\s*DOID/ }).first().waitFor({ state: 'visible', timeout: 20_000 });
  await capture('search-for-ontology-20191229');

  // Close the term picker and open the published value constraint picker for reusable value sets
  await button(dialog, 'Cancel').click();
  await dialog.waitFor({ state: 'hidden' });

  // ── 10. Searching for published Value Constraints / Value Sets ─────────────
  step('search-for-value-set');
  await page.getByRole('button', { name: /Use published value constraint/i }).click();
  const vcDialog = page.getByRole('dialog').last();
  await vcDialog.waitFor({ state: 'visible' });
  const vcSearch = vcDialog.getByRole('searchbox').or(vcDialog.locator('input[type="search"], input[type="text"]')).first();
  await vcSearch.fill('Study');
  await page.waitForTimeout(1500);
  await capture('search-for-value-set-20191229');
});
