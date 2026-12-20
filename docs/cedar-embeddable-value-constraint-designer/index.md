# CEDAR Embeddable Value Constraint Designer

The CEDAR Embeddable Value Constraint Designer (CEVCD) provides two reusable
[Web Components](https://developer.mozilla.org/en-US/docs/Web/API/Web_components)
from a single JavaScript bundle:

- `<cedar-embeddable-value-constraint-designer>` authors and inspects standalone
  CEDAR value-constraint artifacts across controlled terms (`iri`), `text`,
  `numeric`, `temporal`, `duration`, and `boolean` datatype families.
- `<cedar-embeddable-term-picker>` searches ontologies, branches, individual terms,
  value sets, and ontology properties and returns structured selections.

Following the same dual-element packaging model as
[CEDAR Embeddable Editor (CEE)](../cedar-embeddable-editor/index.md) and its
sibling `<cedar-embeddable-field>`, loading the CEVCD bundle registers both custom
elements from one zoneless Angular runtime. Controlled-term search requires a
compatible CEDAR terminology service supplied by the host.

<a id="why-use-cevcd"></a>

## Why Use CEVCD?

Templates and standalone value-constraint artifacts often share vocabularies and
datatype rules across many fields. CEVCD separates value-constraint authoring and
vocabulary selection from the template layout designer:

- **Standalone value constraints:** authors define reusable controlled-term, text,
  numeric, temporal, duration, or boolean constraints with live validation,
  compositional references, intersection groups, exclusions, admitted-term
  preview with CSV/JSON export, and semantic revision diffs.
- **Controlled-term picking:** one query updates match counts across enabled
  categories (ontologies, branches, terms, value sets, and ontology properties),
  supports vocabulary scoping and ontology-release inspection, and returns
  structured selections for the host or CED to apply.

## How the Components Fit Together

CEDAR provides three embeddable packages for template authoring, value-constraint
and vocabulary authoring, and metadata entry:

| Component | Role | Result |
|---|---|---|
| [CEDAR Embeddable Designer (CED)](../cedar-embeddable-designer/index.md) | Authors templates, reusable elements, and standalone fields. | A template, element, or field definition. |
| CEDAR Embeddable Value Constraint Designer (CEVCD) | Authors standalone value-constraint artifacts (`<cedar-embeddable-value-constraint-designer>`) and provides `<cedar-embeddable-term-picker>` for controlled-term selection. | A value-constraint artifact or structured vocabulary selections (including ontology properties). |
| [CEDAR Embeddable Editor (CEE)](../cedar-embeddable-editor/index.md) | Renders the template for metadata entry or read-only display. | A metadata instance containing the values entered against that template. |

In a typical workflow, a host loading CED also loads the CEVCD bundle so CED can
open `<cedar-embeddable-term-picker>` for field constraints, default terms, types,
and property IRIs, while standalone value-constraint routes render
`<cedar-embeddable-value-constraint-designer>`. The host stores artifacts and
supplies templates to CEE for metadata entry.

Either element can also be embedded independently. A host filling an existing
template needs only CEE, whose controlled-term fields perform their own lookup
through the configured terminology service.

See [Your First Embedded Designer](../cedar-embeddable-designer/first-designer.md)
for template authoring and
[Your First Embedded Editor](../cedar-embeddable-editor/first-editor.md)
to collect metadata from the resulting template.

<a id="three-selection-workflows"></a>

## What Goes In and What Comes Out

- **`<cedar-embeddable-value-constraint-designer>`** accepts an existing value
  constraint (JSON-LD object or [CEDAR YAML](../yaml-spec/value-constraints.md)
  string) or starts a new draft for a chosen datatype family (`iri`, `text`,
  `numeric`, `temporal`, `duration`, `boolean`), validates rules continuously,
  and emits updated artifacts through `artifactChange`, `dirtyChange`, and
  `validationChange`. See [Artifacts and Validation](artifacts-and-validation.md)
  and [Composition, Term Preview, and Revisions](composition-and-revisions.md).
- **`<cedar-embeddable-term-picker>`** accepts a terminology endpoint, selection
  mode, and any existing constraints or vocabulary scopes, and returns structured
  selections through events:

| Picker Workflow | Result |
|---|---|
| Field constraints | A set of ontologies, branches, individual terms, or value sets defining a field's allowed values. |
| Default term | One term selected within a field's existing constraints. |
| Ontology property | An object, datatype, or annotation property for the host's semantic mapping workflow. |

[Controlled-Term Selections](selections.md) explains the picker's input properties,
selection events, cancellation, and version handling.

## Services and Host Responsibilities

| Part | Responsibility |
|---|---|
| CEVCD (`<cedar-embeddable-value-constraint-designer>` & `<cedar-embeddable-term-picker>`) | Renders value-constraint authoring forms, searches and explores vocabularies, validates drafts, and emits artifacts or selections. |
| CEDAR terminology service | Searches and resolves vocabularies and their versions, using its local store or supported upstream sources such as BioPortal. |
| Host application | Configures the terminology endpoint, supplies existing artifacts or constraints, handles authentication, and persists saved results. |

Controlled-term search requires a compatible version-aware CEDAR terminology
service. Configure its base URL explicitly; CEVCD does not select a public service
for the host. See [Configuration and Appearance](configuration.md) for endpoint
requirements, CORS, and host network policy.

## Browser and Accessibility Support

CEVCD requires native Custom Elements and Shadow DOM support. Its interface is
available in English and Hungarian. Keyboard navigation, focus handling, contrast,
and responsive layouts are covered by automated checks; WCAG 2.2 AA is the
accessibility target. The host remains responsible for its surrounding page and
for testing the complete workflow with assistive technology.

<a id="start-here"></a>

## Get Started

- [Your First Embedded Value Constraint Designer](first-designer.md) installs the package and embeds both `<cedar-embeddable-value-constraint-designer>` and `<cedar-embeddable-term-picker>`.
- [Artifacts and Validation](artifacts-and-validation.md) covers loading, exact-number serialization, save readiness, async pattern checks, host findings, and read-only or preview modes.
- [Composition, Term Preview, and Revisions](composition-and-revisions.md) covers referencing published value constraints, intersection groups, exclusions, admitted-term preview and export, and revision diffs.
- [Controlled-Term Selections](selections.md) explains the sibling term picker's table workflow, branch operators, inactive-term policy, default terms, ontology properties, and vocabulary versions.
- [Configuration and Appearance](configuration.md) covers properties, callbacks, endpoints, CSP, language, theming, framework integration, and troubleshooting.

## Source and Releases

Stable releases are published to npmjs.org as
[`cedar-embeddable-value-constraint-designer`](https://www.npmjs.com/package/cedar-embeddable-value-constraint-designer).
The package is distributed under the
[BSD 2-Clause license](https://github.com/metadatacenter/cedar-embeddable-value-constraint-designer/blob/develop/license.txt).
Source and release notes are available in the
[GitHub repository](https://github.com/metadatacenter/cedar-embeddable-value-constraint-designer).
