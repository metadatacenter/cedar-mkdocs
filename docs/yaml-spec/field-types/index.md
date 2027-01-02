# Field Types

CEDAR has five main kinds of field: core fields, controlled term fields, external authority
fields, attribute-value fields, and static fields.

The field type determines which rules and defaults the field can carry.
[Configuration](../fields-core.md#field-configuration) describes its use in
a particular form. Six field types can share rules through a
[constraint binding](../value-constraints.md#binding-a-field).

## Core Fields

Core fields collect a value directly from the author: text, a number, a date, a choice from
a fixed list, a link, or contact details. Each holds whatever the author types or picks,
constrained only by its own type. The value is not drawn from an external vocabulary or
authority.

| Field type | Collects |
|-----------|----------|
| [`text-field`](text-field.md) | Free text. |
| [`text-area-field`](text-area-field.md) | Multi-line text. |
| [`numeric-field`](numeric-field.md) | A number. |
| [`duration-field`](duration-field.md) | An amount of time. |
| [`temporal-field`](temporal-field.md) | A date, time, or datetime. |
| [`boolean-field`](boolean-field.md) | A true/false value. |
| [`radio-field`](radio-field.md) | One option, as radio buttons. |
| [`single-select-list-field`](single-select-list-field.md) | One option, from a dropdown list. |
| [`checkbox-field`](checkbox-field.md) | Any number of options, as checkboxes. |
| [`multi-select-list-field`](multi-select-list-field.md) | Any number of options, from a dropdown list. |
| [`link-field`](link-field.md) | An IRI. |
| [`phone-number-field`](phone-number-field.md) | A phone number. |
| [`email-field`](email-field.md) | An email address. |

### Literal Choices and Defaults

Radio buttons, checkboxes and the two list fields offer an ordered sequence
of options under `values`. Each option is a mapping with a string `label`
and an optional Boolean `selected`. Each label must be unique within the field
because the label itself becomes the instance's `value`. Two entries with the
same label are invalid even when their `selected` flags differ. Omitting
`selected` has the same effect as `selected: false`. Writers retain an explicit
`false`.

Radio fields and single-select lists allow at most one option with
`selected: true`. Repeating a single-select list allows one answer per
occurrence, so the same limit applies. Radio fields cannot repeat.
Checkboxes and multi-select lists can start with several selected options.

CEDAR does not store a field that repeats a label or selects more options than its type allows.
The [JSON Schema form](../../json-schema-spec/value-constraints.md#literal-choices) follows the
same rules.

A field can also state its initial answer with a string `default`, which must match an offered label.
Prefer one mechanism when authoring a new field. A radio field or a single-select list that uses both
must name the same option twice. CEDAR refuses one whose `default` is `Phase I` while `Phase II` has
`selected: true`, because the field would then have two initial answers. Checkboxes and multi-select
lists can state a `default` beside other selected options. The editor starts with the selected options
and uses the `default` when none is selected.

A choice field can omit `values` while its options are undecided. The field can be read and stored,
although it offers nothing to choose. An empty sequence is refused, as every
[empty placeholder](../core-structure.md#document-syntax) is.

```yaml
- key: "phase"
  type: single-select-list-field
  name: "Study phase"
  default: "Phase I"
  values:
    - label: "Phase I"
    - label: "Phase II"
```

The corresponding instance entry under `children` is a literal. A checkbox
or multi-select answer uses a [sequence of these entries](../instances-core.md#multiple-values).

```yaml
phase:
  value: "Phase I"
```

## Controlled Term Field

A [controlled term field](controlled-term-field.md) stores the IRI of the selected
answer. The field can list answers directly, require a vocabulary lookup, or
combine both. A listed answer can record its provider in `source`. Use
`vocabulary` to tell CEDAR where to verify a term.

| Field type | Collects |
|-----------|----------|
| [`controlled-term-field`](controlled-term-field.md) | A term from a list or vocabulary. |

## External Authority Fields

[External authority fields](external-authority-fields.md) collect an identifier issued and
maintained by an outside registry, such as an organization from ROR, a person from ORCID, or
a publication from DOI. The stored value is a resolvable identifier from that authority, not
a typed-in name. CEDAR can extend this set with further authorities.

| Field type | Authority |
|-----------|-----------|
| `ext-ror-field` | ROR — Research Organization Registry. |
| `ext-orcid-field` | ORCID — researcher identifiers. |
| `ext-doi-field` | DOI — digital object identifiers. |
| `ext-rrid-field` | RRID — research resource identifiers. |
| `ext-pfas-field` | PFAS identifiers. |
| `ext-pubmed-field` | PubMed identifiers. |
| `ext-nih-grant-id-field` | NIH grant identifiers. |

## Attribute-Value Field

An [attribute-value field](attribute-value-field.md) lets the person filling out the
template supply their own attribute-value pairs, naming each attribute and giving its value.
Every other field has a name fixed by the template; an attribute-value field is open-ended,
so the author adds as many pairs as they need. It suits metadata whose shape is not known in
advance, capturing properties that vary from one instance to the next.

| Field type | Collects |
|-----------|----------|
| [`attribute-value-field`](attribute-value-field.md) | User-supplied attribute/value pairs. |

## Static Fields

[Static fields](static-fields.md) do not collect values. They control a template's presentation
and display, governing its layout and the supporting content shown alongside the fields. A
static field might present a heading, an image, or an explanatory note, or break the form
into sections and pages.

| Field type | Purpose |
|-----------|---------|
| `static-rich-text` | Formatted text. |
| `static-image` | An image. |
| `static-youtube-video` | An embedded video. |
| `static-section-break` | A labeled section divider. |
| `static-page-break` | A page divider. |
