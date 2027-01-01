// Generates User Guide screenshots for Accounts & Logging In, Your CEDAR Workspace,
// Managing Resources, OpenView, Finding Resources, and Viewing Resource Information
// against a live CEDAR Workspace / Designer / OpenView stack.
//
// Usage:
//   node manual-run.mjs
//   node manual-run.mjs --only=auth,workspace,finding,viewing
//   node manual-run.mjs --headed --no-teardown
import { runWorkspaceCapture, enc } from './workspace-lib.mjs';

await runWorkspaceCapture({
  name: 'userguide-core',
  viewport: { width: 1296, height: 824 },
}, async ({
  browser, page, auth, homeId, workspace, designer, openview, localHost,
  client, capture, step, onCleanup, wants,
}) => {
  // ── 1. Accounts & Logging In (unauthenticated Keycloak screens) ────────────
  if (wants('auth')) {
    step('auth');
    const anonContext = await browser.newContext({
      viewport: { width: 900, height: 1020 },
      deviceScaleFactor: 2,
      colorScheme: 'light',
      ignoreHTTPSErrors: localHost,
    });
    try {
      const anonPage = await anonContext.newPage();
      await anonPage.goto(workspace.origin, { waitUntil: 'networkidle' });
      await anonPage.locator('#username, input[name="username"]').first().waitFor({ state: 'visible', timeout: 30_000 });
      await anonPage.evaluate(() => document.activeElement?.blur?.());
      await anonPage.waitForTimeout(400);
      const loginCard = anonPage.locator('.card-pf, #kc-content, .login-pf-page').first();
      const loginBox = await loginCard.boundingBox().catch(() => null);
      if (loginBox && loginBox.width > 200 && loginBox.height > 200) {
        const pad = 28;
        await capture('login', anonPage, {
          clip: {
            x: Math.max(0, Math.floor(loginBox.x - pad)),
            y: Math.max(0, Math.floor(loginBox.y - pad)),
            width: Math.min(900 - Math.max(0, Math.floor(loginBox.x - pad)), Math.ceil(loginBox.width + pad * 2)),
            height: Math.min(1020 - Math.max(0, Math.floor(loginBox.y - pad)), Math.ceil(loginBox.height + pad * 2)),
          },
        });
      } else {
        await capture('login', anonPage);
      }

      await anonPage.getByRole('link', { name: /register/i }).first().click();
      await anonPage.locator('#firstName, input[name="firstName"]').first().waitFor({ state: 'visible', timeout: 30_000 });
      await anonPage.evaluate(() => document.activeElement?.blur?.());
      await anonPage.waitForTimeout(400);
      const regCard = anonPage.locator('.card-pf, #kc-content, .login-pf-page').first();
      const regBox = await regCard.boundingBox().catch(() => null);
      if (regBox && regBox.width > 200 && regBox.height > 200) {
        const pad = 28;
        await capture('create_account1', anonPage, {
          clip: {
            x: Math.max(0, Math.floor(regBox.x - pad)),
            y: Math.max(0, Math.floor(regBox.y - pad)),
            width: Math.min(900 - Math.max(0, Math.floor(regBox.x - pad)), Math.ceil(regBox.width + pad * 2)),
            height: Math.min(1020 - Math.max(0, Math.floor(regBox.y - pad)), Math.ceil(regBox.height + pad * 2)),
          },
        });
      } else {
        await capture('create_account1', anonPage);
      }
    } finally {
      await anonContext.close();
    }
  }

  // Create clean demo folder for Workspace, Managing, OpenView, Finding, Viewing
  const folderId = await client.createCleanFolder(auth, homeId, 'Study Folder', 'Study templates and metadata instances');
  onCleanup(() => client.removeFolderTree(auth, folderId));
  const archiveSubId = await client.createSubfolder(auth, folderId, 'Archive', 'Archived study templates');

  const studyTpl = await client.createYaml(auth, 'templates', folderId, [
    'type: template',
    'name: "Study"',
    'description: "A basic template describing a research study."',
    'children:',
    '  - key: "studyName"',
    '    type: text-field',
    '    name: "Study Name"',
    '    description: "The full name of the study"',
    '  - key: "numberOfParticipants"',
    '    type: numeric-field',
    '    name: "Number of Participants"',
    '    description: "How many participants are enrolled in the study"',
    '    datatype: xsd:decimal',
    '',
  ].join('\n'));

  const studyInst = await client.createYaml(auth, 'template-instances', folderId, [
    'type: instance',
    'name: "Study metadata"',
    `isBasedOn: "${studyTpl.id}"`,
    'children:',
    '  studyName:',
    '    value: "Wearable Sensor Pilot Study"',
    '  numberOfParticipants:',
    '    value: "40"',
    '    datatype: xsd:decimal',
    '',
  ].join('\n'));

  // Helper to toggle the right Information panel to a known state
  async function setInfoPanel(open) {
    const toggle = page.locator('[aria-controls="workspace-information"]');
    await toggle.waitFor({ state: 'visible' });
    const expanded = await toggle.getAttribute('aria-expanded');
    if ((open && expanded !== 'true') || (!open && expanded === 'true')) {
      await toggle.click();
      await page.waitForTimeout(300);
    }
  }

  // ── 2. Workspace overview, cards, info panel, resource menu, destination, OpenView menu ──
  if (wants('workspace')) {
    step('workspace-overview');
    const listUrl = `${workspace.origin}/dashboard?${new URLSearchParams({ folderId, sort: 'name', view: 'list' })}`;
    await page.goto(listUrl);
    await page.locator(`[data-resource-id="${studyTpl.id}"]`).waitFor({ state: 'visible' });
    await setInfoPanel(false);
    await capture('workspace-overview');

    step('workspace-cards');
    const gridUrl = `${workspace.origin}/dashboard?${new URLSearchParams({ folderId, sort: 'name', view: 'grid' })}`;
    await page.goto(gridUrl);
    await page.locator(`[data-resource-id="${studyTpl.id}"]`).waitFor({ state: 'visible' });
    await setInfoPanel(false);
    await capture('workspace-cards');

    step('workspace-info-panel');
    await page.goto(listUrl);
    await page.locator(`[data-resource-id="${studyTpl.id}"]`).waitFor({ state: 'visible' });
    await setInfoPanel(true);
    await page.locator(`tbody tr[data-resource-id="${studyTpl.id}"] td`).nth(1).click();
    await page.locator('.information').filter({ hasText: 'Study' }).waitFor({ state: 'visible' });
    await page.locator('.information').getByText('Study metadata').first().waitFor({ state: 'visible' });
    await capture('workspace-info-panel');

    step('resource-menu');
    await setInfoPanel(false);
    const actionsBtn = page.getByRole('button', { name: 'Actions for Study', exact: true });
    await actionsBtn.click();
    const populateBtn = page.getByRole('button', { name: 'Populate', exact: true });
    await populateBtn.waitFor({ state: 'visible' });
    await capture('resource-menu');

    step('enable-openview-menu-20190908');
    const openMenu = page.getByRole('group', { name: 'Artifact actions', exact: true });
    const menuBox = await openMenu.boundingBox().catch(() => null);
    if (menuBox && menuBox.width > 80 && menuBox.height > 100) {
      await capture('enable-openview-menu-20190908', page, {
        clip: {
          x: Math.max(0, Math.floor(menuBox.x - 4)),
          y: Math.max(0, Math.floor(menuBox.y - 2)),
          width: Math.ceil(menuBox.width + 8),
          height: Math.ceil(menuBox.height + 6),
        },
      });
    } else {
      await capture('enable-openview-menu-20190908');
    }

    step('destination-dialog');
    await page.getByRole('button', { name: 'Move', exact: true }).click();
    const moveDialog = page.getByRole('dialog').last();
    await moveDialog.waitFor({ state: 'visible' });
    await moveDialog.getByText('Archive').first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(350);
    await capture('destination-dialog');
    await page.keyboard.press('Escape');
  }

  // ── 3. Finding Resources (search, sort, filter, more-filters, more-filters-set, field_search_example_1/2) ──
  if (wants('finding')) {
    step('finding-seed');
    const abFolderId = await client.createSubfolder(auth, folderId, 'Antibody Study', 'Antibody research artifacts');
    const abTpl = await client.createYaml(auth, 'templates', abFolderId, [
      'type: template',
      'name: "Antibody Experiment"',
      'description: "Metadata template for an antibody validation experiment."',
      'children:',
      '  - key: "antibodyName"',
      '    type: text-field',
      '    name: "Antibody Name"',
      '    description: "Name of the antibody"',
      '',
    ].join('\n'));
    await client.createYaml(auth, 'template-elements', abFolderId, [
      'type: element',
      'name: "Antibody Specificity"',
      'description: "Reusable element describing antibody target specificity."',
      'children:',
      '  - key: "targetAntigen"',
      '    type: text-field',
      '    name: "Target Antigen"',
      '',
    ].join('\n'));
    await client.createYaml(auth, 'template-fields', abFolderId, [
      'type: text-field',
      'name: "Antibody Catalog Number"',
      'description: "Vendor catalog number for an antibody reagent."',
      '',
    ].join('\n'));
    await client.createYaml(auth, 'template-fields', abFolderId, [
      'type: text-field',
      'name: "Antibody Clone ID"',
      'description: "Clone identifier for a monoclonal antibody."',
      '',
    ].join('\n'));
    await client.createYaml(auth, 'template-instances', abFolderId, [
      'type: instance',
      'name: "Antibody Validation Metadata"',
      `isBasedOn: "${abTpl.id}"`,
      'children:',
      '  antibodyName:',
      '    value: "Anti-CD20 Monoclonal"',
      '',
    ].join('\n'));
    await client.createYaml(auth, 'template-instances', abFolderId, [
      'type: instance',
      'name: "Antibody Lot 042 Metadata"',
      `isBasedOn: "${abTpl.id}"`,
      'children:',
      '  antibodyName:',
      '    value: "Anti-PD-1 Clone J116"',
      '',
    ].join('\n'));

    await client.waitForSearch(auth, 'Antibody', [
      'Antibody Experiment',
      'Antibody Specificity',
      'Antibody Catalog Number',
      'Antibody Validation Metadata',
    ]);

    step('search');
    await page.goto(`${workspace.origin}/dashboard?${new URLSearchParams({ search: 'Antibody', sort: 'name', view: 'grid' })}`);
    await page.locator('tbody tr').first().waitFor({ state: 'visible', timeout: 20_000 });
    await setInfoPanel(false);
    await capture('search');

    step('sort');
    const sortBtn = page.locator('cedar-sort-menu summary, cedar-sort-menu button').first();
    await sortBtn.click();
    await page.waitForTimeout(300);
    await capture('sort');
    await page.keyboard.press('Escape');

    step('filter');
    await page.getByRole('button', { name: 'Type', exact: true }).click();
    const typePopover = page.getByRole('dialog', { name: /Type/i });
    await typePopover.waitFor({ state: 'visible' });
    // Check Template, Element, and Instance (leaving Field unchecked as the prose describes)
    for (const label of ['Template', 'Element', 'Instance']) {
      const cb = typePopover.getByLabel(label, { exact: false }).first();
      if (await cb.isVisible().catch(() => false)) {
        if (!(await cb.isChecked())) await cb.check();
      }
    }
    await page.waitForTimeout(300);
    await capture('filter');
    await page.keyboard.press('Escape');

    // The address sets these filters, because applying one in its popover saves it in the account's profile.
    step('more-filters');
    const selector = (id) => id.split('/').slice(-2).join('/');
    const listingUrl = (query) => `${workspace.origin}/dashboard?${new URLSearchParams({ sort: 'name', view: 'list', ...query })}`;
    await page.goto(listingUrl({ folderId }));
    await page.locator(`[data-resource-id="${abFolderId}"]`).first().waitFor({ state: 'visible', timeout: 20_000 });
    await setInfoPanel(false);
    await page.getByRole('button', { name: 'More filters', exact: true }).click();
    const filterMenu = page.getByRole('dialog', { name: 'More filters', exact: true });
    await filterMenu.getByRole('button', { name: 'Show all 18 filters', exact: true }).click();
    await filterMenu.getByRole('button', { name: 'Show fewer', exact: true }).waitFor({ state: 'visible' });
    await page.evaluate(() => document.activeElement?.blur?.());
    await capture('more-filters');
    await page.keyboard.press('Escape');

    step('more-filters-set');
    await page.goto(listingUrl({ folderId, is_based_on: selector(abTpl.id), field: 'Antibody Name|CD20' }));
    await page.locator('tbody tr', { hasText: 'Antibody Validation Metadata' }).waitFor({ state: 'visible', timeout: 20_000 });
    await setInfoPanel(false);
    await page.locator('cedar-filter-chip').getByRole('button', { name: /^Field Antibody Name/ }).click();
    await page.getByRole('dialog', { name: 'Filter by Field value', exact: true }).waitFor({ state: 'visible' });
    await capture('more-filters-set');
    await page.keyboard.press('Escape');

    // Dataset template + instance matching the exact field_search_example_1/2 examples
    step('field_search_examples');
    const dsTpl = await client.createYaml(auth, 'templates', folderId, [
      'type: template',
      'name: "Dataset"',
      'description: "Example dataset template for field search queries."',
      'children:',
      '  - key: "title"',
      '    type: text-field',
      '    name: "Title"',
      '  - key: "description"',
      '    type: text-field',
      '    name: "Description"',
      '  - key: "publisher"',
      '    type: text-field',
      '    name: "Publisher"',
      '    prefLabel: "Publishing Institution"',
      '  - key: "contactEmail"',
      '    type: email-field',
      '    name: "Contact Email"',
      '  - key: "url"',
      '    type: link-field',
      '    name: "URL"',
      '  - key: "topic"',
      '    type: text-field',
      '    name: "Topic"',
      '    configuration:',
      '      multiple: true',
      '',
    ].join('\n'));

    const dsInst = await client.createYaml(auth, 'template-instances', folderId, [
      'type: instance',
      'name: "Dataset metadata"',
      `isBasedOn: "${dsTpl.id}"`,
      'children:',
      '  title:',
      '    value: "Demographic Statistics"',
      '  description:',
      '    value: "Demographic statistics broken down by ZIP code"',
      '  publisher:',
      '    value: "City of New York"',
      '  contactEmail:',
      '    value: "jsmith@example.com"',
      '  url:',
      '    id: "https://catalog.data.gov/dataset/demographic-statistics-by-zip-code-acfc9"',
      '  topic:',
      '    - value: "Statistics and probability"',
      '    - value: "Data acquisition"',
      '',
    ].join('\n'));

    await page.setViewportSize({ width: 1296, height: 960 });
    await page.goto(`${workspace.origin}/instances/edit/${enc(dsInst.id)}`);
    const cee = page.locator('cedar-embeddable-editor');
    await cee.waitFor({ state: 'visible' });
    await cee.getByLabel('Title', { exact: false }).first().waitFor({ state: 'visible', timeout: 20_000 });
    await page.waitForTimeout(500);
    await capture('field_search_example_1');

    await page.goto(`${designer.origin}/templates/edit/${enc(dsTpl.id)}`);
    await page.getByRole('textbox', { name: 'Template name', exact: true }).waitFor({ state: 'visible' });
    await page.getByRole('textbox', { name: 'Enter field name', exact: true }).nth(3).waitFor({ state: 'visible', timeout: 20_000 });
    await page.waitForTimeout(400);
    await capture('field_search_example_2');
    await page.setViewportSize({ width: 1296, height: 824 });
  }

  // ── 4. Viewing Resource Information (7 images) ─────────────────────────────
  if (wants('viewing')) {
    step('viewing-seed');
    const viewFolderId = await client.createSubfolder(auth, folderId, 'BioSample Example', 'Example artifacts for viewing resource information');
    const viewTpl = await client.createYaml(auth, 'templates', viewFolderId, [
      'type: template',
      'name: "NCBI BioSample - Human"',
      'description: "BioSample fields consistent with NCBI Human Package 1.0."',
      'children:',
      '  - key: "sampleName"',
      '    type: text-field',
      '    name: "Sample Name"',
      '    description: "Unique identifier for the biological sample"',
      '    configuration:',
      '      required: true',
      '  - key: "organism"',
      '    type: text-field',
      '    name: "Organism"',
      '    description: "Organism name, such as Homo sapiens"',
      '  - key: "subjectDetails"',
      '    type: element',
      '    name: "Subject Details"',
      '    description: "Demographic and clinical attributes of the donor"',
      '    children:',
      '      - key: "disease"',
      '        type: text-field',
      '        name: "Disease"',
      '        description: "Disease state of the subject"',
      '      - key: "tissue"',
      '        type: text-field',
      '        name: "Tissue"',
      '        description: "Anatomical tissue sampled"',
      '',
    ].join('\n'));

    const viewInst = await client.createYaml(auth, 'template-instances', viewFolderId, [
      'type: instance',
      'name: "NCBI BioSample - Human metadata"',
      `isBasedOn: "${viewTpl.id}"`,
      'children:',
      '  sampleName:',
      '    value: "BIOSAMPLE-H001"',
      '  organism:',
      '    value: "Homo sapiens"',
      '  subjectDetails:',
      '    children:',
      '      disease:',
      '        value: "Asthma"',
      '      tissue:',
      '        value: "Lung"',
      '',
    ].join('\n'));

    await client.createYaml(auth, 'template-elements', viewFolderId, [
      'type: element',
      'name: "Sample Provenance"',
      'description: "Collection date and laboratory origin."',
      'children:',
      '  - key: "collector"',
      '    type: text-field',
      '    name: "Collector"',
      '',
    ].join('\n'));
    await client.createYaml(auth, 'template-fields', viewFolderId, [
      'type: text-field',
      'name: "Accession ID"',
      'description: "External repository accession identifier."',
      '',
    ].join('\n'));

    // Template Designer full + header title + header status crops
    step('template-designer-example');
    await page.setViewportSize({ width: 1296, height: 920 });
    await page.goto(`${designer.origin}/templates/edit/${enc(viewTpl.id)}`);
    await page.getByRole('textbox', { name: 'Template name', exact: true }).waitFor({ state: 'visible' });
    await page.getByRole('textbox', { name: 'Element display name', exact: true }).first().waitFor({ state: 'visible', timeout: 20_000 });
    await page.waitForTimeout(400);
    await capture('template-designer-example-2019117');

    // Tight crop of Designer header left (Workspace + Template Designer)
    const dHeader = page.locator('header').first();
    const dBox = await dHeader.boundingBox();
    if (dBox) {
      await capture('template-designer-title-icon-2019117', page, {
        clip: { x: 0, y: 0, width: Math.min(460, Math.ceil(dBox.width)), height: Math.ceil(dBox.height) + 4 },
      });
      await capture('artifact-editor-artifact-status-good-2019117', page, {
        clip: {
          x: Math.max(0, Math.floor(dBox.width - 280)),
          y: 0,
          width: Math.min(280, Math.ceil(dBox.width)),
          height: Math.ceil(dBox.height) + 4,
        },
      });
    }

    // Metadata Editor full + header title crop
    step('metadata-editor-example');
    await page.goto(`${workspace.origin}/instances/edit/${enc(viewInst.id)}`);
    const cee = page.locator('cedar-embeddable-editor');
    await cee.waitFor({ state: 'visible' });
    await cee.getByLabel('Sample Name', { exact: false }).first().waitFor({ state: 'visible', timeout: 20_000 });
    await page.waitForTimeout(500);
    await capture('metadata-editor-example-2019117');

    const mHeader = page.locator('.editor-header, .topbar, header').first();
    const mBox = await mHeader.boundingBox();
    if (mBox) {
      await capture('metadata-editor-title-icon-2019117', page, {
        clip: { x: 0, y: 0, width: Math.min(480, Math.ceil(mBox.width)), height: Math.ceil(mBox.height) + 4 },
      });
    }
    await page.setViewportSize({ width: 1296, height: 824 });

    // OpenView template view
    step('openview-template-header-metadata');
    await client.publishArtifact(auth, 'templates', viewTpl.id, '1.0.0');
    await client.setOpenView(auth, 'templates', viewTpl.id, true);
    await page.goto(`${openview.origin}/templates/${enc(viewTpl.id)}`);
    await page.getByRole('heading', { name: 'NCBI BioSample - Human', exact: true }).waitFor({ state: 'visible', timeout: 20_000 });
    await page.waitForTimeout(500);
    await capture('openview-template-header-metadata-2019117');

    // Workspace with multiple resource types and Information panel open
    step('cedar-workspace-annotated');
    await page.goto(`${workspace.origin}/dashboard?${new URLSearchParams({ folderId: viewFolderId, sort: 'name', view: 'list' })}`);
    await page.locator(`[data-resource-id="${viewTpl.id}"]`).waitFor({ state: 'visible' });
    await setInfoPanel(true);
    await page.locator(`tbody tr[data-resource-id="${viewTpl.id}"] td`).nth(1).click();
    await page.locator('.information').filter({ hasText: 'NCBI BioSample - Human' }).waitFor({ state: 'visible' });
    await page.locator('.information').getByText('NCBI BioSample - Human metadata').first().waitFor({ state: 'visible' });
    await capture('cedar-workspace-annotated-20190911');
  }
});
