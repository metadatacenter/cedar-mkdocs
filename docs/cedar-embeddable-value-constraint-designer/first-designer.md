# Your First Embedded Value Constraint Designer

A working setup needs the CEVCD bundle, either custom element, and access to a
compatible CEDAR terminology service for controlled-term search.

## Install the Component

Install [`cedar-embeddable-value-constraint-designer`](https://www.npmjs.com/package/cedar-embeddable-value-constraint-designer)
and keep the pinned version in your application's lockfile:

```shell
npm install --save-exact cedar-embeddable-value-constraint-designer
```

To check the current stable release:

```shell
npm view cedar-embeddable-value-constraint-designer version
```

Development snapshots are published to CEDAR Nexus under
`@org.metadatacenter/cedar-embeddable-value-constraint-designer`.

The package contains:

| File | Purpose |
|---|---|
| `cedar-embeddable-value-constraint-designer.js` | Self-contained bundle registering both `<cedar-embeddable-value-constraint-designer>` and `<cedar-embeddable-term-picker>`, including fonts. |
| `cedar-embeddable-value-constraint-designer.host-fonts.js` | Alternative bundle for pages that already register CEDAR fonts globally. |
| `cedar-embeddable-value-constraint-designer.d.ts` and `search/*.d.ts` | TypeScript declarations for both custom elements and all public types. |
| `bundle-manifest.json`, `bundle-manifest.host-fonts.json` | Digests and byte counts for the two bundles. |
| `integration.mjs`, `integration-manifest.json`, `integration-licenses.txt` | Module for coordinated Angular builds with matching runtime dependencies, its manifest, and third-party licenses. |
| `README.md`, `CHANGELOG.md` | Package and release documentation. |
| `license.txt` | BSD 2-Clause license. |

Copy `node_modules/cedar-embeddable-value-constraint-designer/cedar-embeddable-value-constraint-designer.js`
to `assets/cedar-embeddable-value-constraint-designer.js` in your web application's
public directory. Load it as a classic script with an ordinary `<script>` tag.

Review the
[release notes](https://github.com/metadatacenter/cedar-embeddable-value-constraint-designer/releases)
before upgrading. Load only one bundle variant;
[Configuration and Appearance](configuration.md#hosts-that-supply-cedar-fonts)
explains the host-font option.

## Connect a Terminology Service

Controlled-term search speaks to the **CEDAR terminology server**, rather than
directly to BioPortal. It needs the version-aware search API, including
`POST /search` and the associated hierarchy and version routes. For a local server,
see [native setup](../install-developer/microservices.md#version-aware-terminology-search)
or [Docker setup](../install-docker/configuration.md#version-aware-terminology-search).

The examples below assume your application proxies `/terminology/` to that
service. Configure this route first, or replace `terminologyBaseUrl` with the
absolute base URL of your deployment. A different origin must allow the host's
requests through CORS. Keep upstream service credentials on the server.

## Author a Standalone Value Constraint

Save this page alongside `assets` and serve it through your HTTP server:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Value Constraint Designer</title>
  </head>
  <body>
    <h1>Author a Value Constraint</h1>
    <p id="status" aria-live="polite">Initializing…</p>
    <cedar-embeddable-value-constraint-designer></cedar-embeddable-value-constraint-designer>

    <script src="./assets/cedar-embeddable-value-constraint-designer.js"></script>
    <script type="module">
      await customElements.whenDefined('cedar-embeddable-value-constraint-designer');
      const designer = document.querySelector('cedar-embeddable-value-constraint-designer');
      const status = document.querySelector('#status');

      designer.config = { terminologyBaseUrl: new URL('/terminology/', location.origin).href };
      designer.addEventListener('artifactChange', (event) => {
        console.log('Current value constraint artifact:', event.detail);
      });
      designer.addEventListener('validationChange', (event) => {
        status.textContent = event.detail.canSave
          ? 'Ready to save.'
          : `${event.detail.issues.length} validation issue(s).`;
      });

      designer.newArtifact('iri');
    </script>
  </body>
</html>
```

Pass `'iri'`, `'text'`, `'numeric'`, `'temporal'`, `'duration'`, or `'boolean'` to
`newArtifact()`, or load an existing JSON-LD object or YAML string with
`designer.loadArtifact(source)`. See
[Artifacts and Validation](artifacts-and-validation.md) for save readiness,
exact-number serialization, and server findings, and
[Composition, Term Preview, and Revisions](composition-and-revisions.md) to
wire host callbacks for referenced value constraints, term preview, and version
diffs.

## Embed the Sibling Term Picker

The same bundle also registers `<cedar-embeddable-term-picker>` for hosts that
want controlled-term or ontology-property selection without the full value-constraint
artifact editor:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Choose a vocabulary</title>
  </head>
  <body>
    <h1>Choose a vocabulary</h1>
    <p id="selection-status" aria-live="polite">No selection applied.</p>
    <cedar-embeddable-term-picker></cedar-embeddable-term-picker>

    <script src="./assets/cedar-embeddable-value-constraint-designer.js"></script>
    <script type="module">
      await customElements.whenDefined('cedar-embeddable-term-picker');
      const picker = document.querySelector('cedar-embeddable-term-picker');
      const status = document.querySelector('#selection-status');

      picker.terminologyBaseUrl = new URL('/terminology/', location.origin).href;
      picker.termTypes = ['ontology', 'branch', 'class', 'valueSet'];
      picker.constraintSet = { constraints: [], actions: [] };

      picker.addEventListener('constraintsSelected', (event) => {
        console.log('Constraints ready for the host:', event.detail);
        const count = event.detail.constraints.length;
        status.textContent = `${count} constraint${count === 1 ? '' : 's'} selected.`;
      });
      picker.addEventListener('cancelled', () => {
        status.textContent = 'Selection cancelled; the host keeps its previous constraints.';
      });

      picker.query = 'melanoma';
    </script>
  </body>
</html>
```

Wait for `customElements.whenDefined()` before assigning JavaScript properties.
Arrays, objects, and numbers (`config`, `artifact`, `termTypes`, `maximumTerms`,
`constraintSet`, `sources`, `fieldConstraints`) are properties rather than HTML
attributes.

## Use CEVCD With CED and CEE

The [CEDAR Embeddable Designer (CED)](../cedar-embeddable-designer/index.md)
integrates `<cedar-embeddable-term-picker>` into template, element, and field
authoring. Load the CEVCD bundle alongside CED and configure CED's terminology
endpoint; CED manages the embedded picker and applies its selections to the field
definition. See
[Your First Embedded Designer](../cedar-embeddable-designer/first-designer.md)
for that setup.

The host saves templates and supplies them to the
[CEDAR Embeddable Editor (CEE)](../cedar-embeddable-editor/index.md) for metadata
entry. Continue with
[Your First Embedded Editor](../cedar-embeddable-editor/first-editor.md)
to collect metadata from a finished template.
