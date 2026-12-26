# Controlled-Term Selections

The `<cedar-embeddable-term-picker>` element registered by CEVCD supports three
workflows: assembling a table of constraints for a controlled-term field,
picking a single default term, or picking a single legacy constraint or ontology
property. Configure the workflow before assigning a search `query`. The picker
returns structured selection data so the host application can write it into a
template or standalone value constraint using CEDAR's model library.

## Collect a Set of Constraints

Use the table workflow (`selectionMode = 'constraints'`, the default) when an
author is defining the permitted vocabularies for a controlled-term field:

```javascript
picker.termTypes = ['ontology', 'branch', 'class', 'valueSet'];
picker.constraintSet = { constraints: [], actions: [] };
picker.addEventListener('constraintsSelected', (event) => {
  console.log('Apply the complete set:', event.detail);
});
```

Pass an existing `constraintSet` instead of empty arrays when editing an
existing field. As the author selects vocabularies, entries appear in the draft
table where they can remove rows, adjust branch depth and branch `operator`
(`is-a`, `descendant-of`, or `descendant-leaf`), and toggle `includeInactive` to
admit obsolete or retired terms. Clicking **Done** dispatches
`constraintsSelected` with the finished draft, while cancelling leaves the
host's original data untouched. When `inline = true`, the Cancel and Done footer
is hidden and `constraintsSelected` fires immediately after each edit.

Hosts can tailor the table controls when needed: set `ontologyExclusions = false`
if exclusions are managed at a higher level (as standalone value constraints do),
set `inactivePolicy = false` to hide the inactive-term toggle, or set
`readOnly = true` to display the table without search or editing controls.

| Event | Detail | Host Action |
|---|---|---|
| `constraintsChanged` | No payload | Marks any prior assessment of the draft out of date; fires on author edits, not when the host assigns `constraintSet`. |
| `constraintsSelected` | `ControlledTermSet` | Applies the completed set of constraints and actions. |
| `cancelled` | No payload | Closes the picker without applying changes. |

A `ControlledTermSet` carries `constraints`, `actions`, and an optional
`includeInactive` boolean (defaulting to `false`, which excludes obsolete terms).
Preserve every property on both constraints and actions when saving: each action
excludes an individual term and requires `termUri`, `sourceUri`, `source`, and
`type`. Older artifacts may also include `move` actions with a `to` position;
although CEDAR no longer creates them, pass existing ones through unchanged. See
the [YAML and JSON Schema Mapping](../yaml-mapping.md#actions-defaults-and-answers)
for how these fields map into template definitions.

## Understand Constraint Kinds

| Search Category | Selection `sourceType` | Meaning |
|---|---|---|
| `ontology` | `ontology` | Terms from an entire ontology. |
| `branch` | `ontology-branch` | A branch root and its descendants up to the chosen depth and `operator` (`is-a`, `descendant-of`, or `descendant-leaf`; defaults to `is-a`). |
| `class` | `ontology-term` | An individual ontology term or value-set member. |
| `valueSet` | `value-set` | Direct members of a named value set. |
| `property` | `ontology-property` | An ontology property, handled separately by the host. |

Always identify selections by their IRI, source, and version metadata rather
than by display label, because identically named terms can come from different
vocabularies or releases.

If you want to cap how many rows an author can add to the table, set
`maximumTerms` to a positive whole number (or leave it unset for no limit). The
limit counts table rows rather than how many terms an ontology or branch
contains, and lowering it later does not silently discard existing rows.

## Choose a Default Term

To pick one default term from the values a field already permits, configure a
fresh picker in `'term'` mode and pass the field's constraints:

```javascript
picker.selectionMode = 'term';
picker.fieldConstraints = fieldConstraints;
picker.addEventListener('selected', (event) => {
  console.log('Candidate default term:', event.detail);
});
```

Here `fieldConstraints` is the field's `ControlledTermSet`. The picker queries
the terminology server's integrated-search route so suggestions honor branch
depths, pinned releases, value sets, and exclusions. When `fieldConstraints` is
nonempty it takes precedence over `sources` (an empty constraint set falls back
to `sources`, while a set with unusable constraints — such as an ontology entry
missing its acronym — is reported as invalid rather than widening the search).

Leave `termTypes` and `maximumTerms` unset in `'term'` mode, which picks a
single term and never opens the constraint table. The `selected` event carries a
`SelectedConstraint` whose `type` identifies the result kind, along with the
term's IRI, label, and source metadata (`sourceName` and `sourceIri` when
returned by the server; see the TypeScript declarations for the full shape).
Before storing the chosen default, verify that it still matches the field's
current constraints in case they changed while the picker was open.

## Select Ontology Properties

Assign `picker.termTypes = ['property']` when you want authors to choose object,
datatype, or annotation properties from a vocabulary (including hierarchies with
multiple parents).

Property selections use `sourceType: 'ontology-property'` and include the
property IRI in `sourceId`, along with `sourceName`, `ontologyId`,
`propertyKind`, and version metadata. Because these represent RDF properties
rather than allowed field values, the host decides where to store them — for
example as a child field's `propertyIri`.

Property search, hierarchy browsing, and version lookups all rely on the
terminology server's local versioned store. If a vocabulary snapshot does not
include extracted properties, the picker reports the failure rather than falling
back silently to another release or BioPortal.

## Restrict Sources and Versions

Use `sources` to scope searches to specific vocabularies or pinned snapshots:

```javascript
picker.sources = [
  { sourceAcronym: 'DOID', version: 'latest' },
];
```

To search a specific release, replace `'latest'` with `{ id: versionId }` using
the snapshot identifier returned by the terminology service; you can also include
`sourceSystem`, or pass an empty array to search all available vocabularies.
When multiple scopes are supplied, the selector searches one vocabulary release
at a time — including separate pinned releases of the same ontology. Preserve
`version.id` whenever a constraint is pinned; leaving it unpinned lets the
terminology server resolve the latest active release when the constraint is used.

## Existing Single-Selection Integrations

Setting `selectionMode = 'constraint'` keeps the single-selection `selected`
event available for existing integrations. New hosts that let authors combine
several vocabularies should use `constraintSet` and `constraintsSelected`.

## TypeScript

The package ships TypeScript declarations for both custom elements and every
selection and artifact type:

```typescript
import type {
  CedarEmbeddableTermPickerElement,
  CedarEmbeddableValueConstraintDesignerElement,
  ControlledTermSet,
} from 'cedar-embeddable-value-constraint-designer';

export function configurePicker(
  picker: CedarEmbeddableTermPickerElement,
  initial: ControlledTermSet,
  apply: (selection: ControlledTermSet) => void,
): void {
  picker.termTypes = ['ontology', 'branch', 'class', 'valueSet'];
  picker.constraintSet = initial;
  picker.addEventListener('constraintsSelected', (event) => apply(event.detail));
}
```

`ControlledTermConfig` is a union of `OntologyConstraint`, `BranchConstraint`,
`ClassConstraint`, `ValueSetConstraint`, and `PropertyConstraint`, all exported
alongside `BranchOperator`, `ControlledTermVersionRef`, and `ConstraintLinks`.
Event listeners added through either element's typed `addEventListener`
overloads can be removed cleanly with the matching `removeEventListener`.

These exports are types only; load the classic JavaScript bundle at runtime to
register the custom elements.
