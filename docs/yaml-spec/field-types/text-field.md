# Text Field

A text field collects a single line of free text, the usual choice for a short,
unconstrained value such as a name or an identifier. Optional keys bound and validate what
the author enters. `minLength` and `maxLength` limit its length, and `regex` requires it to
match a [regular expression](../value-constraints.md#regular-expressions). In YAML its `type` is
`text-field`.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `datatype` | `xsd:string` | optional | The field's XSD datatype. Writers leave it out. |
| `minLength` | integer | optional | Minimum length. |
| `maxLength` | integer | optional | Maximum length. |
| `regex` | string | optional | A [regular expression](../value-constraints.md#regular-expressions) that the whole value must match. |
| `default` | string | optional | Default value. |

These keys are specific to a text field. Inside a template or element, the field also carries
a `configuration` block for its parent-relative settings, such as `required` and
`propertyIri`; see [Fields: Core Structure](../fields-core.md).

```yaml
- key: "study-id"
  type: text-field
  name: "Study ID"
  minLength: 2
  maxLength: 10
  configuration:
    required: true
    propertyIri: "https://schema.org/identifier"
```

Lengths count Unicode code points. Both bounds are nonnegative and the minimum
cannot exceed the maximum. The same length rules apply to a [text area](text-area-field.md).
Leave `regex` out when there is no pattern and leave `default` out when there is none; readers
and validation refuse a blank `regex` or an empty string `default`.
To share text length and pattern rules across templates, a `text-field` can bind to a published
`xsd:string` [value constraint](../value-constraints.md#binding-a-field) using `constraint`,
omitting `datatype`, `minLength`, `maxLength`, and `regex` on the field.

For a fixed set of literals, use a [single-select list](single-select-list-field.md)
or [radio buttons](radio-field.md). A free-text field cannot carry `values`.

```yaml
- key: "phase"
  type: single-select-list-field
  name: "Phase"
  values:
    - label: "Phase I"
      selected: true
    - label: "Phase II"
```
