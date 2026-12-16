# Duration Field

Use `duration-field` for an amount of time. Use a [temporal field](temporal-field.md)
for a date, clock time or timestamp.

```yaml
type: duration-field
name: "Processing time"
description: "Time spent processing the sample."
modelVersion: 1.6.0
datatype: xsd:duration
minValue: "PT0S"
coarsestGranularity: hour
finestGranularity: minute
```

An inline field specifies `datatype: xsd:duration`. A [bound field](../value-constraints.md#binding-a-field)
gets its datatype and rules from the definition. The field can supply a `default`.

| Key | Meaning |
| --- | --- |
| `minValue`, `maxValue` | Optional inclusive bounds expressed as XSD duration strings. |
| `coarsestGranularity` | Largest unit allowed when expressing the amount. |
| `finestGranularity` | Smallest unit allowed when expressing the amount. |

The units in order are `year`, `month`, `day`, `hour`, `minute`, `second` and
`decimalSecond`. Omit either endpoint to leave that end unrestricted. Set both
to the same unit to allow only that unit. The amount must be expressible exactly
using the permitted units. For example, the field above accepts both `PT90M`
and `PT1H30M`. A calendar month has no fixed length in days.

An instance stores one typed literal, for example
`{"@type":"xsd:duration","@value":"PT1H30M"}`. A malformed literal blocks saving.
A well-formed answer outside the allowed range is flagged and can still be saved.
