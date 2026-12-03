// Check the actual rendered version labels, including those inside CEE/CED shadow roots.
// Artifact and ontology versions are deliberately outside this selector.
export async function assertReleaseVersions(page) {
  const versions = [];
  for (const label of await page.locator('.brand-version, .designer-identity__version, .cee-version').all()) {
    if (!await label.isVisible()) continue;
    const version = (await label.textContent()).trim();
    if (!/^\d+\.\d+\.\d+$/.test(version)) {
      throw new Error(`Release capture requires stable application/component versions; found ${JSON.stringify(version)}.`);
    }
    versions.push(version);
  }
  if (!versions.length) throw new Error('Release capture found no visible application/component version label.');
  return versions;
}
