// Generates User Guide "Filling Out Metadata" screenshots against CEDAR
// Workspace's Metadata Editor (CEE):
//   miairr-instance-empty-20191119.png, metadata-empty-form.png,
//   metadata-filled-form.png, multientry-text-field-20191124.png,
//   multientry-text-field-copying-20191124.png, multientry-text-field-two-20191124.png,
//   multientry-text-field-array-20191124.png, entering-metadata-multiple-elements-20191126.png,
//   entering-metadata-multiple-free-text-20191126.png,
//   entering-metadata-dropdown-plain-20191126.png,
//   entering-metadata-dropdown-autocomplete-20191126.png,
//   entering-metadata-attribute-value-field-20191126.png
//
// Usage:
//   node manual-run-filling.mjs
//   node manual-run-filling.mjs --headed --no-teardown
import { runWorkspaceCapture, enc } from './workspace-lib.mjs';

async function cropAround(page, locator, capture, name, { padX = 20, padTop = 8, padBottom = 6, alsoInclude = null, clearHover = true } = {}) {
  if (clearHover) await page.mouse.move(2, 2);
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const box = await locator.boundingBox();
  const vp = page.viewportSize();
  if (!box || !vp) {
    await capture(name);
    return;
  }
  let left = box.x;
  let top = box.y;
  let right = box.x + box.width;
  let bottom = box.y + box.height;
  if (alsoInclude) {
    const b2 = await alsoInclude.boundingBox().catch(() => null);
    if (b2) {
      left = Math.min(left, b2.x);
      top = Math.min(top, b2.y);
      right = Math.max(right, b2.x + b2.width);
      bottom = Math.max(bottom, b2.y + b2.height);
    }
  }
  const x = Math.max(0, Math.floor(left - padX));
  const y = Math.max(0, Math.floor(top - padTop));
  const width = Math.min(vp.width - x, Math.ceil(right - left + padX * 2));
  const height = Math.min(vp.height - y, Math.ceil(bottom - top + padTop + padBottom));
  await capture(name, page, { clip: { x, y, width: Math.max(1, width), height: Math.max(1, height) } });
}

await runWorkspaceCapture({
  name: 'userguide-filling',
  viewport: { width: 1296, height: 900 },
}, async ({
  page, auth, homeId, workspace, client, capture, step, onCleanup,
}) => {
  const folderId = await client.createCleanFolder(auth, homeId, 'Filling Metadata Demo', 'Demo folder for metadata-entry screenshots');
  onCleanup(() => client.removeFolderTree(auth, folderId));

  // ── 1. Study template (empty & filled form) ────────────────────────────────
  const studyTpl = await client.createYaml(auth, 'templates', folderId, [
    'type: template',
    'name: "Study"',
    'description: "A basic template describing a research study."',
    'children:',
    '  - key: "studyName"',
    '    type: text-field',
    '    name: "Study Name"',
    '    description: "The full name of the study"',
    '    configuration:',
    '      required: true',
    '  - key: "numberOfParticipants"',
    '    type: numeric-field',
    '    name: "Number of Participants"',
    '    description: "How many participants are enrolled in the study"',
    '    datatype: xsd:decimal',
    '',
  ].join('\n'));

  step('metadata-empty-form');
  await page.goto(`${workspace.origin}/instances/create/${enc(studyTpl.id)}?folderId=${enc(folderId)}`);
  const cee = page.locator('cedar-embeddable-editor');
  await cee.waitFor({ state: 'visible' });
  await cee.getByLabel('Study Name', { exact: false }).first().waitFor({ state: 'visible', timeout: 20_000 });
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('metadata-empty-form');

  step('metadata-filled-form');
  await cee.getByLabel('Study Name', { exact: false }).first().fill('Wearable Sensor Pilot Study');
  await cee.getByLabel('Number of Participants', { exact: false }).first().fill('40');
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('metadata-filled-form');

  // ── 2. MiAIRR-style template (opened via web link) ─────────────────────────
  const miairrTpl = await client.createYaml(auth, 'templates', folderId, [
    'type: template',
    'name: "AIRR Study (MiAIRR)"',
    'description: "Adaptive Immune Receptor Repertoire minimum information template."',
    'children:',
    '  - key: "studyId"',
    '    type: text-field',
    '    name: "Study ID"',
    '    description: "Unique identifier assigned to the study"',
    '    configuration:',
    '      required: true',
    '  - key: "studyTitle"',
    '    type: text-field',
    '    name: "Study Title"',
    '    description: "Descriptive title of the AIRR study"',
    '    configuration:',
    '      required: true',
    '  - key: "studyType"',
    '    type: text-field',
    '    name: "Study Type"',
    '    description: "Experimental design or study category"',
    '  - key: "inclusionCriteria"',
    '    type: text-area-field',
    '    name: "Inclusion / Exclusion Criteria"',
    '    description: "Criteria for subject selection"',
    '',
  ].join('\n'));

  step('miairr-instance-empty');
  page.once('dialog', (d) => d.accept().catch(() => {}));
  await page.goto(`${workspace.origin}/instances/create/${enc(miairrTpl.id)}?folderId=${enc(folderId)}`);
  await cee.waitFor({ state: 'visible' });
  await cee.getByLabel('Study ID', { exact: false }).first().waitFor({ state: 'visible', timeout: 20_000 });
  await page.evaluate(() => document.activeElement?.blur?.());
  await capture('miairr-instance-empty-20191119');

  // ── 3. Rich controls template: multi-entry text, multi-element, controlled dropdown, attribute-value ──
  const controlsTpl = await client.createYaml(auth, 'templates', folderId, [
    'type: template',
    'name: "Metadata Controls Demo"',
    'description: "Demonstrates multi-value fields, repeatable elements, controlled terms, and attribute-value fields."',
    'children:',
    '  - key: "multiText"',
    '    type: text-field',
    '    name: "Multi-Entry Text Field"',
    '    description: "Enter one or more text values"',
    '    configuration:',
    '      multiple: true',
    '      minItems: 1',
    '  - key: "bioSample"',
    '    type: element',
    '    name: "BioSample for AIRR NCBI"',
    '    description: "Repeatable subject and sample group"',
    '    configuration:',
    '      multiple: true',
    '      minItems: 1',
    '    children:',
    '      - key: "subjectId"',
    '        type: text-field',
    '        name: "Subject ID"',
    '        configuration:',
    '          required: true',
    '      - key: "organism"',
    '        type: text-field',
    '        name: "Organism"',
    '  - key: "keywords"',
    '    type: text-field',
    '    name: "Keywords"',
    '    description: "Multiple free-text keywords describing the dataset"',
    '    configuration:',
    '      multiple: true',
    '      minItems: 1',
    '  - key: "disease"',
    '    type: controlled-term-field',
    '    name: "Disease"',
    '    description: "Select a disease term from the Human Disease Ontology (DOID)"',
    '    datatype: iri',
    '    values:',
    '      - type: branch',
    '        sourceAcronym: "DOID"',
    '        sourceName: "Human Disease Ontology"',
    '        termBaseIri: "http://purl.obolibrary.org/obo/DOID_4"',
    '        termBaseLabel: "disease"',
    '        termMaxDepth: 0',
    '  - key: "extraAttributes"',
    '    type: attribute-value-field',
    '    name: "Additional Attributes"',
    '    description: "Add custom name-value pairs"',
    '',
  ].join('\n'));

  page.once('dialog', (d) => d.accept().catch(() => {}));
  await page.goto(`${workspace.origin}/instances/create/${enc(controlsTpl.id)}?folderId=${enc(folderId)}`);
  await cee.waitFor({ state: 'visible' });
  await cee.getByText('Multi-Entry Text Field', { exact: false }).first().waitFor({ state: 'visible', timeout: 20_000 });
  await page.waitForTimeout(400);

  // Multi-entry text field sequence (4 shots)
  const multiFieldBox = cee.locator('app-cedar-component-renderer').filter({ hasText: 'Multi-Entry Text Field' }).first();
  const multiInput = multiFieldBox.locator('input, textarea').first();

  step('multientry-text-field');
  await multiInput.fill('First text field entry');
  await page.evaluate(() => document.activeElement?.blur?.());
  await cropAround(page, multiFieldBox, capture, 'multientry-text-field-20191124');

  step('multientry-text-field-copying');
  const copyBtn = multiFieldBox.getByRole('button', { name: 'Add copy of this instance', exact: true });
  await copyBtn.hover();
  await page.waitForTimeout(450);
  await cropAround(page, multiFieldBox, capture, 'multientry-text-field-copying-20191124', { clearHover: false, padBottom: 34 });

  step('multientry-text-field-two');
  await copyBtn.click();
  await page.waitForTimeout(350);
  await multiInput.fill('Second entry');
  await page.evaluate(() => document.activeElement?.blur?.());
  await cropAround(page, multiFieldBox, capture, 'multientry-text-field-two-20191124');

  step('multientry-text-field-array');
  await multiFieldBox.getByRole('button', { name: 'Add empty instance here', exact: true }).click();
  await page.waitForTimeout(300);
  await multiInput.fill('Third entry');
  await page.evaluate(() => document.activeElement?.blur?.());
  await cropAround(page, multiFieldBox, capture, 'multientry-text-field-array-20191124');

  // Multiple elements
  step('entering-metadata-multiple-elements');
  const elemBox = cee.locator('app-cedar-component-renderer').filter({ hasText: 'BioSample for AIRR NCBI' }).first();
  await elemBox.getByLabel('Subject ID', { exact: false }).first().fill('SUBJ-001');
  await elemBox.getByLabel('Organism', { exact: false }).first().fill('Homo sapiens');
  await elemBox.getByRole('button', { name: 'Add empty instance here', exact: true }).first().click();
  await page.waitForTimeout(350);
  await elemBox.getByLabel('Subject ID', { exact: false }).first().fill('SUBJ-002');
  await elemBox.getByLabel('Organism', { exact: false }).first().fill('Homo sapiens');
  await page.evaluate(() => document.activeElement?.blur?.());
  await cropAround(page, elemBox, capture, 'entering-metadata-multiple-elements-20191126');

  // Multiple free-text fields
  step('entering-metadata-multiple-free-text');
  const kwBox = cee.locator('app-cedar-component-renderer').filter({ hasText: 'Keywords' }).first();
  const kwInput = kwBox.locator('input, textarea').first();
  await kwInput.fill('genomics');
  const kwAdd = kwBox.getByRole('button', { name: 'Add empty instance here', exact: true });
  await kwAdd.click();
  await page.waitForTimeout(250);
  await kwInput.fill('immunology');
  await kwAdd.click();
  await page.waitForTimeout(250);
  await kwInput.fill('repertoire sequencing');
  await page.evaluate(() => document.activeElement?.blur?.());
  await cropAround(page, kwBox, capture, 'entering-metadata-multiple-free-text-20191126');

  // Controlled-term dropdown plain & autocomplete (scroll Disease near top so menu opens downward)
  step('entering-metadata-dropdown-plain');
  const diseaseBox = cee.locator('app-cedar-component-renderer').filter({ hasText: 'Disease' }).first();
  await diseaseBox.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(250);
  const diseaseInput = diseaseBox.getByRole('combobox').or(diseaseBox.locator('input')).first();
  await diseaseInput.click();
  const listbox = page.locator('[role="listbox"].mat-mdc-autocomplete-panel, .cdk-overlay-pane [role="listbox"]').last();
  await page.getByRole('option').first().waitFor({ state: 'visible', timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(450);
  await cropAround(page, diseaseBox, capture, 'entering-metadata-dropdown-plain-20191126', {
    alsoInclude: listbox, padBottom: 14, clearHover: false,
  });

  step('entering-metadata-dropdown-autocomplete');
  await diseaseInput.fill('');
  await diseaseInput.pressSequentially('asthma', { delay: 60 });
  await page.getByRole('option', { name: 'asthma', exact: true }).first().waitFor({ state: 'visible', timeout: 20_000 });
  await page.getByRole('option', { name: 'Searching…', exact: true }).waitFor({ state: 'hidden' }).catch(() => {});
  await page.waitForTimeout(350);
  await cropAround(page, diseaseBox, capture, 'entering-metadata-dropdown-autocomplete-20191126', {
    alsoInclude: listbox, padBottom: 14, clearHover: false,
  });
  await page.getByRole('option', { name: 'asthma', exact: true }).first().click();

  // Attribute-value field
  step('entering-metadata-attribute-value-field');
  const avBox = cee.locator('app-cedar-component-renderer').filter({ hasText: 'Additional Attributes' }).first();
  await avBox.scrollIntoViewIfNeeded();
  await avBox.getByRole('button', { name: 'Add empty instance here', exact: true }).click();
  await page.waitForTimeout(350);
  const avInputs = avBox.locator('input');
  await avInputs.nth(0).waitFor({ state: 'visible', timeout: 10_000 });
  await avInputs.nth(0).fill('Sequencing Platform');
  await avInputs.nth(1).fill('Illumina NovaSeq 6000');
  await page.evaluate(() => document.activeElement?.blur?.());
  await cropAround(page, avBox, capture, 'entering-metadata-attribute-value-field-20191126');
});
