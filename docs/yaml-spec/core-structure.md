# Core Artifact Structure

An artifact opens with keys that describe what it is and give its name and identity.
The examples below show the start of a document. The first three use
[compact YAML](minimal-and-full.md), which retains the root `id` and omits
`modelVersion`. Read them in [compact mode](minimal-and-full.md#compact-mode).

```yaml
type: text-field
name: "Study Name"
description: "The name of the study"
id: "https://repo.metadatacenter.org/template-fields/5c2d54c"
```

Every artifact begins this way, differing only in its `type` and in the content it carries.
A template:

```yaml
type: template
name: "Study"
description: "A clinical study"
id: "https://repo.metadatacenter.org/templates/7b8977e"
```

Or an element:

```yaml
type: element
name: "Address"
description: "A postal address"
id: "https://repo.metadatacenter.org/template-elements/be89d73"
```

An instance opens the same way, and additionally identifies the template it conforms to:

```yaml
type: instance
name: "SDY232"
id: "https://repo.metadatacenter.org/template-instances/1f9a2b3"
isBasedOn: "https://repo.metadatacenter.org/templates/7b8977e"
```

## Document Syntax

A CEDAR document contains one YAML mapping. Keys are case-sensitive and must be
unique within their mapping. Write each key as a scalar name. Mapping order
has no effect on the meaning of the keys. The order of a sequence can matter,
as it does for the fields on a form or the occurrences of an element.

CEDAR reads YAML 1.2 core scalars. A quoted `"true"` is text, whereas `true` is
a Boolean. Quote strings that look like numbers, Booleans or nulls, including
identifiers with leading zeros. Write counts as integers, so `minItems: 3`
uses the right type. An alias must refer to an earlier anchor and cannot
introduce a cycle. Custom tags and merge semantics are outside the CEDAR format.

A reader refuses a document that nests mappings and sequences more than 50 levels deep. Every
mapping and every sequence counts as one level. In a template, each element inside another uses two:
one for the `children` sequence and one for the element itself. A template can therefore nest elements
about 20 deep. Readers also limit how far aliases can expand a document.

Leave out an optional key when it has no value. An empty mapping (`{}`), an
empty sequence (`[]`) or a key followed by a blank value is not a placeholder.
For example, a template with no children omits `children`. The
[instance rules](instances-core.md#unanswered-fields) describe the limited
cases where `value: null` carries information.

## Scalar Style

The examples use plain strings for structural values whose vocabulary CEDAR controls,
including `type`, `modelVersion`, `status`, `version`, `datatype`, `action`, `granularity`, `coarsestGranularity`,
`finestGranularity`, `operator` and `inputTimeFormat`. A structural value must
belong to the [vocabulary for its key](appendices/controlled-vocabularies.md).
Both `version` and `modelVersion` have the three-part form `N.N.N`.

The canonical style double-quotes other string values, including names,
descriptions, identifiers, IRIs, timestamps and vocabulary labels. A writer
can also minimize quoting where the scalar remains a string. Both styles
represent the same artifact.

## The `type` Discriminator

The `type` key identifies the artifact and determines which other keys apply.
Templates, elements and fields describe the structure of metadata. A standalone
[value constraint](value-constraints.md) defines rules that fields can share.
An instance holds the metadata itself.

| Value | Artifact |
|-------|----------|
| `template` | A template. |
| `element` | An element. |
| a field-type token | A field, of one of the field types below. |
| `value-constraint` | A reusable rule definition. |
| `instance` | A template instance. |
| `element-instance` | A standalone element instance. |

## Descriptive Keys

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `name` | string | conditional | Required for schema artifacts and template instances. Optional on a standalone element instance. |
| `description` | string | optional | A description of the artifact. Omitted when empty. |
| `identifier` | string | optional | An application-defined identifier for a schema artifact, distinct from `id`. Not necessarily an IRI. Omitted when empty. |
| `language` | string | optional | The natural language of the schema artifact's content, as an IETF BCP 47 language tag such as `en` or `en-US`. |

Leave out `language` when the language is unknown. A reader refuses an empty tag. Validation
also refuses text that does not have the form of a tag, such as `english language`. It does not
look the tag up, so a well-formed tag that names no language is accepted.

## Identity

A document root's `id` is its own absolute IRI. CEDAR usually assigns one under
its repository, such as `https://repo.metadatacenter.org/templates/7b8977e`.
A [standalone value constraint](value-constraints.md#structure-and-metadata)
has a more specific identifier rule that also applies to references to it.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `id` | IRI | conditional | The artifact's own identifier. Present when the artifact has been assigned one. |

A nested schema can carry a temporary relative `id` during authoring. The
repository replaces it on write. Its `configuration.propertyIri`, when
supplied, must already be a [standalone absolute IRI](#standalone-absolute-iris).

Full YAML preserves assigned identifiers at every depth. Compact YAML keeps the
document root's identity and omits nested schema and element occurrence identifiers.
It keeps IRIs that are answers, such as a selected term's `id`. See
[Minimal, Compact, and Full Serializations](minimal-and-full.md).

## Standalone Absolute IRIs

An artifact identifies each property, class and term that it uses by an IRI. Other systems read
that IRI without the artifact around it, so it has to be complete in itself. A **standalone absolute
IRI** is one that is written in full. `https://schema.org/name` is an example. The short form
`schema:name` is a prefixed name, and it says nothing to a reader who does not know what `schema`
stands for.

CEDAR requires a standalone absolute IRI in each of these positions, in a definition and in an
instance. The [mapping to JSON Schema](../yaml-mapping.md) gives the JSON counterpart of each key,
where the same rule applies.

| Key | What the IRI identifies |
|-----|-------------------------|
| `propertyIri` | The property that a child or a [named attribute](field-types/attribute-value-field.md#in-an-instance) maps to. |
| `instanceType` | A class that a template, an element or a [field](fields-core.md#answer-type) permits, or that an instance, an element or an answer states. |
| `termIri` | A single term. |
| `termBaseIri` | The term at the root of a branch. |
| `id` under `default` | The default term of a controlled-term field. |
| each entry of `exclusions` | A term that an ontology entry leaves out. |
| each key under `annotations` | The property that an [annotation](annotations.md) states. |

The form of the IRI decides whether CEDAR accepts it. An `http` or `https` IRI needs a host name.
With any other scheme, the IRI is accepted when a slash follows the colon, as in
`ftp://example.org/terms/1`. CEDAR also accepts a URN such as `urn:example:review`, and an IRI with the
usual form of the `mailto`, `did`, `doi`, `tag`, `tel` or `data` scheme, such as `doi:10.1000/182`.
Anything else of the form `prefix:name` is refused, both when a document is read and when it is
validated. CEDAR does not expand a prefix that it recognizes, because the artifact does not state
what the prefix means. An editor may still open a document that contains such a name, so that its
author can replace the name with an IRI. The document cannot be saved until that is done.

The `id` of an answer is the value that someone entered or selected, and it can be any absolute
IRI. In a definition, a `datatype` takes one of the [names that CEDAR defines](appendices/controlled-vocabularies.md),
such as `xsd:date`.

## Field Types

A field's `type` selects one of 27 ways to collect a value or display content.

| Field type | Collects |
|-----------|----------|
| `text-field` | Free text. |
| `text-area-field` | Multi-line text. |
| `numeric-field` | A number. |
| `duration-field` | An amount of time. |
| `temporal-field` | A date, time, or datetime. |
| `boolean-field` | A true/false value. |
| `controlled-term-field` | A term from a list or vocabulary. |
| `radio-field` | One option, as radio buttons. |
| `single-select-list-field` | One option, from a dropdown list. |
| `checkbox-field` | Any number of options, as checkboxes. |
| `multi-select-list-field` | Any number of options, from a dropdown list. |
| `link-field` | An IRI. |
| `phone-number-field` | A phone number. |
| `email-field` | An email address. |
| `attribute-value-field` | User-supplied attribute/value pairs. |
| `ext-ror-field` | A ROR identifier. |
| `ext-orcid-field` | An ORCID identifier. |
| `ext-doi-field` | A DOI. |
| `ext-rrid-field` | An RRID. |
| `ext-pfas-field` | A PFAS identifier. |
| `ext-pubmed-field` | A PubMed identifier. |
| `ext-nih-grant-id-field` | An NIH grant identifier. |
| `static-rich-text` | Fixed formatted text (collects no value). |
| `static-image` | A fixed image (collects no value). |
| `static-youtube-video` | An embedded video (collects no value). |
| `static-section-break` | A section divider (collects no value). |
| `static-page-break` | A page divider (collects no value). |

## Model Version

A full schema requires `modelVersion` at the root. Writers also state it on every
nested field and element. A hand-written child can omit it. When present, the version
must match that child's own structure. Instances never have it. Minimal and compact
schemas omit it, and a reader accepts them in [compact mode](minimal-and-full.md#compact-mode).

| Model Version | Applies To |
| --- | --- |
| `1.6.0` | Inline fields including duration, temporal, and Boolean fields, and templates or elements with no bindings. |
| `1.7.0` | Standalone value constraints, bound fields and every enclosing element or template containing a binding. |

An unbound sibling keeps `1.6.0` even inside a `1.7.0` template. The `version` of
an artifact or a pinned reference identifies a revision independently of the model.

## Keys Outside the Form

A reader refuses a key that the form does not have where the key appears, and it reports the key
with its path. A misspelled key such as `descripton:` is therefore refused rather than read as
nothing, which would lose its value without a word. The same holds for a key that the form has only
for another field type. A `unit` belongs to a `numeric-field`, so a `text-field` that states one is
refused.

An instance uses the template's child keys under `children`, and the author's attribute names inside
each attribute-value group. Under [`annotations`](annotations.md), each key must be a
[standalone absolute IRI](#standalone-absolute-iris). It names the property whose value is text or a link.

A reader without the template cannot say whether an instance has a child or a group by a given
name. Validate the instance against its template to check that each group exists and owns its
answers. A misspelled key in an answer that has no other key reads as the name of an attribute. The
reader refuses that as well, because an attribute's value is a mapping.

Misplaced or unsupported settings are refused in the same way. A nested field must place its
presentation and requirement settings inside `configuration`, and an element rejects settings that
only a field has. The type of a field rules out some settings as well:

- A static field collects no answer, so it rejects `propertyIri`, `required` and `recommended`. It
  also rejects `continuePreviousLine`.
- An attribute-value field rejects `required` and `recommended`.
- Checkbox fields, multi-select list fields and attribute-value fields always hold a list, so they
  reject `multiple`, whether it is `true` or `false`.
- A temporal field with a `granularity` of `year`, `month` or `day` records no time of day, so it
  rejects `inputTimeFormat`.
