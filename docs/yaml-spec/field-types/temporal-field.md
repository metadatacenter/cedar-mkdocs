# Temporal Field

A temporal field collects a point in time — a date, a time of day, or both together. Its
`datatype` chooses which, and `granularity` sets the finest unit recorded, from a whole year
down to fractions of a second. When the value includes a time, `inputTimeFormat` selects a
12- or 24-hour clock and `inputTimeZone` controls whether a time zone is captured. In YAML
its `type` is `temporal-field`.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `datatype` | `xsd:date`, `xsd:time`, or `xsd:dateTime` | required | The temporal kind. |
| `granularity` | `year`, `month`, `day`, `hour`, `minute`, `second`, or `decimalSecond` | required | The finest unit recorded. |
| `inputTimeFormat` | `12h` or `24h` | optional | Clock format; applies when granularity is finer than day. |
| `inputTimeZone` | boolean | optional | Whether a time zone is recorded. |
| `default` | string | optional | Default value. |

```yaml
- key: "visit-time"
  type: temporal-field
  name: "Visit Time"
  datatype: xsd:dateTime
  granularity: minute
  inputTimeFormat: 24h
  inputTimeZone: true
```

## Precision and Defaults

| `datatype` | Permitted `granularity` | Example `default` | Stored instance `value` |
| --- | --- | --- | --- |
| `xsd:date` | `year`, `month`, `day` | `"1999-12"` | `"1999-12-01"` |
| `xsd:time` | `hour`, `minute`, `second`, `decimalSecond` | `"09:30"` | `"09:30:00"` |
| `xsd:dateTime` | `day`, `hour`, `minute`, `second`, `decimalSecond` | `"2024-05-17T09:30Z"` | `"2024-05-17T09:30:00Z"` |

A default can stop at the chosen granularity. An instance carries the datatype
and a string in its full lexical form. Use January 1 for a year, the first day
for a month, zeros for omitted time components, and fractional seconds for
`decimalSecond`. The Java reader uses `xsd:dateTime` when the datatype is absent.

At year, month, or day granularity the model drops both clock settings. At finer
granularities `inputTimeZone: false` disables the time zone, while omission leaves
it unspecified. See [Temporal Values](../../json-schema-spec/value-constraints.md#temporal-values)
for the corresponding JSON settings.
