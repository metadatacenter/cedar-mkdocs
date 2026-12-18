# Configuration and Appearance

Configure `<cedar-embeddable-value-constraint-designer>` and
`<cedar-embeddable-term-picker>` through their element references after
registration.

## Value Constraint Designer Properties, Methods, and Events

### Properties

| Property | Purpose |
|---|---|
| `config` | `{ terminologyBaseUrl?: string }` configuring controlled-term search for `iri` value constraints. |
| `artifact` | Existing value-constraint artifact as a JSON-LD object or YAML string. |
| `readOnly` | When `true`, displays the artifact without allowing edits. |
| `language` | `en` or `hu`, also available as an HTML attribute. |
| `validationFindings` | Host-supplied server validation findings (`CevcdHostFinding[]`) attached to the current draft. |
| `currentArtifact` | Read-only serialized JSON-LD object for the current draft, or `null`. |
| `isDirty` | Read-only boolean indicating unsaved edits since the last load or `newArtifact()`. |
| `canSave` | Read-only boolean indicating whether the current draft has no blocking validation errors. |
| `validationReport` | Read-only `{ valid, canSave, issues }` snapshot of current draft validation. |

### Methods

| Method | Purpose |
|---|---|
| `loadArtifact(source, options?)` | Load a JSON-LD object or YAML string; pass `{ preserveView: true }` to keep the active tab across reloads. |
| `newArtifact(family?)` | Create a new draft for `'iri'`, `'text'`, `'numeric'`, `'temporal'`, `'duration'`, or `'boolean'`. |
| `validate()` | Recompute and return the current `CevcdValidationReport`. |
| `validateArtifact(artifact)` | Validate an arbitrary value-constraint JSON-LD object strictly against CEDAR model rules (`CevcdArtifactVerdict`). |
| `revealValidationFinding(location)` | Focus and scroll to the control corresponding to a validation finding location; returns `true` when matched. |

### Events

| Event | Detail |
|---|---|
| `artifactChange` | Updated `CevcdJsonObject` whenever the draft changes. |
| `dirtyChange` | Boolean dirty state. |
| `validationChange` | Updated `CevcdValidationReport`. |
| `diagnostic` | Structured configuration or runtime warning/error. |

## Term Picker Configuration Properties

Set the service and selection mode before assigning a query:

| Property | Purpose |
|---|---|
| `terminologyBaseUrl` | Base URL of the CEDAR terminology service, as an absolute `http` or `https` URL or a path such as `/terminology/`. Set it explicitly. |
| `query` | Search text; assigning it starts or updates the search. |
| `termTypes` | Enabled categories: `ontology`, `branch`, `class`, `valueSet`, `property`. When omitted, `constraints` mode enables all five, `constraint` mode all but `property`, and `term` mode `class` alone; `[]` enables none. |
| `maximumTerms` | Optional positive whole-number limit on table entries. |
| `constraintSet` | Existing constraints and actions to edit in the table workflow. |
| `selectionMode` | `constraints`, `constraint`, or `term`; see [Controlled-Term Selections](selections.md). |
| `sources` | Vocabulary and release scopes; an empty array searches all sources. |
| `fieldConstraints` | Allowed values for term-mode default selection; takes precedence over `sources`. |
| `language` | `en` or `hu`, also available as an HTML attribute. A tag with a region, such as `hu-HU`, is read by its language. |

In `constraint` mode, assigning `termTypes` or `maximumTerms` selects the table
workflow. Term mode never shows the table, so leave both unset when choosing a
default term. A `selectionMode` other than the three modes is read as
`constraints`. String settings (`language`, `query`, `selection-mode`, and
`terminology-base-url`) are also available as HTML attributes; arrays, objects,
and numbers must be properties rather than HTML attributes.

## Terminology Service Requirements

Use the base of a compatible CEDAR terminology server, not BioPortal's own URL.
Controlled-term search uses version-aware search, hierarchy, and version routes.
Property selection additionally needs the server's property routes and extracted
property data for the requested snapshots. Constrained default selection uses the
integrated-search route.

Without `terminologyBaseUrl`, controlled-term search fails closed without sending
requests to the host page's origin, shows an unconfigured-endpoint notice, and
emits a `diagnostic` warning event. To target a same-origin development or reverse
proxy, set `terminologyBaseUrl` explicitly to `'/'` (or a path prefix such as
`'/terminology/'`). A value that is neither an `http` or `https` URL nor a path,
or a URL with credentials, a query, or a fragment, is reported as a configuration
error, emits a `diagnostic` error event, and sends no request while it stands.

Keep BioPortal and other upstream credentials on the server. A host on a separate
origin needs appropriate CORS responses. A request the server has not answered
after 30 seconds ends, and the picker reports that the server did not answer.

## Hosts with a Content Security Policy

A page's Content Security Policy has to admit CEVCD as well as the host. The
policy needs the terminology server in `connect-src`, `data:` in `font-src` for
the fonts the default bundle embeds, and `data:` in `img-src` for the search
field's clear button.

A policy that refuses inline styles also needs a nonce in `style-src`. Both
elements render styles in Shadow DOM `<style>` elements, and the default bundle
registers its fonts with one more in the document's head. Angular adds the nonce
to each of them when an element inside `<body>` carries `ngCspNonce`:

```html
<cedar-embeddable-value-constraint-designer ngCspNonce="NONCE"></cedar-embeddable-value-constraint-designer>
```

`NONCE` stands for the value the policy names. The standalone bundle checks
`ngCspNonce` on `<body>` or any descendant element, then `<meta name="csp-nonce">`,
and finally the `nonce` attribute on the `<script>` tag that loaded the bundle.
CEVCD's browser tests run it under this policy with nothing refused:

```text
default-src 'none'; script-src 'self'; style-src 'nonce-NONCE'; font-src data:; img-src data:; connect-src 'self'
```

## Language

```javascript
designer.language = 'hu';
picker.language = 'hu';
```

English is the default and the fallback for unsupported values. Changing the
language at runtime updates the interface and existing messages. Each element
instance owns its language, so multiple instances may differ.

English and Hungarian maps are bundled with the package. Vocabulary labels,
identifiers, and messages returned by the server retain the form the server
supplied.

## Match the Host's Appearance

Both elements render inside Shadow DOM. Style the supported `--cedar-*` shared
design tokens (or the picker's `--cetp-*` overrides) on the host element or on
any ancestor such as a theme container, rather than reaching into private
selectors. A value on the element wins over an inherited one:

```css
cedar-embeddable-term-picker {
  --cetp-color-primary: #0f7686;
  --cetp-color-on-primary: #ffffff;
  --cetp-color-heading: #173f3e;
  --cetp-color-text: rgba(0, 0, 0, 0.87);
  --cetp-color-muted: #555555;
  --cetp-color-surface: #f4f6f6;
  --cetp-color-border: #d7e0df;
  --cetp-color-warning: #b45309;
  --cetp-font-family: 'CEDAR Roboto', 'Helvetica Neue', sans-serif;
  --cetp-font-size: 14px;
}
```

The values shown are the defaults. Each `--cetp-*` property falls back to the
matching shared `--cedar-*` design token (such as `--cedar-color-primary`,
`--cedar-text-primary`, `--cedar-font-family`) inherited from an ancestor, so a
host theming CEE, CED, and CEVCD together can set shared `--cedar-*` variables
once and override `--cetp-*` only where needed.

## Hosts That Supply CEDAR Fonts

The default bundle embeds and registers CEDAR Roboto 400 and 500. A page already
registering those fonts globally can load
`cedar-embeddable-value-constraint-designer.host-fonts.js` instead. Both variants
have the same API; load only one. The host-font variant falls back to the
configured font stack if the faces are absent.

Fonts must be registered in the document's global stylesheet. The CEDAR design
tokens package provides the shared font files and styles for hosts using it.

## Frameworks and Multiple Instances

Load the classic script once on the client, obtain an element reference, and wait
for `customElements.whenDefined(...)` before assigning properties. Add listeners
with `addEventListener` and remove them when the host view is destroyed.

Events (`artifactChange`, `dirtyChange`, `validationChange`, `constraintsChanged`,
`constraintsSelected`, `selected`, `cancelled`, and `diagnostic`) are dispatched
on the element itself and do not bubble or cross a shadow root.

Keep an element in the document while it is in use. Angular Elements destroys a
detached element ten milliseconds after it leaves the document. Moving an element
synchronously in one task (such as `appendChild` to another parent) preserves its
state.

Angular hosts can use `CUSTOM_ELEMENTS_SCHEMA` and property binding or a view
reference. React hosts can use a DOM ref and effect. Keep server-side rendering
separate from browser element initialization. The published TypeScript
declarations require no Angular runtime in the host.

Multiple instances of either element can coexist with independent drafts, queries,
selections, languages, and service URLs. `integration.mjs` is an advanced option
for coordinated Angular builds with matching runtime dependencies; it is not the
standalone script.

## Troubleshooting

| Symptom | Check |
|---|---|
| Empty custom element | The bundle loaded successfully and the tag registered. Use the classic script, not `integration.mjs`. |
| Search says `terminologyBaseUrl` is not configured | Set `config.terminologyBaseUrl` (on VCD) or `terminologyBaseUrl` (on picker) to the intended service base (or `'/'` for a same-origin proxy). |
| Search returns 404 | Confirm the deployment supports version-aware search; metadata-entry autocomplete alone is insufficient. |
| Browser blocks a request | Check HTTPS, CORS, the proxy route, and `connect-src`. |
| Element appears unstyled under a strict policy | Give the element the policy's nonce in `ngCspNonce`, and admit `data:` in `font-src` and `img-src`. |
| Search says the server did not answer | The server took longer than 30 seconds. Check the server and any gateway in front of it. |
| Property lookup fails for one release | Confirm the server holds extracted properties for that snapshot. |
| Term mode shows a table | Remove `termTypes` and `maximumTerms` assignments and configure a fresh picker instance in term mode. |
| No completed-selection event | Listen for `constraintsSelected` after **Done** in table mode, or `selected` in single-selection modes. |
