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

An entry with `type: term` offers a single term. It has a `termIri` and a `termLabel`, and
it takes one of two forms.

- A **vocabulary term** has a `vocabulary`. CEDAR checks the term against the vocabulary that the
  mapping identifies.
- A **listed answer** has no `vocabulary`. The entry itself admits the answer. Optional `source` text
  records who supplied it, and an answer without `source` has the source `CEDAR`.

A term cannot have both `source` and `vocabulary`. Neither the IRI's spelling nor a
source name selects a lookup. Use `type: ontology` or `type: branch` to offer a set
of terms from a vocabulary. Every kind of entry can have `links`, a mapping of HTTP or HTTPS URLs for
a `landingPage` and an `icon`.

### Identifying a Vocabulary

A `vocabulary` mapping identifies one terminology and, when needed, one release of it. The `system`
and `acronym` together select the vocabulary. For example, `{acronym: CL, system: bioportal}` selects
the Cell Ontology in BioPortal. The system is an identifier rather than a network endpoint, so CEDAR's
terminology server can answer from a copy that it has ingested.

| Key | Value | Meaning |
| --- | --- | --- |
| `acronym` | nonblank string | Identifies the vocabulary within its system, as `CL` does. |
| `system` | lowercase token | Identifies the terminology authority. The token begins with a letter and contains only lowercase letters, digits and hyphens, as in `bioportal`. |
| `name` | nonblank string | The vocabulary's name, such as Cell Ontology. |
| `iri` | IRI | The vocabulary's canonical identity, independent of the system that serves it. |
| `serviceUri` | IRI | The address of the vocabulary in a terminology service. |
| `version` | mapping or `latest` | The release to use. See [Pinning a Version](#pinning-a-version). |

The kind of entry determines which of these keys its `vocabulary` has. Readers refuse a mapping that
lacks a required key or has one that its entry does not take. An
[instance answer](../instances-core.md#vocabulary-provenance) uses a smaller set of the same keys.

| Key | `ontology` | `branch` | `term` | [Action](#actions) | Instance answer |
| --- | --- | --- | --- | --- | --- |
| `acronym` | required | required | required | required | refused |
| `system` | required | required | required | required | optional |
| `name` | required | required | refused | refused | refused |
| `iri` | optional | optional | optional | refused | optional |
| `serviceUri` | optional | refused | refused | required | refused |
| `version` | optional | optional | optional | refused | optional |

Readers and validation refuse a `system` that is not a lowercase token, in a definition and in an
answer. Write `vocabulary.iri` as an absolute IRI. CEDAR checks that the text is a well-formed IRI but accepts a
relative one, which would identify no vocabulary. CEDAR does not derive a `serviceUri` from the
acronym, and it preserves a stated one as written.

### An Entire Ontology

Every term in a named ontology. Here a **Cell Type** field is bound to the whole Cell
Ontology, so any cell type is permitted.

| Key | Value | Meaning |
|-----|-------|---------|
| `type` | `ontology` | The source is a whole ontology. |
| `vocabulary` | mapping | [Identifies the ontology](#identifying-a-vocabulary). |
| `termCount` | nonnegative integer | Number of terms, when known. |
| `exclusions` | list of [standalone absolute IRIs](../core-structure.md#standalone-absolute-iris) | Optional terms to omit from this ontology on an inline field. Each IRI must be distinct. A standalone value constraint uses its top-level `exclude` list instead. |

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
| `termBaseIri` | [standalone absolute IRI](../core-structure.md#standalone-absolute-iris) | The branch root term's identifier. |
| `termBaseLabel` | string | The branch root term's label, e.g. organ. |
| `vocabulary` | mapping | [Identifies the ontology](#identifying-a-vocabulary) that contains the branch. |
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
name: "Cell Type"
datatype: iri
values:
  - type: term
    termIri: "https://example.org/answers/other"
    termLabel: "Other"
  - type: term
    termIri: "https://repo.metadatacenter.org/cadsr/value-domains/8500001/meanings/711/code=UNK"
    termLabel: "Unknown"
    source: "caDSR"
  - type: term
    termIri: "http://purl.obolibrary.org/obo/CL_0000540"
    termLabel: "neuron"
    vocabulary:
      acronym: "CL"
      system: "bioportal"
```

In the caDSR example, the form displays **Unknown** and the answer is the term's IRI.
A permissible value in caDSR also has a code, here `UNK`. An entry has no key for the code that a
list assigns to an answer. A list that needs its codes can make each one part of the `termIri`, as
this IRI does.

`termLabel` gives the preferred label from the list or vocabulary. Use
`termDisplayLabel` for different wording on the form. Writers omit it when
it matches the preferred label.

| Key | Value | Meaning |
|-----|-------|---------|
| `type` | `term` | The source is one term. |
| `termIri` | [standalone absolute IRI](../core-structure.md#standalone-absolute-iris) | The term's identifier. |
| `termLabel` | string | The preferred label from the list or vocabulary. |
| `source` | string | Who supplied a listed answer, as nonblank text. |
| `vocabulary` | mapping | [Identifies the vocabulary](#identifying-a-vocabulary) of a vocabulary term. |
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
mapping with an `id`. The two other keys are optional. An
[instance answer](../instances-core.md#vocabulary-provenance) records the release that
supplied its term with the same three keys, and cannot use `latest`.

| Key | Value | Meaning |
|-----|-------|---------|
| `id` | string | The release's content hash. Unlike the `id` of an artifact or an answer, it is not an IRI. |
| `effectiveDate` | string | When the release was published or ingested. |
| `declaredVersion` | string | The version string the source itself declared, when it has one. It is not guaranteed to be unique. |

CEDAR's terminology store computes the hash from the content of the release, as a SHA-256 digest
written in 64 lowercase hexadecimal digits. Copy it exactly, since CEDAR compares the whole string.
CEDAR finds a pinned release by `system`, `acronym` and `id` together. All three are needed, because
two vocabularies with the same content have the same hash. A stated `vocabulary.iri` must be the
vocabulary's own IRI, but CEDAR does not find the release by it. When the store does not hold the
release, CEDAR reports that the pin cannot be resolved instead of using another release.

The `effectiveDate` and `declaredVersion` play no part in the lookup. They describe the release for
people who read the definition.

### An Entire Ontology, Pinned

```yaml
- type: ontology
  vocabulary:
    acronym: "CL"
    system: "bioportal"
    name: "Cell Ontology"
    iri: "http://purl.obolibrary.org/obo/cl"
    version:
      id: "49f567df95286cd30bd24d90048d03e3fe200ceca578780dfc7902818f4f82e1"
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
      id: "952a7dbc97970615d2fa03d5b29f2e95d6353598c49f78b21b9c1cbfd6fa6ac7"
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
      id: "032584c8e6faf8d3629ac1656717463d3ef72e6e39ab785eb37db38739705a0e"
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
terms. A constraint that refers to another one
[admits an inactive term only when both allow it](../value-constraints.md#composing-with-references).

## Actions

The value specifications above are aggregated first — their union, per [Combining
Specifications](#combining-specifications). `actions` then refines that combined set: an action
removes a term from it. `actions` is a field-level sequence, a sibling of `values`.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `action` | `delete` | required | Remove the term. |
| `termIri` | [standalone absolute IRI](../core-structure.md#standalone-absolute-iris) | required | The affected term. |
| `vocabulary` | mapping | conditional | Required when the action removes a vocabulary term, and refused otherwise. [Identifies the vocabulary](#identifying-a-vocabulary) with `acronym`, `system` and `serviceUri`. |
| `source` | string | optional | Who supplied a listed answer. Defaults to `CEDAR`. Refused beside `vocabulary`. |
| `sourceServiceUri` | URI | conditional | The service address of a listed answer. Required when the action has no `vocabulary`, and refused beside one. |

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
eligible. One action is enough for each term, and a reader refuses an action that repeats another.

## Settings Kept for Stored Artifacts

Some stored fields carry two settings that CEDAR no longer acts on. CEDAR keeps them, so that
reading and writing a stored artifact does not change it. They have no effect on the form or on the
terms that it offers, and an author should not write them.

| Key | Where it appears | Value | What it recorded |
|-----|------------------|-------|------------------|
| `action: move` | an entry of `actions` | the word `move` | A change to a term's place in the results. |
| `to` | an entry with `action: move` | integer | The place that the term moved to. |
| `valueRecommendation` | `configuration` of a `text-field` or a `controlled-term-field`, or the top level of a standalone one | Boolean | Whether the form suggested answers based on earlier instances. |

An entry with `action: move` identifies its term with the same keys as one with `action: delete`.

This stored field carries both settings. Its action recorded that the liver had been moved to the
first place in the results, which is numbered 0.

```yaml
- key: "tissue"
  type: controlled-term-field
  name: "Tissue"
  datatype: iri
  values:
    - type: ontology
      vocabulary:
        acronym: "UBERON"
        system: "bioportal"
        name: "Uber-anatomy ontology"
  actions:
    - action: move
      to: 0
      termIri: "http://purl.obolibrary.org/obo/UBERON_0002107"
      vocabulary:
        acronym: "UBERON"
        system: "bioportal"
        serviceUri: "https://data.bioontology.org/ontologies/UBERON"
  configuration:
    valueRecommendation: true
```

## Default Value

A controlled-term default names a term by its IRI and label.

| Key | Value | Meaning |
|-----|-------|---------|
| `id` | [standalone absolute IRI](../core-structure.md#standalone-absolute-iris) | The default term's IRI. |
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
