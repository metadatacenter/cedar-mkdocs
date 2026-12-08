# Configuration and Appearance

Configure the picker through its element reference after registration. Set the
service and selection mode before assigning a query.

## Configuration Properties

| Property | Purpose |
|---|---|
| `terminologyBaseUrl` | Base URL of the CEDAR terminology service, as an absolute `http` or `https` URL or a path such as `/terminology/`. Set it explicitly. |
| `query` | Search text; assigning it starts or updates the search. |
| `termTypes` | Enabled categories: `ontology`, `branch`, `class`, `valueSet`, `property`. When omitted, `constraints` mode enables all five, `constraint` mode all but `property`, and `term` mode `class` alone; `[]` enables none. |
| `maximumTerms` | Optional positive whole-number limit on table entries. |
| `constraintSet` | Existing constraints and actions to edit in the table workflow. |
| `selectionMode` | `constraints`, `constraint`, or `term`; see [Constraints and Selections](selections.md). |
| `sources` | Vocabulary and release scopes; an empty array searches all sources. |
| `fieldConstraints` | The allowed values for term-mode default selection; takes precedence over `sources`. |
| `language` | `en` or `hu`, also available as an HTML attribute. A tag with a region, such as `hu-HU`, is read by its language. |

In `constraint` mode, assigning `termTypes` or `maximumTerms` selects the table
workflow. Term mode never shows the table, so leave both unset when choosing a
default term. A `selectionMode` other than the three modes is read as
`constraints`. String settings (`language`, `query`, `selection-mode`, and
`terminology-base-url`) are also available as HTML attributes; arrays, objects,
and numbers must be properties rather than HTML attributes.

## Terminology Service Requirements

Use the base of a compatible CEDAR terminology server, not BioPortal's own URL.
The picker uses version-aware search, hierarchy, and version routes. Property
selection additionally needs the server's property routes and extracted property
data for the requested snapshots. Constrained default selection uses the
integrated-search route.

Without `terminologyBaseUrl`, the picker fails closed without sending requests to
the host page's origin, shows an unconfigured-endpoint notice, and emits a
`diagnostic` warning event. To target a same-origin development or reverse proxy,
set `terminologyBaseUrl` explicitly to `'/'` (or a path prefix such as
`'/terminology/'`).
A value that is neither an `http` or `https` URL nor a path, or a URL with
credentials, a query or a fragment, is reported as a configuration error, emits a
`diagnostic` error event, and sends no request while it stands.

Keep BioPortal and other upstream credentials on the server. A host on a separate
origin needs appropriate CORS responses. A request the server has not answered
after 30 seconds ends, and the picker says that the server did not answer.

The service determines which vocabularies and releases are available. A failed
or unavailable source is not evidence that it contains no matching terms.

## Hosts with a Content Security Policy

A page's Content Security Policy has to admit the picker as well as the host. The
policy needs the terminology server in `connect-src`, `data:` in `font-src` for
the fonts the default bundle embeds, and `data:` in `img-src` for the search
field's clear button.

A policy that refuses inline styles also needs a nonce in `style-src`. The
picker's styles are `<style>` elements in its shadow root, and the default bundle
registers its fonts with one more in the document's head. Angular adds the nonce
to each of them when an element inside the page's `<body>` carries it in an
`ngCspNonce` attribute. The picker element itself can carry it:

```html
<cedar-embeddable-term-picker ngCspNonce="NONCE"></cedar-embeddable-term-picker>
```

`NONCE` stands for the value the policy names. The standalone bundle checks
`ngCspNonce` on `<body>` or any descendant element, then `<meta name="csp-nonce">`,
and finally the `nonce` attribute on the `<script>` tag that loaded the bundle.
The picker's own browser tests run it under this policy with nothing refused:

```text
default-src 'none'; script-src 'self'; style-src 'nonce-NONCE'; font-src data:; img-src data:; connect-src 'self'
```

## Language

```javascript
picker.language = 'hu';
```

English is the default and the fallback for unsupported values. Changing the
language at runtime updates the interface and existing messages. Each picker
owns its language, so multiple instances may differ.

English and Hungarian maps are bundled with the component. Vocabulary labels,
identifiers, and messages returned by the server retain the form the server
supplied; interface language does not translate the underlying vocabulary.

## Match the Host's Appearance

The picker renders inside Shadow DOM. Style its supported custom properties on
the host element, or on any ancestor such as a theme container, rather than
reaching into private selectors. A value on the element wins over an inherited
one:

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

The values shown are the defaults. Each `--cetp-*` property also falls back to the
matching shared `--cedar-*` design token (such as `--cedar-color-primary`,
`--cedar-text-primary`, `--cedar-font-family`) inherited from an ancestor, so a
host theming CEE, CED, and CETP together can set shared `--cedar-*` variables once
and override `--cetp-*` only where needed. These ten properties also style the
constraint table. Text sizes scale with the
base font size, and selection tints derive from the primary color. Choose a
palette that preserves readable contrast and the distinction between ordinary
results and warnings.

## Hosts That Supply CEDAR Fonts

The default bundle embeds and registers CEDAR Roboto 400 and 500. A page already
registering those fonts globally can load
`cedar-embeddable-term-picker.host-fonts.js` instead. Both variants have the same
API; load only one. The host-font variant falls back to the configured font
stack if the faces are absent.

Fonts must be registered in the document's global stylesheet. The CEDAR design
tokens package provides the shared font files and styles for hosts using it.

## Frameworks and Multiple Instances

Load the classic script once on the client, obtain an element reference, and
wait for `customElements.whenDefined('cedar-embeddable-term-picker')` before
assigning properties. Add selection listeners with `addEventListener` and remove
them when the host view is destroyed.

The picker dispatches each event (`constraintsChanged`, `constraintsSelected`,
`selected`, `cancelled`, and `diagnostic`) on its element. No event bubbles or
crosses a shadow root, so a listener on an ancestor, or on a framework wrapper
around the element, receives nothing. Read `picker.validationReport` (`{ valid, issues }`)
to inspect editable constraint-set validity on demand.

Keep the element in the document while it is in use. Angular Elements destroys
the picker ten milliseconds after its element leaves the document. Attached
again, the element starts a new picker with default settings and an empty
draft, and neither the properties set earlier nor the element's attributes
reach it, so the host sets them again. A move that detaches and reattaches the
element in one task, such as `appendChild` to another parent, keeps the picker
as it was.

Angular hosts can use `CUSTOM_ELEMENTS_SCHEMA` and property binding or a view
reference. React hosts can use a DOM ref and effect. Keep server-side rendering
separate from browser element initialization. The published TypeScript
declarations require no Angular runtime in the host.

Multiple pickers can coexist with independent queries, selections, languages,
and service URLs. `integration.mjs` is an advanced option for coordinated Angular
builds with matching runtime dependencies; it is not the standalone script.

## Troubleshooting

| Symptom | Check |
|---|---|
| Empty custom element | The bundle loaded successfully and the tag registered. Use the classic script, not `integration.mjs`. |
| Search says `terminologyBaseUrl` is not configured | Set `terminologyBaseUrl` to the intended service base (or `'/'` for a same-origin proxy). |
| Search returns 404 | Confirm the deployment supports version-aware search; metadata-entry autocomplete alone is insufficient. |
| Browser blocks a request | Check HTTPS, CORS, the proxy route, and `connect-src`. |
| The picker appears unstyled under a strict policy | Give the picker the policy's nonce in `ngCspNonce`, and admit `data:` in `font-src` and `img-src`. |
| The picker says the server did not answer | The server took longer than 30 seconds. Check the server and any gateway in front of it. |
| Property lookup fails for one release | Confirm the server holds extracted properties for that snapshot. |
| Term mode shows a table | Remove `termTypes` and `maximumTerms` assignments and configure a fresh instance in term mode. |
| No completed-selection event | Listen for `constraintsSelected` after **Done** in table mode, or `selected` in single-selection modes. |
