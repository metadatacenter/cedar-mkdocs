# Instances: Core Structure

A template instance records answers against the template identified by
`isBasedOn`. Its `children` mapping uses each field or element's `key`.
Changing a display label leaves that key unchanged. A template lists its
children in display order, so the instance need only identify them by key.
[Attribute-value groups](field-types/attribute-value-field.md#in-an-instance)
sit under `children` with the other answers.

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

Each answer is a mapping. The field definition determines which shape to
use. Repeating a field puts a sequence of these mappings under one key.

| Answer | How to write it |
| --- | --- |
| Text, email, phone or literal choice | A string `value`. A language-tagged string also carries `language`. |
| Number, time, date or duration | A string `value` and its XSD `datatype`. |
| Boolean | A native `true`, `false` or cleared `null` under `value` with `datatype: xsd:boolean`. |
| Link, external identifier or controlled term | An `id` IRI. The field can also allow a `label`, other term metadata and resource classes under `instanceType`. |
| Element | Its own [nested entries](#nested-elements). |
| Static content | No entry in the instance. |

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

An answer uses either `id` or `value`. For a literal, specify the `datatype` or
supply a `language` tag for text. A literal cannot have both, because a tagged
string already has a datatype of its own. Omit the tag when the language is
unknown. Use one datatype per literal.

An untyped `value` keeps its spelling as text. For example, readers
preserve `007` as `"007"` and treat an untyped `true` as the text `"true"`.
Quote text explicitly. A [Boolean answer](field-types/boolean-field.md)
needs both the native Boolean and `datatype: xsd:boolean`.

Here the title is a French string and the investigator is a resource
with a stated RDF class.

```yaml
title:
  value: "Étude de cohorte"
  language: "fr"
investigator:
  id: "https://example.org/people/1"
  instanceType: "https://schema.org/Person"
  label: "Ada Smith"
```

Write resource identifiers and classes as absolute IRIs. A resource can state
one class or a nonempty sequence of distinct classes. The keys `datatype` and
`instanceType` are specific to literals and resources respectively, and only a
literal can have a `language`. Use `datatype: iri` only in a field or constraint
definition.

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
`sourceSystem`, `sourceIri` and `sourceVersion`. Full and compact YAML
retain these keys. A recorded release is always a mapping. The unpinned
setting `"latest"` belongs only in a definition.

| Key | Value | Presence | Meaning |
| --- | --- | --- | --- |
| `sourceSystem` | nonempty string | optional | The service or registry that supplied the term (for example `"bioportal"`, `"orcid"`, `"ror"`). |
| `sourceIri` | IRI | optional | The canonical IRI of the source vocabulary or authority. |
| `sourceVersion` | mapping | optional | The resolved vocabulary release that answered at fill time. |
| `sourceVersion.id` | string | required in `sourceVersion` | Content hash identifying the exact snapshot within `sourceIri`. |
| `sourceVersion.effectiveDate` | string | optional | Release or ingest calendar date of the snapshot (quote date-like values in YAML). |
| `sourceVersion.declaredVersion` | string | optional | Version label declared by the upstream vocabulary, when present. |

All provenance keys are optional and require an `id` on the field value; a value without `id`
cannot carry provenance. Unversioned external authorities such as ORCID, ROR, and RRID record
`sourceSystem` and `sourceIri` without `sourceVersion`. Provenance keys remain in the instance
document and are omitted when exporting an instance to RDF.

A `sourceIri` should be absolute, since a relative one identifies no vocabulary. CEDAR checks only
that it is a well-formed IRI. It does not check that a `sourceVersion` has a `sourceIri` beside it,
or that the release it names exists.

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

## Unanswered Fields

Both full and compact YAML omit a template-defined field with no value,
identifier, label or notation. A datatype alone cannot keep the entry.
Omit `children` when it has no entries. Readers refuse `{}`, `[]` and
an ordinary `value: null` as placeholders.

Some entries still carry information when the answer is empty.

- A [cleared Boolean](field-types/boolean-field.md) preserves `datatype: xsd:boolean` and `value: null`.
- A [named attribute](field-types/attribute-value-field.md#in-an-instance)
  keeps its `propertyIri` and any applicable datatype. The template cannot
  supply a name or mapping chosen by the instance author.
- When reading an existing record, a label or notation can survive without an
  identifier. An explicit `value: null` alongside that metadata preserves
  the distinction between an unanswered literal and a resource with a label.
  The template still determines which shapes are valid for that field.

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
For example, if the first keyword is unanswered and the second is
`"genomics"`, the resulting sequence has one entry.

```yaml
  keywords:
  - value: "genomics"
```

The remaining answers keep their relative order. YAML records no position
for the missing keyword, so `"genomics"` is now the first answer.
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
distinguishes the element from a link field. An occurrence with `children` needs no such
distinction. It can state the same `type`, and writers leave it out.

```yaml
children:
  address:
    type: element-instance
    id: "urn:uuid:2ebfdfef-b3ca-40a5-bc36-fe87b73c0727"
```

Compact YAML omits nested identifiers, so it leaves out this otherwise empty
single element. Both forms preserve the number and order of occurrences
in a repeating element. In this fragment the first visit has no answers.

```yaml
visits:
- type: element-instance
- children:
    site:
      value: "Stanford"
```

A nested occurrence can carry `type`, `id`, `instanceType`, `annotations` and
`children`. The only `type` it accepts is `element-instance`, which it must state
whenever there is no `children` mapping to distinguish the occurrence. That includes
an occurrence that holds only annotations.

The keys of a mapping under `children` say what it is. A mapping with `children` or
`type` is a nested element, and one with any other key from the tables of field values
is an answer. A mapping with none of these keys is an attribute-value group, whose
keys are the [names of its attributes](field-types/attribute-value-field.md#reserved-attribute-names).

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
Only template instances use `isBasedOn`. A standalone element instance does not record
which element it was written for, so whoever validates it must supply that element.

```yaml
type: element-instance
name: "Address"
children:
  street:
    value: "450 Serra Mall"
  city:
    value: "Stanford"
```

## Validating an Instance

A YAML reader can reconstruct answers without knowing the template. It checks the shape of
the document, and it refuses an answer that contradicts itself, such as one with both `id`
and `value`. To check that the child keys, answer types and repetitions match the form,
supply the template identified by `isBasedOn`. CEDAR uses it to restore omitted answer
slots and the properties of predefined children before validation or
[RDF export](rdf-mapping.md).

Validation then compares each answer with its field. An answer whose shape a reader accepts
can still have the wrong keys for its field or an invalid value, and validation refuses it.

| Answer | Why validation refuses it |
| --- | --- |
| `{value: "42", datatype: xsd:integer}` for a field with `datatype: xsd:int` | The answer must state the field's own datatype. |
| `{value: "42"}` for a numeric field | A number, date, time or duration must state its datatype. |
| `{value: "2020-13-45", datatype: xsd:date}` | The text is not a value of its datatype. |
| `{value: "https://example.org/1"}` for a link field | The field takes an `id`. |
| `{id: "https://example.org/1"}` for a text field | The field takes a `value`. |
| `{id: "people/1"}` | An identifier must be an absolute IRI. |
| `{value: "blue", label: "Blue"}` | A literal has no label. |
| `{label: "eyelid disease"}` for a controlled-term field | A label needs the `id` of its term. |
| `{value: "Titre", language: "in French"}` | The text is not a language tag. |

A text field and a named attribute have no datatype of their own, so validation accepts any
datatype there that is an absolute IRI.

A malformed typed value can prevent a save. An unanswered required field
or a well-formed number outside its declared range produces a warning on
an otherwise structurally valid instance. A template's own default must
satisfy its constraints. See [Validation Architecture](../developer-guide/cedar-artifact-validation-architecture.md).
