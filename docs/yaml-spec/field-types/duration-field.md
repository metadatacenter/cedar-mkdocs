# Duration Field

A duration field collects a span of time expressed as an XSD 1.1 duration literal — such as
`PT1H30M` for one hour and thirty minutes — rather than a calendar date or clock time (for those,
use a [temporal field](temporal-field.md)). In YAML its `type` is `duration-field`, and an inline
definition sets `datatype: xsd:duration`. A [bound field](../value-constraints.md#binding-a-field)
inherits its datatype, bounds, and granularity limits from a standalone value constraint while
keeping any field-local `default`.

| Key | Value | Presence | Meaning |
| --- | --- | --- | --- |
| `datatype` | `xsd:duration` | required | The field's XSD datatype (omitted on a bound field). |
| `minValue` | XSD 1.1 duration string | optional | Inclusive minimum duration. |
| `maxValue` | XSD 1.1 duration string | optional | Inclusive maximum duration. |
| `coarsestGranularity` | unit token | optional | Largest unit permitted when expressing a value. |
| `finestGranularity` | unit token | optional | Smallest unit permitted when expressing a value. |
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
`minute`, `second`, and `decimalSecond`. Leave either endpoint out to leave that end
unrestricted, or set both to the same unit to allow only that unit. Any answer must be expressible
exactly within the permitted unit range — for example, the field above accepts both `PT90M` and
`PT1H30M`. Because a calendar month has no fixed length in days, `minValue` and `maxValue` must be
comparable: month-or-year bounds cannot be mixed directly with day-or-time bounds.

In a YAML instance, a duration answer is stored as a typed string literal:

```yaml
  processing-time:
    value: "PT1H30M"
    datatype: xsd:duration
```

A malformed duration literal prevents saving the instance, whereas a well-formed duration outside
the configured bounds is reported as a validation warning while still allowing the instance to be
saved. See [Duration Values](../../json-schema-spec/value-constraints.md#duration-values) for the
JSON Schema representation.
