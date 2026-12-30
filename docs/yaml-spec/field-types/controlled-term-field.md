# Controlled Term Field

A controlled-term field stores the IRI of a selected term. In YAML its `type` is
`controlled-term-field`. An inline field declares `datatype: iri`.

The permitted terms are declared in a `values` sequence, which `actions` can refine and
`default` can seed with a starting term. Alternatively, a [bound controlled-term
field](../value-constraints.md#binding-a-field) binds to a published `datatype: iri` value
constraint via `constraint` — omitting `datatype`, `values`, and `includeInactive`, and
carrying no `actions`. Composed operators (`reference`, `intersection`, and `exclude`) belong
to standalone value constraints rather than inline fields.

## Value Specifications

Each entry in `values` selects an `ontology`, a `branch` or one `term`. Keys starting with
`source` describe the vocabulary. Keys starting with `term` describe the term or branch.

All three kinds accept `sourceSystem`, `sourceIri`, `sourceVersion` and `links`.
`sourceIri` identifies the vocabulary. [Pinning a Version](#pinning-a-version) explains how
`sourceVersion` selects a particular release. A `links` mapping can supply a `landingPage`
and an `icon` for display. Use HTTP or HTTPS URLs. These links have no effect on membership.

### An Entire Ontology

Every term in a named ontology. Here a **Cell Type** field is bound to the whole Cell
Ontology, so any cell type is permitted.

| Key | Value | Meaning |
|-----|-------|---------|
| `type` | `ontology` | The source is a whole ontology. |
| `sourceSystem` | string | The system that serves the ontology; absent means BioPortal. |
| `sourceAcronym` | string | The ontology's acronym, e.g. `CL`. |
| `sourceName` | string | The ontology's name, e.g. Cell Ontology. |
| `sourceIri` | IRI | The ontology's canonical, source-independent identity. |
| `sourceServiceUri` | IRI | Optional ontology service address, written only when stated on the constraint. |
| `termCount` | integer | Number of terms, when known. |
| `exclusions` | list of IRIs | Optional terms to omit from this ontology on an inline field. Each IRI must be absolute and distinct. A standalone value constraint uses its top-level `exclude` list instead. |

An ontology is identified by its `sourceAcronym` and `sourceSystem` (and canonical `sourceIri`
when known). Its service address `sourceServiceUri` is optional: CEDAR neither requires nor derives
one from the acronym, and preserves any stated `sourceServiceUri` verbatim.

```yaml
- key: "cell-type"
  type: controlled-term-field
  name: "Cell Type"
  datatype: iri
  values:
  - type: ontology
    sourceSystem: "bioportal"
    sourceAcronym: "CL"
    sourceName: "Cell Ontology"
    sourceIri: "http://purl.obolibrary.org/obo/cl"
    links:
      landingPage: "https://bioportal.bioontology.org/ontologies/CL"
```

### A Branch of an Ontology

Every term at or below a chosen class. Here an **Organ** field is bound to the *organ*
branch of Uberon, so the value must be an organ.

| Key | Value | Meaning |
|-----|-------|---------|
| `type` | `branch` | The source is a branch rooted at a term. |
| `sourceSystem` | string | The system that serves the ontology; absent means BioPortal. |
| `sourceAcronym` | string | The source ontology's acronym, e.g. `UBERON`. |
| `sourceName` | string | The source ontology's name, e.g. Uber Anatomy Ontology. |
| `sourceIri` | IRI | The source ontology's canonical identity. |
| `termBaseIri` | IRI | The branch root term's identifier. |
| `termBaseLabel` | string | The branch root term's label, e.g. organ. |
| `termMaxDepth` | integer | Levels below the root. Omission or `0` means unlimited. |
| `operator` | string | Optional branch scope: `is-a` *(default: root and descendants)*, `descendant-of` *(descendants without root)*, or `descendant-leaf` *(only leaf descendants with no children)*. |

```yaml
- key: "organ"
  type: controlled-term-field
  name: "Organ"
  datatype: iri
  values:
  - type: branch
    sourceSystem: "bioportal"
    sourceAcronym: "UBERON"
    sourceName: "Uber Anatomy Ontology"
    sourceIri: "http://purl.obolibrary.org/obo/uberon"
    termBaseIri: "http://purl.obolibrary.org/obo/UBERON_0000062"
    termBaseLabel: "organ"
    termMaxDepth: 0
    operator: is-a
```

### Individual Terms

Use `type: term` for each explicit choice. A term with `sourceAcronym: "LOCAL"` is a
locally defined value. The spelling is case-sensitive. Every other acronym identifies an
ontology class. The [actions example](#actions) combines a local choice with an ontology
branch.

Here an **Assay Type** field permits exactly three assay classes from the Ontology for
Biomedical Investigations.

A term entry carries two labels, and usually writes one. `termLabel` is what the ontology calls the
term. `termDisplayLabel` is what this field calls it in this form, for an author who wants wording of
their own; it is written only where the two differ, and a term without one is shown under its preferred
label.

| Key | Value | Meaning |
|-----|-------|---------|
| `type` | `term` | The source is one term. |
| `sourceSystem` | string | The system that serves the source; absent means BioPortal. |
| `sourceAcronym` | string | The source's acronym, e.g. `OBI`. |
| `sourceIri` | IRI | The source ontology's canonical identity. |
| `termIri` | IRI | The term's identifier. |
| `termLabel` | string | The term's preferred label in its ontology, e.g. histopathology assay. |
| `termDisplayLabel` | string | What this field calls the term instead; omitted when it matches `termLabel`. |

```yaml
- key: "assay-type"
  type: controlled-term-field
  name: "Assay Type"
  datatype: iri
  values:
  - type: term
    sourceSystem: "bioportal"
    sourceAcronym: "OBI"
    sourceIri: "http://purl.obolibrary.org/obo/obi"
    termIri: "http://purl.obolibrary.org/obo/OBI_0002564"
    termLabel: "histopathology assay"
  - type: term
    sourceSystem: "bioportal"
    sourceAcronym: "OBI"
    sourceIri: "http://purl.obolibrary.org/obo/obi"
    termIri: "http://purl.obolibrary.org/obo/OBI_0000185"
    termLabel: "imaging assay"
  - type: term
    sourceSystem: "bioportal"
    sourceAcronym: "OBI"
    sourceIri: "http://purl.obolibrary.org/obo/obi"
    termIri: "http://purl.obolibrary.org/obo/OBI_0002119"
    termLabel: "microscopy assay"
```

Here the same field renames one of its terms for the people filling it in, while the term itself is
unchanged:

```yaml
  - type: term
    sourceAcronym: "OBI"
    termIri: "http://purl.obolibrary.org/obo/OBI_0002564"
    termLabel: "histopathology assay"
    termDisplayLabel: "Histopathology"
```

## Pinning a Version

A published template should stay reproducible: the terms a field offers should not shift when the
underlying vocabulary is later updated. An entry with no `sourceVersion` — or an explicit `sourceVersion: latest` —
is *unpinned*, and at populate time it resolves against whatever version of its source the terminology
server currently serves. That is convenient while authoring and is how a field behaves unless you say
otherwise, but it is not reproducible: as the source ontology is revised, an unpinned field's permitted
terms, their labels, and their place in the hierarchy can change under an already-published template. A
value someone picked last year may be renamed, moved, or obsoleted this year.

Adding a `sourceVersion` to any entry pins it to one snapshot of its source, and terms then
resolve against that snapshot. A `sourceVersion` requires a nonblank `id`. The other two keys are optional.

| Key | Value | Meaning |
|-----|-------|---------|
| `id` | string | The snapshot's content hash — a hash of the extracted ontology. Unique *within* an ontology (snapshots are partitioned by ontology iri, so two ontologies can share a hash), so together with `sourceIri` — the ontology's canonical identity — it pins the constraint to one exact snapshot. |
| `effectiveDate` | string | When that snapshot was ingested or released. A human-facing label. |
| `declaredVersion` | string | The version string the source itself declared, when it has one. A human-facing label; not guaranteed unique. |

Only the content-hash `id` — read together with the ontology's `sourceIri` — pins reproducibly;
`effectiveDate` and `declaredVersion` are provenance labels for people to read. Each example below shows
one `values` entry with a `sourceVersion` added; the surrounding field is unchanged from its unpinned form.

### An Entire Ontology, Pinned

```yaml
- type: ontology
  sourceSystem: "bioportal"
  sourceAcronym: "CL"
  sourceName: "Cell Ontology"
  sourceIri: "http://purl.obolibrary.org/obo/cl"
  sourceVersion:
    id: "a1b2c3d4e5f6"
    effectiveDate: "2026-06-15"
    declaredVersion: "2026-06-15"
```

### A Branch, Pinned

```yaml
- type: branch
  sourceSystem: "bioportal"
  sourceAcronym: "UBERON"
  sourceName: "Uber Anatomy Ontology"
  sourceIri: "http://purl.obolibrary.org/obo/uberon"
  termBaseIri: "http://purl.obolibrary.org/obo/UBERON_0000062"
  termBaseLabel: "organ"
  termMaxDepth: 0
  sourceVersion:
    id: "7a8b9c0d1e2f"
    effectiveDate: "2026-05-30"
    declaredVersion: "2026-05-01"
```

### Individual Terms, Pinned

Each term entry pins independently, so a field can mix terms from different versions if needed.

```yaml
- type: term
  sourceSystem: "bioportal"
  sourceAcronym: "OBI"
  sourceIri: "http://purl.obolibrary.org/obo/obi"
  termIri: "http://purl.obolibrary.org/obo/OBI_0002564"
  termLabel: "histopathology assay"
  sourceVersion:
    id: "3c4d5e6f7a8b"
    effectiveDate: "2026-04-20"
    declaredVersion: "2026-04-20"
```

## Combining Specifications

A field permits the union of its entries. For example, the following field offers all terms
from CL and two additional terms from UBERON. Writers group entries in the order `ontology`,
`term`, `branch`. Search ranking determines the order of the results.

To remove particular terms from an inline field, use [actions](#actions). To share a list of
terms across fields, publish a [reusable value constraint](../value-constraints.md#controlled-term-constraints)
and bind the fields to it.

```yaml
- key: "sample-type"
  type: controlled-term-field
  name: "Sample Type"
  datatype: iri
  values:
  - type: ontology
    sourceAcronym: "CL"
    sourceName: "Cell Ontology"
    sourceIri: "http://purl.obolibrary.org/obo/cl"
  - type: term
    sourceAcronym: "UBERON"
    termIri: "http://purl.obolibrary.org/obo/UBERON_0000178"
    termLabel: "blood"
  - type: term
    sourceAcronym: "UBERON"
    termIri: "http://purl.obolibrary.org/obo/UBERON_0002481"
    termLabel: "bone tissue"
```

Here a **Sample Type** field permits any cell type (all of the Cell Ontology) plus the two named
UBERON classes *blood* and *bone tissue* — a single merged list of choices.

## Including Inactive Terms

By default, controlled-term search and evaluation omit terms their vocabulary marks obsolete or
retired. Set `includeInactive: true` on the field (or standalone value constraint) to admit
inactive terms; omitting `includeInactive` or setting it to `false` restricts choices to active
terms.

## Actions

The value specifications above are aggregated first — their union, per [Combining
Specifications](#combining-specifications). `actions` then refines that combined set: an action
removes a term from it. `actions` is a field-level sequence, a sibling of `values`.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `action` | `delete` | required | Remove the term. |
| `termIri` | IRI | required | The affected term. |
| `sourceServiceUri` | URI | required | Source address of the vocabulary serving the term. |
| `sourceAcronym` | string | required | The source's acronym. |

Use `sourceServiceUri` for the service address. The same `sourceAcronym` convention
applies to actions and individual terms.

This example offers the OBI assay branch and a single value from an illustrative local
collection, and excludes the imaging assay wherever it occurs.

```yaml
- key: "assay"
  type: controlled-term-field
  name: "Assay"
  datatype: iri
  values:
  - type: term
    sourceAcronym: "LOCAL"
    termIri: "https://example.org/values/other"
    termLabel: "Other"
  - type: branch
    sourceAcronym: "OBI"
    sourceName: "Ontology for Biomedical Investigations"
    termBaseIri: "http://purl.obolibrary.org/obo/OBI_0000070"
    termBaseLabel: "assay"
    termMaxDepth: 0
  actions:
  - action: delete
    termIri: "http://purl.obolibrary.org/obo/OBI_0000185"
    sourceServiceUri: "https://data.bioontology.org/ontologies/OBI"
    sourceAcronym: "OBI"
```

Integrated search applies actions **before paging**, removing every match for each listed
`termIri` across all sources (deleting a branch root removes only that identifier and leaves its
descendants eligible — for instance, "assay", "imaging assay", "Other" becomes "assay", "Other").
Include at most one action per term.

## Default Value

A controlled-term default names a term by its IRI and label.

| Key | Value | Meaning |
|-----|-------|---------|
| `id` | IRI | The default term's IRI. |
| `label` | string | The default term's label. |

```yaml
  default:
    id: "http://purl.obolibrary.org/obo/UBERON_0002107"
    label: "liver"
```

The default supplies an initial choice and leaves the order unchanged, using the same `id` and
`label` keys as a controlled-term [instance value](../instances-core.md#field-values). For
several answers use `configuration.multiple: true` and a sequence of these objects in the
instance.
