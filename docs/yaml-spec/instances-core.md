# Instances: Core Structure

A template instance is an instance artifact. It holds metadata that conforms to a template.
In YAML it identifies its template with `isBasedOn`. It gives a value for each field or nested
element under `children`, keyed by the child's `key`. The `key` is the identifier the
template assigns each child, not its display name.

```yaml
type: instance
name: "SDY232"
description: "Metadata for the SDY232 cardiology study"
id: "https://repo.metadatacenter.org/template-instances/1f9a2b3"
isBasedOn: "https://repo.metadatacenter.org/templates/ec3f500"
children:
  study-name:
    value: "Cardiology cohort"
```

## Field Values

Which keys a field's value carries depends on the kind of value. A plain literal carries
just `value`. A typed literal adds `datatype` (numbers, temporal values, durations, and
Booleans). A controlled term carries `id` with a `label`, and may also carry `notation`
and fill-time vocabulary provenance (`sourceSystem`, `sourceIri`, and `version`).

```yaml
type: instance
name: "SDY232"
isBasedOn: "https://repo.metadatacenter.org/templates/ec3f500"
children:
  study-name:
    value: "Cardiology cohort"
  participants:
    value: "2323"
    datatype: xsd:int
  processing-time:
    value: "PT1H30M"
    datatype: xsd:duration
  consent-recorded:
    value: true
    datatype: xsd:boolean
  disease:
    id: "http://purl.obolibrary.org/obo/DOID_530"
    label: "eyelid disease"
```

Write string, numeric, temporal, and duration answers as strings, while native Boolean answers
(`datatype: xsd:boolean`) use YAML booleans (`true` or `false`, or `null` when cleared in a
repeating list). Language-tagged strings add `language` alongside `value` (for example
`value: "Étude"` with `language: "fr"`). Omit `language` when unknown. A populated
literal may have a language tag or a datatype, never both. Keep `label` for answers
that identify a resource. Links and external-authority answers use `id`. A single
field value cannot carry both `id` and `value`. For a resource answer,
`id` identifies the resource and `datatype`, if present, identifies its RDF
class. Use an absolute IRI for each. The JSON-LD keyword `@id` is never a
class name.

Both full and compact YAML omit unanswered fields declared by the template when they have
no label or notation, even when they have a datatype. A [named attribute](field-types/attribute-value-field.md#in-an-instance)
with its own `propertyIri` keeps that mapping because the template cannot restore it.
When converting back to JSON, supply the template to restore child property mappings
and empty placeholders (`{"@value": null}` — keeping `@type` on typed fields — or `{}`
for IRI fields); see
[Representing Template Fields](../json-schema-spec/structure.md#representing-template-fields).
Although YAML readers also accept a nonempty list of datatypes on a single answer, generated JSON
field schemas permit only one datatype per value.

A controlled term value can carry two further labels drawn from its vocabulary. `prefLabel`
holds the term's preferred label, the canonical name the vocabulary assigns it, which may
differ from the `label` shown to the author. `notation` holds the term's short code or
accession within the vocabulary.

```yaml
  disease:
    id: "http://purl.obolibrary.org/obo/DOID_530"
    label: "eyelid disease"
    prefLabel: "eyelid disease"
    notation: "DOID:530"
```

The generated [IRI value schema](../json-schema-spec/structure.md#iri-values)
allows `label`, `notation`, and vocabulary provenance. Only include `prefLabel` on an answer
when the stored schema allows `skos:prefLabel`. A term's preferred label in a vocabulary
constraint belongs on the field definition.

### Vocabulary Provenance

A term or identifier value drawn from a controlled vocabulary or external authority can record
where the value came from and which vocabulary release supplied it directly on the answer using
`sourceSystem`, `sourceIri`, and `version`, placed after `language` in both full and compact
YAML.

| Key | Value | Presence | Meaning |
| --- | --- | --- | --- |
| `sourceSystem` | string | optional | The service or registry that supplied the term (for example `"bioportal"`, `"orcid"`, `"ror"`). |
| `sourceIri` | IRI | optional | The canonical IRI of the source vocabulary or authority. |
| `version` | mapping | optional | The resolved vocabulary release that answered at fill time. |
| `version.id` | string | required in `version` | Content hash identifying the exact snapshot within `sourceIri`. |
| `version.effectiveDate` | string | optional | Release or ingest calendar date of the snapshot (quote date-like values in YAML). |
| `version.declaredVersion` | string | optional | Version label declared by the upstream vocabulary, when present. |

All provenance keys are optional and require an `id` on the field value; a value without `id`
cannot carry provenance. Unversioned external authorities such as ORCID, ROR, and RRID record
`sourceSystem` and `sourceIri` without `version`. Provenance keys carry no JSON-LD `@context`
mapping and are omitted when converting an instance to RDF.

The following complete YAML instance shows vocabulary provenance on a top-level controlled-term
answer, inside a repeated element, alongside an unversioned external authority answer and a
plain legacy term without provenance. Compare the
[same structure in JSON-LD](../json-schema-spec/semantics.md#controlled-term-provenance-in-json-ld).

```yaml
type: instance
name: "Clinical specimen 042"
id: "https://repo.metadatacenter.org/template-instances/8d2c4f7a-5e1b-4a93-9c60-3f7b1e8a2d45"
isBasedOn: "https://repo.metadatacenter.org/templates/5d3a6b0e-91f4-4c2a-b7d8-2e6f0a1c9b54"
children:
  disease:
    id: "http://purl.obolibrary.org/obo/DOID_9351"
    label: "diabetes mellitus"
    notation: "DOID:9351"
    sourceSystem: "bioportal"
    sourceIri: "http://purl.obolibrary.org/obo/doid"
    version:
      id: "63ef56df1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5"
      effectiveDate: "2026-07-01"
      declaredVersion: "2026-06-30"
  investigator:
    id: "https://orcid.org/0000-0003-3325-793X"
    label: "Mark Musen"
    sourceSystem: "orcid"
    sourceIri: "https://orcid.org/"
  visits:
  - children:
      species:
        id: "http://purl.obolibrary.org/obo/NCBITaxon_9606"
        label: "Homo sapiens"
        notation: "NCBITaxon:9606"
        sourceSystem: "bioportal"
        sourceIri: "http://purl.obolibrary.org/obo/ncbitaxon"
        version:
          id: "b7c1d2e3f4a5968778695a4b3c2d1e0f9a8b7c6d5e4f30211203f4e5d6c7b8a9"
          effectiveDate: "2025-12-05"
          declaredVersion: "1.40"
  - children:
      species:
        id: "http://purl.obolibrary.org/obo/NCBITaxon_63221"
        label: "Homo sapiens neanderthalensis"
        notation: "NEAN"
```

## Multiple Values

A field that accepts more than one value holds a list under its key. Each entry has the same
shape it would have as a single value. For a plain literal field, each entry carries a
`value`.

```yaml
  keywords:
  - value: "genomics"
  - value: "oncology"
```

A controlled-term field behaves the same way. Each entry is a full controlled term, carrying
its `id` and `label`.

```yaml
  conditions:
  - id: "http://purl.obolibrary.org/obo/DOID_2841"
    label: "asthma"
  - id: "http://purl.obolibrary.org/obo/DOID_10763"
    label: "hypertension"
```

## Nested Elements

An element does not hold a value of its own. Its entry under `children` holds its own
`children`, one for each field or element it contains, nested the same way as at the top
level. A repeating element holds a list of such entries.

```yaml
  address:
    children:
      street:
        value: "450 Serra Mall"
      city:
        value: "Stanford"
  contributors:
  - children:
      full-name:
        value: "Ada Lovelace"
  - children:
      full-name:
        value: "Alan Turing"
```

An occurrence can carry [annotations](annotations.md#element-occurrences) in
`_annotations` beside its `children`. Each occurrence in a list can record different facts.

An element can already have an identifier before anyone fills in its fields. Full YAML
keeps that identifier. When there are no children to write, `type: element-instance`
distinguishes the element from a link field.

```yaml
children:
  address:
    type: element-instance
    id: "urn:uuid:2ebfdfef-b3ca-40a5-bc36-fe87b73c0727"
```

Compact YAML omits nested identifiers, so it leaves out this otherwise empty single
element. Both forms keep empty entries in a repeating element to preserve the number
and order of occurrences.

## Instance Types

An instance can state the classes it is an instance of, its RDF types. They sit under
`instanceType`, the key a template uses for its permitted classes. One class is
written as a string and several as a list, and each is an absolute IRI. In the JSON-LD form they
are the instance's `@type`.

```yaml
type: instance
name: "SDY232"
id: "https://repo.metadatacenter.org/template-instances/1f9a2b3"
instanceType:
- "https://schema.org/Dataset"
- "https://schema.org/CreativeWork"
isBasedOn: "https://repo.metadatacenter.org/templates/ec3f500"
children:
  study-name:
    value: "Cardiology cohort"
```

A nested element states its own classes the same way, after its `id` and before its
`children`. A compact document keeps them, since they are the instance's data rather than the
repository's. An element that states classes and holds no value is still written, with
`type: element-instance` to mark it as an element.

```yaml
  address:
    instanceType: "https://schema.org/PostalAddress"
    children:
      street:
        value: "450 Serra Mall"
  contact:
    type: element-instance
    instanceType: "https://schema.org/ContactPoint"
```

## Standalone Element Instances

An element instance can also stand on its own, outside any template instance, using
`type: element-instance`. It may carry `id`, `instanceType`, and `children`,
plus an optional `name`, `description`, and, in full YAML, provenance.
Only template instances use `isBasedOn`. See the [JSON representation](../json-schema-spec/structure.md#standalone-element-instances).

```yaml
type: element-instance
name: "Address"
children:
  street:
    value: "450 Serra Mall"
  city:
    value: "Stanford"
```
