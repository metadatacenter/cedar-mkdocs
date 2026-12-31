# Numeric Field

A numeric field collects a number. Its `datatype` fixes the kind of number, from an
integer of a given width to a decimal or floating-point value. `minValue` and `maxValue`
bound the range, `decimalPlaces` sets how many digits follow the decimal point, and `unit`
records a unit of measure shown alongside the value, written as a free-text label such as
`mg` or `degree Celsius`. In YAML its `type` is `numeric-field`. The table describes an inline
field; a [bound field](../value-constraints.md#binding-a-field) binds via `constraint` and
omits `datatype`, bounds, precision, and `unit`.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `datatype` | numeric datatype token | defaults to `xsd:decimal` | The value's type: `xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, or `xsd:double`. |
| `minValue` | number | optional | Minimum value. |
| `maxValue` | number | optional | Maximum value. |
| `decimalPlaces` | integer | optional | Number of decimal places. |
| `unit` | string | optional | A unit of measure, as a free-text label (for example `mg`). |
| `default` | number | optional | Default value. |

```yaml
- key: "completed"
  type: numeric-field
  name: "Treatment Completed %"
  datatype: xsd:int
  minValue: 0
  maxValue: 100
  default: 0
```

Both `minValue` and `maxValue` are inclusive, must fit the chosen datatype and precision, and must
satisfy `minValue` ≤ `maxValue`. `decimalPlaces` is a nonnegative integer limit. For integer
datatypes it must be zero or absent. Writers state the inline `datatype` explicitly, including the
default `xsd:decimal`. Leave `unit` out when the number has none. A stored field can have an empty
one, which CEDAR preserves.

A numeric `default` may be written as a bare number or as a quoted string. In an instance,
the value is stored as a typed string (such as `value: "42"` with `datatype: xsd:int`), kept
separate from `unit`.
