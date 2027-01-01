# Duration Field

A duration field collects a span of time expressed as an XSD 1.1 duration literal — such as
`PT1H30M` for one hour and thirty minutes — rather than a calendar date or clock time (for those,
use a [temporal field](temporal-field.md)). In YAML its `type` is `duration-field`. An inline
definition has the datatype `xsd:duration`, which writers state and a reader supplies when the key is
missing. A [bound field](../value-constraints.md#binding-a-field)
inherits its datatype, bounds, and granularity limits from a standalone value constraint while
keeping any field-local `default`.

| Key | Value | Presence | Meaning |
| --- | --- | --- | --- |
| `datatype` | `xsd:duration` | optional | The field's XSD datatype (omitted on a bound field). |
| `minValue` | XSD 1.1 duration string | optional | Inclusive minimum duration. |
| `maxValue` | XSD 1.1 duration string | optional | Inclusive maximum duration. |
| `coarsestGranularity` | unit token | optional | Largest unit with which a value can be expressed. |
| `finestGranularity` | unit token | optional | Smallest unit with which a value can be expressed. |
| `default` | XSD 1.1 duration string | optional | Default duration offered by the form. |

```yaml
- key: "processing-time"
  type: duration-field
  name: "Processing Time"
  description: "Time spent processing the sample."
  datatype: xsd:duration
  minValue: "PT0S"
  coarsestGranularity: hour
  finestGranularity: minute
```

The permitted granularity units, from coarsest to finest, are `year`, `month`, `day`, `hour`,
`minute`, `second`, and `fractional-second`. Leave either endpoint out to leave that end
unrestricted, or set both to the same unit to allow only that unit. The units restrict the amount
of time rather than its spelling. An answer must be expressible exactly in the permitted units. The
`processing-time` field accepts `PT90M`, `PT1H30M` and `P1D`, which is 24 hours. It does not accept
`PT90S`, which is not a whole number of minutes.

The minimum must not exceed the maximum, and the two must be comparable. A month lasts between 28
and 31 days, so `P1M` is longer than `P27D` and shorter than `P32D`. Its order relative to `P28D`,
`P30D` or `P31D` depends on the month. A range from `P1M` to `P32D` is therefore valid. A range
from `P1M` to `P30D` is refused because its bounds are incomparable, and one from `P1M` to `P27D`
is refused because its minimum exceeds its maximum.

A duration can be negative, such as `-P1D`. CEDAR accepts one as a bound, a default or an answer.
Set `minValue: "PT0S"`, as the `processing-time` field does, to exclude negative answers.

In a YAML instance, a duration answer is stored as a typed string literal:

```yaml
  processing-time:
    datatype: xsd:duration
    value: "PT1H30M"
```

A reader keeps a malformed duration such as `1 day` as it was written, and validation prevents the
instance from being saved. Validation reports a warning for a well-formed duration that is outside
the bounds, cannot be compared with them, or cannot be expressed exactly in the permitted units. An
instance with such a warning can still be saved.
