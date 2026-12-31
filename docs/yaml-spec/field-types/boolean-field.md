# Boolean Field

Use `boolean-field` for a true/false choice.

```yaml
type: boolean-field
name: "Consent recorded"
description: "Was informed consent recorded for this specimen?"
modelVersion: 1.6.0
datatype: xsd:boolean
default: true
```

An inline field specifies `datatype: xsd:boolean`. A [bound field](../value-constraints.md#binding-a-field)
gets its datatype from the definition it references and omits `datatype` in YAML.

| Key | Value | Meaning |
| --- | --- | --- |
| `datatype` | `xsd:boolean` | The field's XSD datatype (omitted on a bound field). |
| `default` | boolean | Optional initial choice (`true` or `false`). |

A Boolean answer has exactly two keys, `value` and `datatype`. Use the
native Boolean `true` or `false`. Quoting either would make it a string.

```yaml
  consent-recorded:
    value: true
    datatype: xsd:boolean
```

A field without an answer can be absent from `children`. When the instance explicitly
records a cleared Boolean, both full and compact YAML preserve `value: null` with
`datatype: xsd:boolean`. This also preserves the position of a cleared entry in a
repeating field. In the following example the first answer is unset and the second
answer is false.

```yaml
  consent-recorded:
    - datatype: xsd:boolean
      value: null
    - datatype: xsd:boolean
      value: false
```
