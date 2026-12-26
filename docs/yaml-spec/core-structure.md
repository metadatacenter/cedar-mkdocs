# Core Artifact Structure

In the YAML serialization, an artifact is written as a set of keys and values. Its opening
keys give the artifact's type, name, description, and identity:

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

## Scalar Style

Quoted and plain strings carry the same model value, and readers accept both. The canonical CEDAR
writers use plain scalars only for structural values whose complete vocabulary CEDAR controls:
`type`, `modelVersion`, `status`, `version`, `datatype`, `action`, `granularity`, `coarsestGranularity`,
`finestGranularity`, `termType` and
`inputTimeFormat`. A value must also be a recognized member for that key; `version` and
`modelVersion` must have the three-part form `N.N.N`.

All other strings are double-quoted in canonical output, including names, descriptions, identifiers,
IRIs, timestamps, and values supplied by an external vocabulary. The examples throughout this
specification are written in that style, so what they show is what a CEDAR writer emits.

A template, element or field describes the structure of metadata. A standalone
[value constraint](value-constraints.md) defines rules that fields can share.
An instance holds metadata that conforms to a template.

## The `type` Discriminator

Every definition opens with `type`, whose value names the artifact kind and, for fields, the
field type. The reader dispatches on it. The value fixes which further keys are meaningful.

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
| `language` | string | optional | The natural language of the schema artifact's content, as an IETF BCP 47 language tag (for example `en`). Omitted when empty. |

## Identity

An artifact's `id` is its own identifier, an IRI. The model fixes no particular form for it.
Any valid IRI serves. In practice CEDAR mints identifiers under its own repository, so a
CEDAR `id` usually looks like `https://repo.metadatacenter.org/templates/7b8977e`, with a
path segment naming the artifact kind and a trailing identifier. An `id` from another source
is equally valid, as long as it is a well-formed IRI.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `id` | IRI | conditional | The artifact's own identifier. Present when the artifact has been assigned one. |

Full YAML preserves assigned identifiers at every depth. Compact YAML keeps the
document root's identity and omits nested schema and element occurrence identifiers.
It keeps IRIs that are answers, such as a selected term's `id`. See
[Minimal, Compact, and Full Serializations](minimal-and-full.md).

## Field Types

A field's `type` is one of 27 field types, each collecting a particular kind of value.

| Field type | Collects |
|-----------|----------|
| `text-field` | Free text. |
| `text-area-field` | Multi-line text. |
| `numeric-field` | A number. |
| `duration-field` | An amount of time. |
| `temporal-field` | A date, time, or datetime. |
| `boolean-field` | A true/false value. |
| `controlled-term-field` | A term from a controlled vocabulary. |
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

Full YAML records `modelVersion` at the root of each schema document and on each nested schema,
whereas compact YAML and instances omit it.

| Model Version | Applies To |
| --- | --- |
| `1.6.0` | Inline fields including duration, temporal, and Boolean fields, and templates or elements with no bindings. |
| `1.7.0` | Standalone value constraints, bound fields and every enclosing element or template containing a binding. |

An unbound sibling keeps `1.6.0` even inside a `1.7.0` template. The `version` of
an artifact or a pinned reference identifies a revision independently of the model.

## Schema Extensions

A template, element, or field can carry application-specific metadata under `extensions` using two
mappings: `prefixes` binds each custom prefix to an absolute namespace IRI, and `properties` holds
keys qualified by those prefixes (whose values may be scalars, objects, or arrays).

```yaml
extensions:
  prefixes:
    catalog: "https://example.org/catalog/"
  properties:
    catalog:protocolIds: ["0904", "0912"]
```

Custom prefixes must match `[A-Za-z_][A-Za-z0-9_-]*` and cannot reuse CEDAR's standard prefixes or
`_annotations`. Extension properties annotate the schema artifact itself rather than adding fields
to the form. Standalone [value constraints](value-constraints.md) may declare custom namespace
prefixes in `extensions.prefixes` (with `properties: {}`), but cannot carry top-level extension
properties. In [JSON Schema](../json-schema-spec/semantics.md#schema-extensions), custom prefixes
sit in `@context` and extension properties appear beside `schema:name`. For a simple named literal
or IRI attachment, see [Annotations](annotations.md).

## Keys Outside the Form

A reader refuses a key that the form does not have where the key appears, and it reports the key
with its path. A misspelled key such as `descripton:` is therefore refused rather than read as
nothing, which would lose its value without a word. The same holds for a key that the form has only
for another field type. A `unit` belongs to a `numeric-field`, so a `text-field` that states one is
refused.

Some keys are names that a document chooses itself, and a reader accepts any name there. They are
the keys of an instance's `children`, the names under `annotations`, and the attribute names of an
attribute-value field. Beside an instance's `children`, a key whose value is a mapping is read as an
attribute-value field, since only the template can say whether the instance holds one by that name.
A key there whose value is not a mapping is refused.

A reader also accepts a few keys that earlier writers emitted and that the model has no place for,
and it discards them. They include a field's settings (`continuePreviousLine`, `hidden`, `required`
and `recommended`) stated in an element's `configuration`, and `required` or `recommended` stated
for a static field or an attribute-value field.
