# Phone Number Field

A `phone-number-field` collects a telephone number as text. A default supplies an
initial answer. Optional length limits follow the [text field](text-field.md)
rules and count Unicode code points. Only a single-line text field takes `regex`.

| Key | Value | Meaning |
| --- | --- | --- |
| `minLength` | Nonnegative integer | Shortest permitted answer. |
| `maxLength` | Nonnegative integer | Longest permitted answer. |
| `default` | String | An initial answer that satisfies the field's limits. |

```yaml
- key: "contact-phone"
  type: phone-number-field
  name: "Contact Phone"
  default: "+1 650 555 0101"
  minLength: 3
  maxLength: 30
```
