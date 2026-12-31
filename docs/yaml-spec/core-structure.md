# Core Artifact Structure

An artifact opens with keys that describe what it is and give its name and identity.
The examples below show the start of a document. The first three use
[compact YAML](minimal-and-full.md), which retains the root `id` and omits
`modelVersion`. Select [compact mode](#model-version) to read these schemas.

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
introduce a cycle. Readers limit nesting and alias expansion. Custom tags and
merge semantics are outside the CEDAR format.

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
supplied, must already be absolute.

Full YAML preserves assigned identifiers at every depth. Compact YAML keeps the
document root's identity and omits nested schema and element occurrence identifiers.
It keeps IRIs that are answers, such as a selected term's `id`. See
[Minimal, Compact, and Full Serializations](minimal-and-full.md).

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
must match that child's own structure. Compact schemas and instances omit it.
Select compact mode to read a [minimal or compact schema](minimal-and-full.md).
Use full YAML for updates.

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

An instance uses the template's child keys under `children` and the author's attribute names
inside an attribute-value field. Under [`annotations`](annotations.md), each key must be a
standalone absolute IRI accepted by CEDAR. It names the property whose value is text or a link.

Beside an instance's `children`, any non-reserved key whose value is a mapping is read as an
attribute-value field, since only the template can say whether the instance holds one by that name.
A key there whose value is not a mapping is refused. So is a group with the same name as one of the
`children` beside it, because a name identifies one member of the instance. Validate the instance
against its template to check that each group exists and owns its answers. Reserved envelope keys
such as [`annotations`](annotations.md) keep their own meaning in that position.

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
