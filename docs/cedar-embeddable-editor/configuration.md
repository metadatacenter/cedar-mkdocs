# Configuration

Assign configuration as a JavaScript object after the element is registered
and before supplying its template or instance. All keys are optional:

```javascript
cee.config = {
  terminologyBaseUrl: 'https://terminology.example.org/',
  bridgeBaseUrl: 'https://bridge.example.org/',
};
```

Replace these placeholder URLs with your deployment's service bases, or omit
them when the form needs no lookups.

Frameworks bind to the same property. An application may also fetch a deployed
JSON file and assign the parsed result:

```javascript
await customElements.whenDefined('cedar-embeddable-editor');
const cee = document.querySelector('cedar-embeddable-editor');
cee.config = await (await fetch('/assets/cee-config.json')).json();
```

## Assign Configuration Once

The first valid configuration assignment is retained. A second is ignored:

```
CEE ERROR: CEDAR Embeddable Editor: "config" ignored, because the editor is already configured.
Configuration takes one assignment; create a new editor element to configure it differently.
```

Create a new element when configuration must change, including switches between
editing and read-only display. Supplying no configuration is valid and applies
all defaults.

`null` is ignored without error (allowing asynchronous framework bindings to resolve
before configuration arrives). Any other non-object value, such as a string or an
array, is rejected with an error without consuming the assignment.

## Configuration Errors

The CEE validates each key independently. Unknown keys, wrong types, and malformed
base URLs are ignored and reported through the console and `eventHandler`:

```
CEE ERROR: Unknown configuration key "readOnlyMod". It has no effect. Did you mean "readOnlyMode"?
CEE ERROR: Configuration key "readOnlyMode" expects a boolean, but was string. Ignored, and the key reads as unset.
CEE ERROR: Configuration key "bridgeBaseUrl" must be an http(s) URL or relative path without credentials, a query or a fragment, but was "javascript:alert(1)". Ignored, and the key reads as unset.
```

Other valid keys in the same object still apply. Missing trailing slashes on
`terminologyBaseUrl`, `bridgeBaseUrl`, and `languageMapPathPrefix` are normalized to
a single `/`, matching CED and CEVCD. A missing service URL is reported once when a
field first needs it. Keys belonging only to the sibling element (`required` and
`showFieldType` on CEE; `showTemplateDescription`, `showDownloadMenu`,
`showExpandCollapseAll`, and `wrapFieldNames` on CEF) are reported and ignored.

## TypeScript Declarations

The npm package provides types for the configuration, element, events, and data
quality report:

```typescript
import type { CeeConfig, CedarEmbeddableEditorElement } from 'cedar-embeddable-editor';

const config: CeeConfig = { readOnlyMode: true, showDownloadMenu: true };
const cee = document.querySelector('cedar-embeddable-editor');

cee!.config = config;
const report = cee!.dataQualityReport; // CeeDataQualityReport
```

The package augments `HTMLElementTagNameMap`, so `querySelector()` infers the
element type. `CeeConfig` lists every supported key and catches misspellings at
compile time.

Use `import type`: the bundle registers the custom element but exports no runtime
values.

## Service Endpoints

Both base URLs must be `http(s)` URLs or root/dot-relative paths without credentials,
a query, or a fragment; missing trailing slashes are normalized to a single `/`.
Unsafe schemes are rejected. Neither has a default.

| Key | Type | Default | Purpose |
|---|---|---|---|
| `terminologyBaseUrl` | string | none | CEDAR terminology service used by controlled-term fields. |
| `bridgeBaseUrl` | string | none | CEDAR bridge service used by external-authority fields. |

The public services are:

- `https://terminology.metadatacenter.org/`
- `https://bridge.metadatacenter.org/`

Use the corresponding endpoints from your own CEDAR deployment when applicable.
The CEE appends its fixed service routes to these bases. See
[Controlled Terms and External Authorities](controlled-terms.md).

## Display Options

| Key | Type | Default | Purpose |
|---|---|---|---|
| `showTemplateDescription` | boolean | `false` | Show the template description below its title. |
| `showDownloadMenu` | boolean | `false` | Offer artifact and validation downloads. |
| `showExpandCollapseAll` | boolean | `true` | Offer the Expand All and Collapse All buttons above the form. |
| `previewMode` | boolean | `false` | Hide the CEE identity header or the CEF field header when the host supplies its own heading. |
| `wrapFieldNames` | boolean | `false` | Wrap long field names with their required markers instead of truncating them. |
| `showFieldType` | boolean | `false` | Show the type in a read-only CEF preview when the host's heading does not identify it. |

The download menu provides:

| Entry | Filename suffix |
|---|---|
| JSON-LD instance | `-instance.json` |
| Turtle instance | `-instance.ttl` |
| N-Quads instance | `-instance.nq` |
| YAML instance | `-instance.yaml` |
| Compact YAML instance | `-instance-compact.yaml` |
| JSON Schema template | `-template.json` |
| YAML template | `-template.yaml` |
| Compact YAML template | `-template-compact.yaml` |
| Data quality report | `-data-quality.json` |

The filename begins with a filename-safe form of a `schema:name`, which keeps the
letters of every script. A template download uses the template's name. An instance
download and the data quality report use the instance's own name. For example,
`North-Pier-14-May-2026-instance.yaml` identifies both the instance and the
representation. An instance that has no name, or still has the default name that
the CEE gives a new one, uses its template's name instead.

A sandboxed host can block downloads without raising a CEE event. The component
traces each download attempt through `eventHandler` to aid diagnosis.

## Editing Options

| Key | Type | Default | Purpose |
|---|---|---|---|
| `readOnlyMode` | boolean | `false` | Display the metadata without editing controls. |
| `trustTemplateRichText` | boolean | `false` | Render template-authored rich text without sanitizing it. |
| `suppressEmptyFieldErrors` | boolean | `false` | Keep empty trial fields quiet without changing validity or errors on populated values. |
| `required` | boolean | `false` | Mark a standalone CEF as required where the host places it. The CEE reads requirements from its template. |

Only enable `trustTemplateRichText` when template authors are trusted to run code
in the host application's origin. The setting is scoped to the individual editor
element rather than shared across the page. See [Security](security.md).

In `readOnlyMode`, a printed copy of the page holds every page of the form and every
entry of its repeating fields and elements. The form on screen keeps showing one
entry at a time.

## Language Options

| Key | Type | Default | Purpose |
|---|---|---|---|
| `defaultLanguage` | string | `en` | Preferred interface language. |
| `fallbackLanguage` | string | `en` | Language used when the preferred map lacks a string. |
| `languageMapPathPrefix` | string | none | Directory containing external language maps. |

These settings affect the CEE interface, not labels or help text supplied by the
template. [Appearance and Language](appearance.md#translations) describes the
translation lookup order.

## Receive Diagnostics and Lifecycle Events

Assign an optional event handler before configuration and artifact inputs if the
application needs all diagnostics:

```javascript
cee.eventHandler = {
  trace: (label, value) => console.debug('CEE', label, value),
  error: (label, value) => reportToMonitoring(label, value),
  ready: () => enableSaveControls(),
};
```

- `trace` receives operational details, including language-map loading.
- `error` receives rejected configuration, templates, and values.
- `ready` runs once after the first successful render. It is not replayed when a
  handler is attached later.
- `valueChanged(path, value)` is available for field mutations, although the
  typed DOM `metadataChange` event is preferable when the application also needs
  structural changes, validity, or the current report.

Each callback is optional. Unlike configuration and artifact inputs,
`eventHandler` can be replaced; the most recently assigned handler receives later
events.

## Scroll to a Field

An application that lists the problems in the
[data quality report](validation.md) can take the user to each one. The CEE shows
one page of a paged template at a time, one entry of each repeating field or
element at a time, and an element's fields only while its panel is open, so a
field with a problem is often not on screen. The `reveal` method brings it there.
The CEE turns to the field's page, moves each repeating field or element above it
to the entry that holds it, expands the elements around it, scrolls it into view,
and moves keyboard focus to its control.

Each problem record carries the location `reveal` needs, so the application can
pass the record itself:

```javascript
for (const problem of cee.dataQualityReport.problems) {
  const item = document.createElement('button');
  item.textContent = describeProblem(problem); // the application's own wording
  item.addEventListener('click', () => cee.reveal(problem));
  problemList.append(item);
}
```

An application can also state a location itself. `path` is the component path
from the template root, as a problem record gives it. `occurrences` gives the
entry to show at each repeating field or element along the path, outermost first
and counting from zero:

```javascript
// The email field in the second entry of the repeating author element.
await cee.reveal({ path: ['_author', '_email'], occurrences: [1] });
```

`occurrences` is optional. A repeating field or element that it does not reach
keeps the entry it already shows.

`reveal` returns a promise. It resolves to `true` once the field is on screen,
and to `false`, having changed nothing, when the path names nothing the template
declares, when the field is hidden, or when a named entry does not exist. When a
repeating element along the path has no entries, the CEE shows that element
instead, because nothing inside it appears on the form.

A field the user has been taken to also states an unanswered requirement. Until
the user reaches an empty required field, the CEE keeps it quiet, so that a new
form does not open with every required field in error.

By default `reveal` moves keyboard focus to the field. An application that keeps
focus in its own controls, such as a list the user is stepping through with the
keyboard, passes `focus: false`:

```javascript
cee.reveal({ path: ['_title'] }, { focus: false });
```

`reveal` is defined once the element is in the document, and resolves to `false`
until it has a template. The npm package declares its arguments as `CeeLocation`
and `CeeRevealOptions`.

## Troubleshooting

| Symptom | Check |
|---|---|
| Empty custom element | Load the classic bundle and wait for `customElements.whenDefined()`; inspect `eventHandler.error` for rejected inputs. |
| Changing `config` has no effect | Supply the complete configuration once, or create a new element. |
| A different instance does not load | Create a new element for that editing session; instance inputs accept one successful assignment. |
| Metadata is `{}` despite a visible preview | The template must have an identifier before its instance can be serialized for saving. |
| Save stays unavailable | Read `canSave` and `pendingValidation`, handle `validationChange`, and inspect the report's findings. |
| Lookup or pattern validation is unavailable | Check service bases, trailing slashes, CORS, and the [content security policy](security.md#content-security-policy). |
| Fonts fall back unexpectedly | Register CEDAR Roboto 400 and 500 globally before loading the host-font bundle. |
