# Numeric Field

A numeric field collects a number. Its required `datatype` fixes the kind of number, from an
integer of a given width to a decimal or floating-point value. `minValue` and `maxValue`
bound the range, `decimalPlaces` sets how many digits follow the decimal point, and `unit`
records a unit of measure shown alongside the value, written as a free-text label such as
`mg` or `degree Celsius`. In YAML its `type` is `numeric-field`. The table describes an inline
field; a [bound field](../value-constraints.md#binding-a-field) binds via `constraint` and
omits `datatype`, bounds, precision, and `unit`.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `datatype` | numeric datatype token | required | The value's type: `xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, or `xsd:double`. |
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

The bounds are inclusive, must fit the datatype and precision, and must be in
ascending order or equal. `decimalPlaces` is a nonnegative maximum. For integer
types omit it or use zero. Specify the datatype explicitly. The Java reader
uses `xsd:decimal` if it is absent.

A numeric default can be a number or a quoted numeric string. The
[JSON Schema default](../../json-schema-spec/value-constraints.md#numeric-values)
is a string. The instance also uses a string, for example `value: "42"` with
`datatype: xsd:int`. Keep the unit separate.
