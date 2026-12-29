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

An instance stores a typed native boolean literal rather than a string:

```yaml
  consent-recorded:
    value: true
    datatype: xsd:boolean
```

An unanswered single Boolean field is omitted in YAML. Inside a repeating list, a cleared
entry is written as `value: null` alongside `datatype: xsd:boolean` so that the entry's
position is preserved.
