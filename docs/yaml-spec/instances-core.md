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
just `value`. A typed literal adds `datatype`. A controlled term carries `id` with a
`label`.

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
  disease:
    id: "http://purl.obolibrary.org/obo/DOID_530"
    label: "eyelid disease"
```

Write literal answers as strings, including numbers. For a language-tagged string use
`value: "Étude"` and `language: "fr"`. A link or external identifier uses `id`.
A field value cannot supply both `id` and `value`.

In both full and compact YAML the writer omits an unanswered field with no label or
notation, even if it has a datatype. When producing JSON, supply the template to
restore property mappings and empty answers. An empty literal has `"@value": null`
and keeps its datatype for numeric and temporal fields. An empty IRI answer is `{}`.
See [Representing Template Fields](../json-schema-spec/structure.md#representing-template-fields).

The reader also accepts a nonempty list of datatypes on an answer. Check the field's
schema before using that form. The generated JSON field schemas allow only one
datatype per answer.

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

A term value drawn from a vocabulary or external authority can record where the term came from
directly on the value using `sourceSystem`, `sourceIri`, and `version` (`id`, `effectiveDate`,
`declaredVersion`), placed after `language` in both full and compact YAML:

```yaml
  disease:
    id: "http://purl.obolibrary.org/obo/DOID_9351"
    label: "diabetes mellitus"
    notation: "DOID:9351"
    sourceSystem: "bioportal"
    sourceIri: "http://purl.obolibrary.org/obo/doid"
    version:
      id: "63ef56df..."
      effectiveDate: "2026-07-01"
      declaredVersion: "2026-06-30"
```

All provenance keys are optional and require an `id` on the value. Inside `version`, `id` is
required; `effectiveDate` and `declaredVersion` are optional quoted strings (keep date-like
values quoted in YAML so they stay strings). Unversioned authorities such as ORCID, ROR, and
RRID record `sourceSystem` and `sourceIri` without `version`. Provenance keys carry no
`@context` mapping and are omitted when converting an instance to RDF.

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
