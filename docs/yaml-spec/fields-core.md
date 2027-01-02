# Fields: Core Structure

A field's `type` determines what it collects or displays. The definition
carries the [core keys](core-structure.md) and any [type-specific settings](field-types/index.md).
Its placement in a template or element adds a `key` and, where needed,
a `configuration` mapping.

## Field Configuration

The same field can be mandatory on one form and optional on another.
In this minimal template fragment, the parent requires a study name.

```yaml
- key: "study-name"
  type: text-field
  name: "Study Name"
  configuration:
    required: true
```

The child kind determines which settings apply. A field's own constraints,
such as a text length limit, stay alongside its `name`.

| Placement | Requirement | Repetition | Presentation |
| --- | --- | --- | --- |
| Ordinary input field | `required` and `recommended` | Optional | Label overrides, `hidden` and `continuePreviousLine` |
| Radio buttons | Same as other input fields | Single answer | Same as other input fields |
| Checkbox or multi-select list | Same as other input fields | Always a list | Same as other input fields |
| Attribute-value group | Neither | Always a list of attributes in the model | Same as other input fields |
| Static field | Neither | None | Label overrides and `hidden`, plus dimensions for images and videos |
| [Element](elements-core.md#element-configuration) | Neither | Optional | Label overrides |

Full YAML requires a [property binding](#property-binding) for each child
element and input field except attribute-value groups. A static field cannot take one.

### Requirement

`required` and `recommended` say how strongly a value is expected.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `required` | boolean | optional | A value must be supplied. Default false. |
| `recommended` | boolean | optional | A value is encouraged but not enforced. Default false. |

When a required field has no value, validation reports the instance as incomplete. The
instance can still be saved, so an author can return to it. The
[instance rules](instances-core.md#unanswered-fields) describe how YAML represents
unanswered fields.

`recommended` has no effect on validation. A form can mark the field so that its author
knows an answer is wanted. A field can have both settings, and the stronger one then
decides: validation reports a missing value, and CEDAR's editor marks the field as
required.

Static and attribute-value fields carry neither setting, and any default value must satisfy
the field's constraints.

### Repetition

Use `multiple: true` to collect repeated answers from a field that normally
takes one. Radio buttons always collect one choice and static fields collect
none. A checkbox field, multi-select list or attribute-value group already
allows several entries, so its `configuration` cannot take `multiple`. An
attribute-value group has a minimum of zero.

Only a repeating or inherently multi-valued field takes bounds. Both bounds
are nonnegative integers and a positive maximum must be at least the minimum.
Readers treat `maxItems: 0` as unbounded. Writers omit an unbounded maximum
and always state the minimum, including zero.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `multiple` | boolean | optional | The field accepts a list of values. |
| `minItems` | integer | optional | Minimum number of values, when the field collects a list. Absent means 0. |
| `maxItems` | integer | optional | Maximum number of values. Omit for no upper bound. |

Repetition bounds count occurrences: a repeating `single-select-list-field` collects one option per
occurrence, whereas a `multi-select-list-field` allows several options within a single control.

On a field that collects a list, `required` and `minItems` check different things. `required` applies
to each occurrence and reports one that has no value. `minItems` applies to the list and reports one
that is too short. A list with no occurrences has nothing for `required` to check, so a field with
`required: true` and a minimum of zero accepts an empty list. State both settings to ask for at least
one answer, as this field does.

```yaml
- key: "keyword"
  type: text-field
  name: "Keyword"
  configuration:
    required: true
    multiple: true
    minItems: 1
```

Validation reports too few occurrences in the same way as a missing value, and the instance can still
be saved. An instance in YAML [leaves out an empty occurrence](instances-core.md#multiple-values)
unless it is a cleared Boolean, so there a missing answer usually shows as a list that is too short.

### Property Binding

`propertyIri` sets the property the field maps to when its value appears in an instance,
giving the field a semantic identity beyond its name. It is the predicate the field's value
takes in the RDF reading of an instance; see [Mapping to RDF](rdf-mapping.md).

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `propertyIri` | [standalone absolute IRI](core-structure.md#standalone-absolute-iris) | conditional | Required in [full YAML](templates-core.md#child-property-bindings) for each input field except an attribute-value group. Refused on a static field. |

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

Both flags default to `false`. Hiding a field leaves its answer in the instance.
Static fields omit `continuePreviousLine`. Images and videos can also set
`width` and `height` inside `configuration`. See [Static Fields](field-types/static-fields.md).

## Nested and Standalone Fields

A field written as a child of a template or element carries its parent-relative settings exclusively
inside `configuration`, which says how the parent places the field: whether it is required or
recommended, whether and how often it repeats, the property it binds to, and how it is labelled
and laid out there. Placing presentation or requirement settings at the top level of a nested
field is refused. A field written as a top-level definition has no parent, so it has no
`configuration`, and a reader refuses one. Its own presentation settings (`hidden`,
`continuePreviousLine`, and the static-field `width` and `height`) appear directly among the
field's keys instead. A standalone definition carries no parent-imposed
repetition bounds or requirements. The field type still determines whether
it accepts several answers.

For example, a standalone definition can hide a field and give it an
initial value. When the field becomes a child, `hidden` moves into
`configuration` and `default` stays on the field.

```yaml
type: text-field
name: "Record source"
modelVersion: 1.6.0
default: "Study register"
hidden: true
```

## Semantic Labels

Any field may carry semantic labels, independent of its type:

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `prefLabel` | string | optional | A preferred label for the field's meaning. |
| `altLabels` | sequence of strings | optional | Alternate labels. |
