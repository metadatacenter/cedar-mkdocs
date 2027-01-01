# Controlled Term Field

A controlled-term field stores the IRI of a selected term. In YAML its `type` is
`controlled-term-field`. Writers state `datatype: iri` on inline fields.
Readers infer `iri` when it is omitted.

The permitted terms are declared in a `values` sequence, which `actions` can refine and
`default` can seed with a starting term. Alternatively, a [bound controlled-term
field](../value-constraints.md#binding-a-field) binds to a published `datatype: iri` value
constraint via `constraint` — omitting `datatype`, `values`, and `includeInactive`, and
carrying no `actions`. Composed operators (`reference`, `intersection`, and `exclude`) belong
to standalone value constraints rather than inline fields.

## Value Specifications

An inline field needs at least one entry in `values`. A reader accepts a field that has none, so that
its author can add one, but validation refuses to store it. An empty sequence is refused on reading.

Use `type: term` for a single choice. Both kinds of choice carry an absolute
`termIri` and a `termLabel`. The field determines how to check that IRI.

- With `vocabulary`, CEDAR checks the term against the named ontology or code system.
- Without `vocabulary`, the list itself admits the answer. Optional `source` text
  records who supplied it. Omitting `source` gives the answer the source `CEDAR`.

A term cannot have both `source` and `vocabulary`. Neither the IRI's spelling nor a
source name selects a lookup. Use `type: ontology` or `type: branch` to offer a set
of terms from a vocabulary. Both also require `vocabulary.name`.

Every `vocabulary` must include two nonblank strings. The `system` identifies the
terminology authority and the `acronym` identifies a vocabulary within it. For
example, `{acronym: CL, system: bioportal}` selects the Cell Ontology in BioPortal.
CEDAR's terminology server can serve a locally ingested copy. The system name
does not specify a network endpoint.

`vocabulary.iri` identifies the vocabulary. Write an absolute IRI. CEDAR checks
that the text is a well-formed IRI but accepts a relative one, which would
identify no vocabulary. [Pinning a Version](#pinning-a-version) explains how
`vocabulary.version` selects a release. Optional `links` on the entry can supply
HTTP or HTTPS URLs for a `landingPage` and an `icon`.

### An Entire Ontology

Every term in a named ontology. Here a **Cell Type** field is bound to the whole Cell
Ontology, so any cell type is permitted.

| Key | Value | Meaning |
|-----|-------|---------|
| `type` | `ontology` | The source is a whole ontology. |
| `vocabulary.system` | string | Required terminology authority, e.g. `bioportal`. |
| `vocabulary.acronym` | string | The ontology's acronym, e.g. `CL`. |
| `vocabulary.name` | string | The ontology's name, e.g. Cell Ontology. |
| `vocabulary.iri` | IRI | The ontology's canonical, source-independent identity. |
| `vocabulary.serviceUri` | IRI | Optional ontology service address, written only when stated on the constraint. |
| `termCount` | nonnegative integer | Number of terms, when known. |
| `exclusions` | list of IRIs | Optional terms to omit from this ontology on an inline field. Each IRI must be absolute and distinct. A standalone value constraint uses its top-level `exclude` list instead. |

An ontology is identified by its `vocabulary.acronym` and `vocabulary.system` (and canonical `vocabulary.iri`
when known). Its service address `vocabulary.serviceUri` is optional: CEDAR neither requires nor derives
one from the acronym, and preserves any stated `vocabulary.serviceUri` verbatim.

```yaml
- key: "cell-type"
  type: controlled-term-field
  name: "Cell Type"
  datatype: iri
  values:
  - type: ontology
    vocabulary:
      acronym: "CL"
      system: "bioportal"
      name: "Cell Ontology"
      iri: "http://purl.obolibrary.org/obo/cl"
    links:
      landingPage: "https://bioportal.bioontology.org/ontologies/CL"
```

### A Branch of an Ontology

Every term at or below a chosen class. Here an **Organ** field is bound to the *organ*
branch of Uberon, so the value must be an organ.

| Key | Value | Meaning |
|-----|-------|---------|
| `type` | `branch` | The source is a branch rooted at a term. |
| `vocabulary.system` | string | Required terminology authority, e.g. `bioportal`. |
| `vocabulary.acronym` | string | The source ontology's acronym, e.g. `UBERON`. |
| `vocabulary.name` | string | The source ontology's name, e.g. Uber Anatomy Ontology. |
| `vocabulary.iri` | IRI | The source ontology's canonical identity. |
| `termBaseIri` | IRI | The branch root term's identifier. |
| `termBaseLabel` | string | The branch root term's label, e.g. organ. |
| `termMaxDepth` | nonnegative integer | Levels below the root. Omission or `0` means unlimited. |
| `operator` | string | Optional branch scope: `is-a` *(default: root and descendants)*, `descendant-of` *(descendants without root)*, or `descendant-leaf` *(only leaf descendants with no children)*. |

```yaml
- key: "organ"
  type: controlled-term-field
  name: "Organ"
  datatype: iri
  values:
  - type: branch
    termBaseIri: "http://purl.obolibrary.org/obo/UBERON_0000062"
    termBaseLabel: "organ"
    vocabulary:
      acronym: "UBERON"
      system: "bioportal"
      name: "Uber Anatomy Ontology"
      iri: "http://purl.obolibrary.org/obo/uberon"
    termMaxDepth: 0
    operator: is-a
```

### Individual Terms

The first two answers below come from the list. The second records an illustrative
caDSR permissible value. Only the last answer needs the Cell Ontology.

```yaml
type: controlled-term-field
name: Cell Type
datatype: iri
values:
  - type: term
    termIri: https://example.org/answers/other
    termLabel: Other
  - type: term
    termIri: https://repo.metadatacenter.org/cadsr/value-domains/8500001/meanings/711/code=UNK
    termLabel: Unknown
    source: caDSR
  - type: term
    termIri: http://purl.obolibrary.org/obo/CL_0000540
    termLabel: neuron
    vocabulary:
      acronym: CL
      system: bioportal
```

In the caDSR example, the form displays **Unknown** and the submitted code is
`UNK`. The illustrative IRI includes the value domain's public ID (`8500001`),
the value meaning's public ID (`711`) and the exact code, percent-encoded as needed.
When the importer groups equivalent meanings into one choice, it uses the lowest
numeric meaning ID in that group. The meaning version stays out of the IRI.

`termLabel` gives the preferred label from the list or vocabulary. Use
`termDisplayLabel` for different wording on the form. Writers omit it when
it matches the preferred label.

| Key | Value | Meaning |
|-----|-------|---------|
| `type` | `term` | The source is one term. |
| `vocabulary.system` | string | Required for vocabulary terms, e.g. `bioportal`. |
| `source` | string | Optional nonblank list provenance. Omit for vocabulary terms. |
| `vocabulary.acronym` | string | Required for vocabulary terms, e.g. `OBI`. |
| `vocabulary.iri` | IRI | The source ontology's canonical identity. |
| `termIri` | IRI | The term's identifier. |
| `termLabel` | string | The preferred label from the list or vocabulary. |
| `termDisplayLabel` | string | An optional label specific to this field. |

Here an **Assay Type** field permits exactly three assay classes from the Ontology for
Biomedical Investigations.

```yaml
- key: "assay-type"
  type: controlled-term-field
  name: "Assay Type"
  datatype: iri
  values:
  - type: term
    termIri: "http://purl.obolibrary.org/obo/OBI_0002564"
    termLabel: "histopathology assay"
    vocabulary:
      acronym: "OBI"
      system: "bioportal"
      iri: "http://purl.obolibrary.org/obo/obi"
  - type: term
    termIri: "http://purl.obolibrary.org/obo/OBI_0000185"
    termLabel: "imaging assay"
    vocabulary:
      acronym: "OBI"
      system: "bioportal"
      iri: "http://purl.obolibrary.org/obo/obi"
  - type: term
    termIri: "http://purl.obolibrary.org/obo/OBI_0002119"
    termLabel: "microscopy assay"
    vocabulary:
      acronym: "OBI"
      system: "bioportal"
      iri: "http://purl.obolibrary.org/obo/obi"
```

Here the same field renames one of its terms for the people filling it in, while the term itself is
unchanged:

```yaml
  - type: term
    termIri: "http://purl.obolibrary.org/obo/OBI_0002564"
    termLabel: "histopathology assay"
    vocabulary:
      acronym: "OBI"
      system: "bioportal"
    termDisplayLabel: "Histopathology"
```

## Pinning a Version

A published template should stay reproducible: the terms a field offers should not shift when the
underlying vocabulary is later updated. A vocabulary with no `vocabulary.version` or an explicit `vocabulary.version: "latest"`
is *unpinned*, and at populate time it resolves against whatever version of its source the terminology
server currently serves. That is convenient while authoring and is how a field behaves unless you say
otherwise, but it is not reproducible: as the source ontology is revised, an unpinned field's permitted
terms, their labels, and their place in the hierarchy can change under an already-published template. A
value someone picked last year may be renamed, moved, or obsoleted this year.

Writers omit an unpinned version. To pin an entry, supply a `vocabulary.version`
mapping with a nonblank `id`. The two other keys are optional. An
[instance answer](../instances-core.md#vocabulary-provenance) records an
actual release and cannot use `"latest"`.

| Key | Value | Meaning |
|-----|-------|---------|
| `id` | string | The snapshot's content hash — a hash of the extracted ontology. Unique *within* an ontology (snapshots are partitioned by ontology iri, so two ontologies can share a hash), so together with `vocabulary.iri` — the ontology's canonical identity — it pins the constraint to one exact snapshot. |
| `effectiveDate` | string | When that snapshot was ingested or released. A human-facing label. |
| `declaredVersion` | string | The version string the source itself declared, when it has one. A human-facing label; not guaranteed unique. |

Only the content-hash `id` — read together with the ontology's `vocabulary.iri` — pins reproducibly;
`effectiveDate` and `declaredVersion` are provenance labels for people to read. Each example below shows
one `values` entry with a `vocabulary.version` added; the surrounding field is unchanged from its unpinned form.

### An Entire Ontology, Pinned

```yaml
- type: ontology
  vocabulary:
    acronym: "CL"
    system: "bioportal"
    name: "Cell Ontology"
    iri: "http://purl.obolibrary.org/obo/cl"
    version:
      id: "a1b2c3d4e5f6"
      effectiveDate: "2026-06-15"
      declaredVersion: "2026-06-15"
```

### A Branch, Pinned

```yaml
- type: branch
  termBaseIri: "http://purl.obolibrary.org/obo/UBERON_0000062"
  termBaseLabel: "organ"
  vocabulary:
    acronym: "UBERON"
    system: "bioportal"
    name: "Uber Anatomy Ontology"
    iri: "http://purl.obolibrary.org/obo/uberon"
    version:
      id: "7a8b9c0d1e2f"
      effectiveDate: "2026-05-30"
      declaredVersion: "2026-05-01"
  termMaxDepth: 0
```

### Individual Terms, Pinned

Each term entry pins independently, so a field can mix terms from different versions if needed.

```yaml
- type: term
  termIri: "http://purl.obolibrary.org/obo/OBI_0002564"
  termLabel: "histopathology assay"
  vocabulary:
    acronym: "OBI"
    system: "bioportal"
    iri: "http://purl.obolibrary.org/obo/obi"
    version:
      id: "3c4d5e6f7a8b"
      effectiveDate: "2026-04-20"
      declaredVersion: "2026-04-20"
```

## Combining Specifications

A field permits the union of its entries. For example, the following field offers all terms from CL
and two additional terms from UBERON. Writers group entries in the order `ontology`, `term`,
`branch`. Search ranking determines the order of the results.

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
    vocabulary:
      acronym: "CL"
      system: "bioportal"
      name: "Cell Ontology"
      iri: "http://purl.obolibrary.org/obo/cl"
  - type: term
    termIri: "http://purl.obolibrary.org/obo/UBERON_0000178"
    termLabel: "blood"
    vocabulary:
      acronym: "UBERON"
      system: "bioportal"
  - type: term
    termIri: "http://purl.obolibrary.org/obo/UBERON_0002481"
    termLabel: "bone tissue"
    vocabulary:
      acronym: "UBERON"
      system: "bioportal"
```

Here a **Sample Type** field permits any cell type (all of the Cell Ontology) plus the two named
UBERON classes *blood* and *bone tissue* — a single merged list of choices.

### Repeated Entries

List each entry once. Readers and validation refuse an entry that repeats an earlier one. Key order
does not distinguish two entries, and neither does a key that states its default:

| Key | Stated default |
| --- | --- |
| `version` in `vocabulary` | `latest` |
| `operator` | `is-a` |
| `termMaxDepth` | `0` |
| `termDisplayLabel` | the same text as `termLabel` |
| `source` on a term without a `vocabulary` | `CEDAR` |

Entries that differ in any other way are distinct, even when they select the same terms. A branch
entry can therefore accompany an entry for the whole ontology.

### Choosing the Scope of an Exclusion

| Intent | Where to put the rule | What it removes |
| --- | --- | --- |
| Omit a term from one inline ontology | `exclusions` on that `ontology` entry | The listed IRIs from that entry alone |
| Omit a term from all inline sources | [`actions`](#actions) on the field | Each deleted IRI from the combined result |
| Subtract a set from a reusable definition | [`exclude`](../value-constraints.md#controlled-term-constraints) on the constraint | The union of the listed operands |

This catalogue entry excludes a retired specimen code. A second entry could still supply that code.
The optional `termCount` describes the source, independently of which
terms the field admits.

```yaml
- key: "specimen"
  type: controlled-term-field
  name: "Specimen"
  datatype: iri
  values:
  - type: ontology
    vocabulary:
      acronym: "SPEC"
      system: "bioportal"
      name: "Specimen catalogue"
      iri: "https://example.org/specimens"
      serviceUri: "https://example.org/api/specimens"
    termCount: 120
    exclusions:
    - "https://example.org/specimens/retired"
    links:
      landingPage: "https://example.org/specimens"
      icon: "https://example.org/specimens/icon.svg"
```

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
| `vocabulary` | mapping | vocabulary action | Supply `acronym`, `system` and `serviceUri`. |
| `source` | string | optional for a list | Provenance of a listed answer. Defaults to `CEDAR`. |
| `sourceServiceUri` | URI | listed answer action | Service address retained on the action. |

For an action, use the same system as the field's vocabulary with that acronym.
JSON actions store only the acronym and service address. If the field has no
matching vocabulary, only `bioportal` can be recovered. An action cannot distinguish
two systems with the same acronym on one field.

This field combines the OBI assay branch with two answers from a study registry.
One action removes a retired registry answer using the list's `sourceServiceUri`.
The other removes the imaging assay using the OBI `vocabulary`.

```yaml
- key: "assay"
  type: controlled-term-field
  name: "Assay"
  datatype: iri
  values:
  - type: term
    termIri: "https://example.org/values/other"
    termLabel: "Other"
    source: "Study registry"
  - type: term
    termIri: "https://example.org/values/unspecified"
    termLabel: "Unspecified"
    source: "Study registry"
  - type: branch
    termBaseIri: "http://purl.obolibrary.org/obo/OBI_0000070"
    termBaseLabel: "assay"
    vocabulary:
      acronym: "OBI"
      system: "bioportal"
      name: "Ontology for Biomedical Investigations"
    termMaxDepth: 0
  actions:
  - action: delete
    termIri: "https://example.org/values/unspecified"
    source: "Study registry"
    sourceServiceUri: "https://example.org/values"
  - action: delete
    termIri: "http://purl.obolibrary.org/obo/OBI_0000185"
    vocabulary:
      acronym: "OBI"
      system: "bioportal"
      serviceUri: "https://data.bioontology.org/ontologies/OBI"
```

Integrated search applies actions **before paging**, removing every occurrence of
each listed `termIri` across all sources. Deleting a branch root leaves its descendants
eligible. One action is enough for each term.

Older stored fields can contain `action: move` with an integer `to` position, and they can contain
several actions for one term. The YAML readers and writers preserve these entries. Integrated
search ignores a `move` because the position referred to a particular page of search results. Use
only `delete` when writing new actions.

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
