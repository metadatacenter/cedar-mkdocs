# Fields: Core Structure

A field collects one value, or a list of values. In YAML its `type` names its
[field type](field-types/index.md). The type-specific keys differ, but every field shares the
same frame: the [core keys](core-structure.md) each artifact carries, plus a
`configuration` block when the field sits inside a parent.

## Field Configuration

A field placed inside a template or element carries a `configuration` block. Its settings
depend on where the field sits, not on the field's own type. The most common is `required`.

```yaml
- key: "study-name"
  type: text-field
  name: "Study Name"
  configuration:
    required: true
```

The settings fall into a few groups.

### Requirement

`required` and `recommended` say how strongly a value is expected.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `required` | boolean | optional | A value must be supplied. Default false. |
| `recommended` | boolean | optional | A value is encouraged but not enforced. |

These settings describe a complete answer. A structurally valid instance can still
be incomplete. In the [JSON representation](../json-schema-spec/value-constraints.md#general-value-constraints),
a parent normally requires the child key even when the answer is optional. Static
and attribute-value fields carry neither setting. Defaults must satisfy the field's
constraints.

### Repetition

By default a field collects one value. `multiple` makes it collect a list, and `minItems`
and `maxItems` bound the length. Checkbox, multi-select list, and attribute-value fields are
multi-valued by nature and omit `multiple`. An attribute-value group has a minimum of zero. An absent
`minItems` means zero, as it does in JSON Schema. The CEDAR libraries write it for every field
that collects a list, so only a document written by hand leaves it out.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `multiple` | boolean | optional | The field accepts a list of values. |
| `minItems` | integer | optional | Minimum number of values, when the field collects a list. Absent means 0. |
| `maxItems` | integer | optional | Maximum number of values. Omit for no upper bound. |

The bounds count occurrences. A single-select list can repeat, with one choice
per occurrence. A multi-select list allows several choices in one control. Both
use arrays in JSON, distinguished by [`multipleChoice`](../json-schema-spec/value-constraints.md#literal-choices).

### Property Binding

`propertyIri` sets the property the field maps to when its value appears in an instance,
giving the field a semantic identity beyond its name. It is the predicate the field's value
takes in the RDF reading of an instance; see [Mapping to RDF](rdf-mapping.md).

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `propertyIri` | IRI | optional | The property the field binds to in an instance. |

### Presentation

These affect how the field appears in this parent, not what it means. `overrideLabel` and
`overrideDescription` replace the field's own `name` and description for this placement.
`hidden` keeps the field out of the form, and `continuePreviousLine` sets it beside the
previous field rather than on a new line.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `overrideLabel` | string | optional | A display label for this field in this parent, replacing its `name`. |
| `overrideDescription` | string | optional | A display description for this field in this parent. |
| `hidden` | boolean | optional | The field is hidden in the form. |
| `continuePreviousLine` | boolean | optional | Lay the field out on the same line as the previous one. |
| `valueRecommendation` | boolean | optional | Enable suggestions for text and controlled-term fields. This is independent of `recommended`. |

The three presentation flags default to false. Hiding a field leaves its answer in
the instance. Omit `continuePreviousLine` on static fields. Images and videos
additionally carry `width` and `height` here; see [Static Fields](field-types/static-fields.md).

## Nested and Standalone Fields

A field written as a child of a template or element carries its parent-relative settings in
`configuration`, which says how the parent places the field: whether it is required or
recommended, whether and how often it repeats, the property it binds to, and how it is labelled
and laid out there. A field written as a top-level definition has no parent, so it has no
`configuration`, and a reader refuses one. Its own presentation settings (`hidden`,
`continuePreviousLine`, `valueRecommendation`, and the static-field `width` and `height`) appear
directly among the field's keys instead. It is neither required nor recommended, and it does not
repeat, until a parent says so.

## Semantic Labels

Any field may carry semantic labels, independent of its type:

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `prefLabel` | string | optional | A preferred label for the field's meaning. |
| `altLabels` | sequence of strings | optional | Alternate labels. |
