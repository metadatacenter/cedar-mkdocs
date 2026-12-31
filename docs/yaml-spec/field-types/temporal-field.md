# Temporal Field

A temporal field collects a point in time — a date, a time of day, or both together. Its
`datatype` chooses which, and `granularity` sets the finest unit recorded, from a whole year
down to fractions of a second. When the value includes a time, `inputTimeFormat` selects a
12- or 24-hour clock and `timezoneEnabled` controls whether a time zone is captured. In YAML
its `type` is `temporal-field`. The table describes an inline field. A [bound
field](../value-constraints.md) inherits the datatype and any shared precision and
timezone rules from its definition.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `datatype` | `xsd:date`, `xsd:time`, or `xsd:dateTime` | defaults to `xsd:dateTime` | The temporal kind. |
| `granularity` | `year`, `month`, `day`, `hour`, `minute`, `second`, or `fractional-second` | required | The finest unit recorded. |
| `inputTimeFormat` | `12h` or `24h` | clock precision only | Whether the form shows a 12- or 24-hour clock. |
| `timezoneEnabled` | boolean | clock precision only | Whether a clock value includes a timezone. |
| `default` | string | optional | Default value. |

```yaml
- key: "visit-time"
  type: temporal-field
  name: "Visit Time"
  datatype: xsd:dateTime
  granularity: fractional-second
  inputTimeFormat: 24h
  timezoneEnabled: true
```

## Precision and Defaults

| `datatype` | Permitted `granularity` | Example `default` | Stored instance `value` |
| --- | --- | --- | --- |
| `xsd:date` | `year`, `month`, `day` | `"1999-12"` | `"1999-12-01"` |
| `xsd:time` | `hour`, `minute`, `second`, `fractional-second` | `"09:30"` | `"09:30:00"` |
| `xsd:dateTime` | `day`, `hour`, `minute`, `second`, `fractional-second` | `"2024-05-17T09:30Z"` | `"2024-05-17T09:30:00Z"` |

A default value can stop at the field's chosen granularity, while a stored instance always carries
the datatype alongside a full lexical string: January 1 for a year-only date, the first of the
month for a year-and-month date, zeros for omitted time components, and fractional seconds for
`fractional-second`. State `datatype` explicitly to make the intended kind clear.

## Timezone Settings

At `year`, `month`, or `day` granularity, values carry no time of day, so a reader refuses
`timezoneEnabled` and `inputTimeFormat`. At clock precision (`hour`, `minute`, `second`, or
`fractional-second`), set `timezoneEnabled: true` to record an offset or `timezoneEnabled: false`
to omit offsets explicitly. An inline field may leave the timezone setting unspecified. Writers
preserve the distinction between omission and `false`. A standalone temporal
[value constraint](../value-constraints.md#temporal) that specifies clock precision requires an
explicit Boolean.
