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
and fill-time vocabulary provenance (`sourceSystem`, `sourceIri`, and `sourceVersion`).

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

Write text, numeric, temporal and duration answers as strings. A [Boolean answer](field-types/boolean-field.md)
uses `datatype: xsd:boolean` with `true`, `false` or an explicit `null` for a cleared value.
Language-tagged strings add `language` alongside `value` (for example
`value: "Étude"` with `language: "fr"`). Omit `language` when unknown. A populated
literal may have a language tag or a datatype, never both. Keep `label` for answers
that identify a resource. Links and external-authority answers use `id`. A single
field value cannot carry both `id` and `value`. For a literal answer, `datatype` identifies its
XSD datatype; for a resource answer, `id` identifies the resource and `instanceType`, if present,
identifies its RDF class (literal values cannot carry `instanceType`, and resource values cannot
carry `datatype`). Both `id` and `instanceType` must be absolute IRIs; keywords such as `@id` are
not valid class names.

Both full and compact YAML omit empty template fields that have no value, identifier,
label or notation. A datatype alone does not preserve an empty field. Two cases carry
extra information. A cleared Boolean keeps its explicit `null`, and a
[named attribute](field-types/attribute-value-field.md#in-an-instance) keeps its
`propertyIri` because the template cannot restore that mapping.

When validating an instance or exporting it to RDF, supply the template to restore child
property mappings and the declared field structure. Although YAML readers accept a nonempty
list of types on a single answer, CEDAR field definitions permit only one datatype per
literal value.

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

Controlled-term answers allow `label`, `notation`, and vocabulary provenance. Only include
`prefLabel` on an answer when the template explicitly permits it on that field. A term's
preferred label in a vocabulary constraint belongs on the field definition.

### Vocabulary Provenance

A term or identifier value drawn from a controlled vocabulary or external authority can record
where the value came from and which vocabulary release supplied it directly on the answer using
`sourceSystem`, `sourceIri`, and `sourceVersion`, placed after `language` in both full and compact
YAML.

| Key | Value | Presence | Meaning |
| --- | --- | --- | --- |
| `sourceSystem` | string | optional | The service or registry that supplied the term (for example `"bioportal"`, `"orcid"`, `"ror"`). |
| `sourceIri` | IRI | optional | The canonical IRI of the source vocabulary or authority. |
| `sourceVersion` | mapping | optional | The resolved vocabulary release that answered at fill time. |
| `sourceVersion.id` | string | required in `sourceVersion` | Content hash identifying the exact snapshot within `sourceIri`. |
| `sourceVersion.effectiveDate` | string | optional | Release or ingest calendar date of the snapshot (quote date-like values in YAML). |
| `sourceVersion.declaredVersion` | string | optional | Version label declared by the upstream vocabulary, when present. |

All provenance keys are optional and require an `id` on the field value; a value without `id`
cannot carry provenance. Unversioned external authorities such as ORCID, ROR, and RRID record
`sourceSystem` and `sourceIri` without `sourceVersion`. Provenance keys remain in the instance
document and are omitted when exporting an instance to RDF.

The following instance records vocabulary provenance on a top-level answer and inside a
repeated element. It also includes an unversioned external authority and a term without
provenance.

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
    sourceVersion:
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
        sourceVersion:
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

Both full and compact YAML omit empty literal and IRI entries in a repeating field.
For example,
the JSON array `[{"@value": null}, {"@value": "genomics"}]` produces this one-entry list
under `children`.

```yaml
  keywords:
  - value: "genomics"
```

An empty object (`{}`) in a list of controlled terms is also omitted. The remaining
answers keep their relative order. Converting the YAML back to JSON places
`"genomics"` at index 0 because the YAML records no position for the empty entry.
If no entries remain, the field is omitted. A [cleared Boolean](field-types/boolean-field.md)
keeps its position, and a [repeating element](#nested-elements) preserves each occurrence,
including empty ones.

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
`annotations` beside its `children`. Each occurrence in a list can record different facts.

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
`instanceType`, the same key a template uses for its permitted classes. One class is
written as a string and several as a list, and each must be an absolute IRI.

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
`type: element-instance`. It may carry `id`, `instanceType`, `children`, and `annotations`,
plus an optional `name`, `description`, and, in full YAML, provenance.
Only template instances use `isBasedOn`.

```yaml
type: element-instance
name: "Address"
children:
  street:
    value: "450 Serra Mall"
  city:
    value: "Stanford"
```
