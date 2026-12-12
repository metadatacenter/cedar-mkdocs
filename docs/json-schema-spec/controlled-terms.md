# Controlled Terms

In CEDAR we may specify that the value of a field should be the IRI of a class in a
particular ontology. There are four main ways to constrain the possible values of a
particular field. We can select specific ontology classes, branches of ontologies, classes
from entire ontologies, or value sets, which are collections of values.

The possible values of a field can be composed of some combination of these four constraint
types. The union of all the constraints is used as the set of values that may be entered
by the user. Individual values may then be excluded or moved.

A controlled-term field uses `"_ui": {"inputType": "textfield"}` and the
[IRI value schema](structure.md#iri-values). Each source is an object in an array
under `_valueConstraints`. The following table lists the keys the Java reader expects
on each entry. Every `uri` is an absolute IRI.

| Array | Required entry keys | What `uri` identifies |
| --- | --- | --- |
| `ontologies` | `uri`, `acronym`, `name` | The ontology's service address |
| `classes` | `uri`, `source`, `label`, `prefLabel`, `type` | The individual term |
| `branches` | `uri`, `source`, `acronym`, `name`, `maxDepth` | The root term of the branch |
| `valueSets` | `uri`, `vsCollection`, `name` | The value set |

The examples below are excerpts from `_valueConstraints`. They can be combined in the same
object with `requiredValue`, `actions`, and `defaultValue`. The writer may include empty
arrays for unused sources.

## Ontologies

This field contains a set of ontologies from which controlled terms can be selected.
It stores an array of IRIs of ontologies, together with an acronym and name for each
specified ontology. The following example specifies that field values should come from
the MEDDRA and RXNORM ontologies. An optional integer `numTerms` gives the term count.

```json
{
  "ontologies": [
    {
      "uri": "https://data.bioontology.org/ontologies/MEDDRA",
      "acronym": "MEDDRA",
      "name": "Medical Dictionary for Regulatory Activities Terminology"
    },
    {
      "uri": "https://data.bioontology.org/ontologies/RXNORM",
      "acronym": "RXNORM",
      "name": "RxNorm Vocabulary"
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

The `source` string names the source, commonly by acronym. The source's preferred term
is `prefLabel`. The form can use a customized `label`. Supply both even if they are
identical. Use `OntologyClass` for a class and `Value` for a value-set member. These
are values of `type` inside a constraint entry, independent of JSON Schema `type` and
JSON-LD `@type`.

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
      "maxDepth": 3
    }
  ]
}
```

Here `source` names the ontology, `acronym` identifies it, and `name` labels the root.
The integer `maxDepth` specifies how many levels below the root to include. Zero means
unlimited depth.

## Value Sets

This field constrains the accepted values to members of particular value sets.
The `vsCollection` string identifies the collection containing the set. The `name`
labels the set itself. As with ontologies, `numTerms` is an optional integer.

```json
{
  "valueSets": [
    {
      "uri": "https://purl.humanatlas.io/vocab/hravs#HRAVS_1000371",
      "vsCollection": "HRAVS",
      "name": "Analyte class"
    }
  ]
}
```

## Vocabulary Versions

Each entry in any of the four arrays can carry additional source information.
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

A version object requires a nonblank `id`, the content hash identifying a snapshot within
its source vocabulary. The optional strings `effectiveDate` and `declaredVersion` describe
the snapshot for display. Only the identifier selects the version within the source.
The reader treats `"version": "latest"` as unpinned and the writer omits it. Each entry
can pin a different version. This version is independent of the
[template's version](provenance.md#schema-artifact-versions).

## Actions

The `actions` array applies to the combined list of terms. Each action identifies its
target by `termUri`, `type` (`OntologyClass` or `Value`), `source`, and `sourceUri`.
Use `delete` to exclude a term or `move` with an integer `to` to reposition a term
in the combined list. For example, to exclude imaging assays from the assay branch,
add this entry alongside `branches`.

```json
{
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

Include both source properties for validation even though the reader accepts actions
that omit them. Use `actions` to record exclusions. The Java writer does not preserve
per-source `exclusions` arrays.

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

The same selection in an instance uses `@id`.

```json
{
  "@id": "http://purl.obolibrary.org/obo/OBI_0000185",
  "rdfs:label": "Imaging"
}
```

Use an array of these objects for a repeated controlled-term field. The array wrapper
determines repetition. `multipleChoice` is reserved for literal choice fields.
