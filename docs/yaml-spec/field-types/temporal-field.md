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
| `datatype` | `xsd:date`, `xsd:time`, or `xsd:dateTime` | required | The temporal kind. |
| `granularity` | `year`, `month`, `day`, `hour`, `minute`, `second`, or `decimalSecond` | required | The finest unit recorded. |
| `inputTimeFormat` | `12h` or `24h` | optional | Clock format; applies when granularity is finer than day. |
| `timezoneEnabled` | boolean | conditional | Whether a clock value includes a timezone. |
| `temporalRules` | `true` | conditional | Preserve inline precision in the rules when there is no timezone setting. |
| `inputTimeZone` | boolean | optional | Legacy field setting stored in the UI. |
| `default` | string | optional | Default value. |

```yaml
- key: "visit-time"
  type: temporal-field
  name: "Visit Time"
  datatype: xsd:dateTime
  granularity: minute
  inputTimeFormat: 24h
  timezoneEnabled: true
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

## Preserving the Rule Location

A field with `timezoneEnabled` stores precision and timezone together in
`_valueConstraints`. At year, month or day precision, omit the clock settings.
Use `temporalRules: true` to keep precision in the rules when the field has no
timezone setting. For example, the following field stores
`_valueConstraints.temporalGranularity` as `day`.

```yaml
type: temporal-field
name: "Collection date"
modelVersion: 1.6.0
datatype: xsd:date
granularity: day
temporalRules: true
```

Use the marker only on an inline field without either timezone key. Older
readers can reject the marker. Keep existing legacy fields in their original
form when exchanging them with older clients.

Legacy fields use `inputTimeZone` for the clock setting. Without either
`timezoneEnabled` or `temporalRules`, the field keeps precision in `_ui`.
An explicit `inputTimeZone: false` disables timezone input, while omission
leaves it unspecified. Conflicting timezone keys are invalid.

Standalone temporal definitions use `granularity` and, for clock precision,
`timezoneEnabled`. Readers also accept `inputTimeZone` as an alias for a clock
definition with explicit precision. See [Temporal Values](../../json-schema-spec/value-constraints.md#temporal-values)
for the JSON mapping.
