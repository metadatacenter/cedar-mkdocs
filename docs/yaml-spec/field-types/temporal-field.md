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

A default value can stop at the field's chosen granularity, while a stored instance always carries
the datatype alongside a full lexical string: January 1 for a year-only date, the first of the
month for a year-and-month date, zeros for omitted time components, and fractional seconds for
`decimalSecond`. Always state `datatype` explicitly (when omitted in older documents, CEDAR
defaults to `xsd:dateTime`).

## Preserving the Rule Location

Older CEDAR JSON Schemas kept `temporalGranularity` and `timezoneEnabled` under `_ui`, whereas
current schemas keep both together in `_valueConstraints` alongside `temporalType`. YAML lets an
inline temporal field preserve whichever location its JSON counterpart uses.

When a clock-precision field uses `timezoneEnabled`, both precision and timezone belong in
`_valueConstraints`. At year, month, or day precision — where timezone keys are omitted — adding
`temporalRules: true` records that `granularity` still belongs in `_valueConstraints` rather than
`_ui`:

```yaml
type: temporal-field
name: "Collection date"
modelVersion: 1.6.0
datatype: xsd:date
granularity: day
temporalRules: true
```

Include `temporalRules: true` only on an inline field that carries neither timezone key (keep
legacy fields in their original form when exchanging documents with older clients that do not
recognize the marker).

Legacy inline fields record clock timezone behavior with `inputTimeZone` and omit both
`timezoneEnabled` and `temporalRules`, which keeps precision and timezone under `_ui`. Setting
`inputTimeZone: false` explicitly disables timezone input, whereas omitting it leaves the setting
unspecified; combining conflicting timezone keys is invalid.

Standalone temporal value constraints always use `granularity` and, at clock precision,
`timezoneEnabled` (readers also accept `inputTimeZone` as an alias when `granularity` is explicit).
See [Temporal Values](../../json-schema-spec/value-constraints.md#temporal-values) for the
corresponding JSON Schema representation.
