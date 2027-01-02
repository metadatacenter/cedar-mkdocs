# Email Field

An `email-field` collects an email address as text. A default supplies an
initial answer. Optional length limits follow the [text field](text-field.md)
rules and count Unicode code points. Only a single-line text field takes `regex`.

| Key | Value | Meaning |
| --- | --- | --- |
| `minLength` | Nonnegative integer | Shortest permitted answer. |
| `maxLength` | Nonnegative integer | Longest permitted answer. |
| `default` | String | An initial answer that satisfies the field's limits. |

```yaml
- key: "contact-email"
  type: email-field
  name: "Contact Email"
  default: "team@example.org"
  minLength: 3
  maxLength: 80
```
