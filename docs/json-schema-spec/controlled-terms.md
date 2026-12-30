# Controlled Terms

A controlled-term field stores the IRI of the selected term. An inline field can offer
an entire ontology, a branch or individual terms. CEDAR combines these sources and
applies exclusions to the result. To share the same rules across fields, bind a
[published value constraint](value-constraints.md#bound-fields).

A controlled-term field uses `"_ui": {"inputType": "textfield"}` and the
[IRI value schema](structure.md#iri-values). Each source is an object in an array
under `_valueConstraints`. The following table lists the keys the Java reader expects
on each entry. Every `uri` is an absolute IRI.

| Array | Required entry keys | What `uri` identifies |
| --- | --- | --- |
| `ontologies` | `acronym` (or `uri`), `name` | Optional service address of the ontology |
| `classes` | `uri`, `source`, `label`, `prefLabel`, `type` | The individual term |
| `branches` | `uri`, `source`, `acronym`, `name`, `maxDepth` | The root term of the branch |

The examples below are excerpts from `_valueConstraints`. They can be combined in the same
object with `requiredValue`, `actions`, and `defaultValue`. The writer may include empty
arrays for unused sources. For [YAML export](../yaml-mapping.md#controlled-terms), keep
`valueSets` empty or omit it. List individual terms in `classes`.

## Ontologies

This field contains a set of ontologies from which controlled terms can be selected.
Each entry names the ontology by `acronym` and `name`, with optional canonical `iri`,
`sourceSystem`, `version`, `links`, and integer `numTerms`. The service address `uri` is
optional. CEDAR preserves the address exactly when supplied. This example accepts
terms from MEDDRA and RXNORM.

```json
{
  "ontologies": [
    {
      "acronym": "MEDDRA",
      "name": "Medical Dictionary for Regulatory Activities Terminology",
      "sourceSystem": "bioportal"
    },
    {
      "acronym": "RXNORM",
      "name": "RxNorm Vocabulary",
      "sourceSystem": "bioportal"
    }
  ]
}
```

## Classes

A common use case is to constrain the values of a field to a predefined set of classes,
which may come from different ontologies. Here an Assay Type field offers two terms.

```json
{
  "classes": [
    {
      "uri": "http://purl.obolibrary.org/obo/OBI_0000185",
      "source": "OBI",
      "label": "Imaging",
      "prefLabel": "imaging assay",
      "type": "OntologyClass"
    },
    {
      "uri": "http://purl.obolibrary.org/obo/OBI_0002564",
      "source": "OBI",
      "label": "Histopathology",
      "prefLabel": "histopathology assay",
      "type": "OntologyClass"
    }
  ]
}
```

Here `source` identifies the originating vocabulary (commonly by acronym), `prefLabel` holds the
term's preferred label from that vocabulary, and `label` holds the display label shown in the form
(supply both even when they are identical). For a local term, pair `"source": "LOCAL"`
with `"type": "Value"`. For an ontology term, use the vocabulary acronym and
`"type": "OntologyClass"`. The case-sensitive `LOCAL` convention lets YAML express
both as `type: term`. See the [example with a local term](#actions).

## Branches

The `branches` field is analogous to the `ontologies` field, but restricts values to
branches within ontologies. This example restricts the possible values to the branch
rooted at the assay class in the Ontology for Biomedical Investigations.

```json
{
  "branches": [
    {
      "uri": "http://purl.obolibrary.org/obo/OBI_0000070",
      "source": "Ontology for Biomedical Investigations",
      "acronym": "OBI",
      "name": "assay",
      "maxDepth": 3,
      "operator": "descendant-of"
    }
  ]
}
```

Here `source` names the ontology, `acronym` identifies it, and `name` labels the root.
The integer `maxDepth` specifies how many levels below the root to include (zero means
unlimited depth). The optional `operator` specifies which branch members are admitted:
`"is-a"` *(default when omitted: root and descendants)*, `"descendant-of"` *(descendants
without the root)*, or `"descendant-leaf"` *(only leaf descendants with no children)*.

## Vocabulary Versions

Each source entry can carry additional vocabulary information.
For example, a field can refer to one specific version of the Cell Ontology.
The version identifier below is illustrative. Use the identifier returned by the
terminology service when pinning a real entry.

```json
{
  "ontologies": [
    {
      "uri": "https://data.bioontology.org/ontologies/CL",
      "acronym": "CL",
      "name": "Cell Ontology",
      "iri": "http://purl.obolibrary.org/obo/cl",
      "sourceSystem": "bioportal",
      "version": {
        "id": "a1b2c3d4e5f6",
        "effectiveDate": "2026-06-15",
        "declaredVersion": "2026-06-15"
      },
      "links": {
        "landingPage": "https://bioportal.bioontology.org/ontologies/CL"
      }
    }
  ]
}
```

| Optional property | Meaning |
| --- | --- |
| `iri` | The source vocabulary's canonical IRI. A branch's `uri` still identifies the branch root. |
| `sourceSystem` | The service supplying the vocabulary. Absence means BioPortal. |
| `version` | A pin to a particular state of the vocabulary. Omission means the latest available state. |
| `links` | An object with optional `landingPage` and `icon` HTTP or HTTPS URLs for display. |

A `version` object requires a nonblank `id` — the content hash identifying one snapshot within its
source vocabulary — while `effectiveDate` and `declaredVersion` are optional display labels. Only
`id` selects the snapshot; `"version": "latest"` is treated as unpinned and omitted on write.
Each entry can pin its own vocabulary release independently of the
[template's version](provenance.md#schema-artifact-versions).

## Combining Sources and Inactive Terms

An ontology contributes all its terms. A branch selects terms according to `maxDepth`
and `operator`. The `classes` array contributes individual terms. The
[YAML form](../yaml-spec/field-types/controlled-term-field.md#combining-specifications)
groups these sources in a single `values` sequence. Search ranking determines
the order of the results.

By default, controlled-term search and validation exclude terms their vocabulary marks
obsolete or retired. Set `"includeInactive": true` inside `_valueConstraints` to admit
inactive terms. Use `actions` to exclude individual terms from an inline field.
Composed `values`, `exclude`, `reference` and `intersection` belong exclusively to
[Standalone Value Constraint Artifacts](value-constraints.md#standalone-value-constraint-artifacts)
and [Bound Fields](value-constraints.md#bound-fields) (bound fields never carry `actions`).

## Actions

Use `_valueConstraints.actions` alongside the source arrays. Each action applies to
the **combined results** of the field. Here an assay field offers the OBI assay
branch and the local term "Other", and excludes the imaging
assay. Compare the
[same field in YAML](../yaml-spec/field-types/controlled-term-field.md#actions).

```json
{
  "classes": [
    {
      "uri": "https://example.org/values/other",
      "source": "LOCAL",
      "label": "Other",
      "prefLabel": "Other",
      "type": "Value"
    }
  ],
  "branches": [
    {
      "uri": "http://purl.obolibrary.org/obo/OBI_0000070",
      "source": "Ontology for Biomedical Investigations",
      "acronym": "OBI",
      "name": "assay",
      "maxDepth": 0
    }
  ],
  "actions": [
    {
      "action": "delete",
      "termUri": "http://purl.obolibrary.org/obo/OBI_0000185",
      "type": "OntologyClass",
      "source": "OBI",
      "sourceUri": "https://data.bioontology.org/ontologies/OBI"
    }
  ]
}
```

| Key | Meaning |
| --- | --- |
| `action` | `delete`, which excludes the named term. |
| `termUri` | Absolute IRI of the individual term. |
| `type` | `OntologyClass` for an ontology term or `Value` for a local term. |
| `source`, `sourceUri` | Source acronym and address. Include both for validation even though the Java JSON reader accepts omissions. |

Integrated search applies these actions before splitting results into pages, removing every result
whose IRI matches a `termUri` across every source (deleting a branch root leaves its descendants
eligible — for example, "assay", "imaging assay", "Other" becomes "assay", "Other"). List each
excluded IRI at most once.

## Default Term

For the Assay Type field with two explicit classes, the default can be the imaging
assay. A controlled-term default contains `termUri` and a nonempty `rdfs:label`.

```json
{
  "defaultValue": {
    "termUri": "http://purl.obolibrary.org/obo/OBI_0000185",
    "rdfs:label": "Imaging"
  }
}
```

The same selection in an instance uses `@id` and may carry `skos:notation` alongside
fill-time vocabulary provenance (`sourceSystem`, `sourceIri`, and `version`):

```json
{
  "@id": "http://purl.obolibrary.org/obo/OBI_0000185",
  "rdfs:label": "Imaging",
  "skos:notation": "OBI:0000185",
  "sourceSystem": "bioportal",
  "sourceIri": "http://purl.obolibrary.org/obo/obi",
  "version": {
    "id": "3c4d5e6f7a8b",
    "effectiveDate": "2026-04-20",
    "declaredVersion": "2026-04-20"
  }
}
```

For a repeating controlled-term field, wrap the field schema in an array so the instance holds an
array of these term objects (`multipleChoice` is reserved for literal choice fields).
