# Field Value Constraints

JSON Schema allows us to express a limited set of value constraints. We can, for example,
state that the value of a field should be a particular value, or selected from a set of
values. We can also restrict a field value to be of a particular type or format.

In CEDAR, we require more advanced constraints on field values that we want to come from
controlled terminologies. For example, we may specify that the value of a field should
be the IRI of a class in a particular ontology. Additional constraints may be placed on
numeric or string field values.

The `_valueConstraints` object belongs to a template field alongside `_ui` and `properties`.
For a repeated field, it is inside `items`. Its contents depend on the
[field type](field-types.md).

## General Value Constraints

| Key | Type | Meaning |
| --- | --- | --- |
| `requiredValue` | Boolean | A value is required for a complete answer. The writer includes this key even when false. |
| `recommendedValue` | Boolean | An answer is encouraged. Defaults to false and is normally omitted when false. |
| `multipleChoice` | Boolean | More than one option can be chosen. Written only for radio buttons, checkboxes, and lists. |
| `defaultValue` | Depends on field | The initial answer offered by the form. |

Three different requirements apply to the Full Name field in the
[Investigator element](examples/investigator.json).

1. The element's `required` array contains `fullName`, so every occurrence has that key.
2. The field's `required` array contains `@value`, so even an empty literal has a value key.
3. The field's `_valueConstraints.requiredValue` is `true`, so `{"@value": null}` leaves
   the answer incomplete.

A missing required property is a structural error. A present but unfilled answer can
be saved in a structurally valid incomplete instance. CEDAR also reports value constraint
violations, such as an answer outside a numeric range. A template's own defaults must
satisfy its constraints. See [Validation Architecture](../developer-guide/cedar-artifact-validation-architecture.md).

## String Values

Text fields and text areas may have properties `minLength` and `maxLength` that indicate
minimum and maximum lengths for strings. Both are nonnegative integers measured in Unicode
code points. The minimum cannot exceed the maximum. Use `regex` on a single-line text field to specify a regular
expression. For example, a study code may consist of two capital letters and four digits.

```json
{
  "_ui": { "inputType": "textfield" },
  "_valueConstraints": {
    "requiredValue": true,
    "minLength": 6,
    "maxLength": 6,
    "regex": "^[A-Z]{2}[0-9]{4}$"
  }
}
```

## Literal Choices

Radio buttons, checkboxes, and lists use `literals` to specify the available choices.
The following example specifies that field values should come only from the values
“Germany”, “France”, and “UK”.

```json
{
  "_ui": { "inputType": "list" },
  "_valueConstraints": {
    "requiredValue": false,
    "multipleChoice": true,
    "literals": [
      { "label": "Germany" },
      { "label": "France", "selectedByDefault": true },
      { "label": "UK" }
    ]
  }
}
```

Each option has a string `label`. When the optional boolean `selectedByDefault` is
present and set to `true`, the option is selected when presented. Store the selected
label in `@value`. For example, choosing France and Germany yields
`[{"@value": "France"}, {"@value": "Germany"}]`.

| Input type | `multipleChoice` | Shape when placed in a parent |
| --- | --- | --- |
| `radio` | Always `false` | One answer per occurrence |
| `checkbox` | Always `true` | Array of selected answers |
| `list` | `false` | One answer per occurrence |
| `list` | `true` | Array of selected answers |

Use the [array wrapper](structure.md#multiple-values-and-repeated-elements) for a checkbox
or multi-select list. Another field can repeat without offering multiple choices.
For example, an investigator may provide several email addresses. For an embedded list
without an explicit `multipleChoice`, the reader infers it from the array wrapper.
State it explicitly to distinguish a repeating single-select list from a multi-select list.

## Numeric Values

Numeric fields contain a field called `numberType` in the `_valueConstraints` object
indicating the field datatype and can have a `unitOfMeasure` field indicating the
associated units.

```json
{
  "_ui": { "inputType": "numeric" },
  "_valueConstraints": {
    "requiredValue": false,
    "numberType": "xsd:decimal",
    "unitOfMeasure": "mg",
    "minValue": 0,
    "maxValue": 10,
    "decimalPlace": 2,
    "defaultValue": "2.5"
  }
}
```

* `numberType` is one of `xsd:byte`, `xsd:short`, `xsd:int`, `xsd:long`, `xsd:decimal`,
  `xsd:float`, and `xsd:double`.
* `minValue` and `maxValue` are inclusive numeric bounds. They must fit the datatype
  and the stated precision. The minimum cannot exceed the maximum.
* `decimalPlace` is a nonnegative integer limiting the number of decimal places.
  For integer types, omit it or set it to zero.
* `unitOfMeasure` is a string. Keep the unit separate from the numeric value.

The bounds are JSON numbers. Write the numeric default as a string. The Java reader
can parse a bare number, but the meta-schema requires the string form the writer
produces. The answer is a typed literal, for example
`{"@value": "2.5", "@type": "xsd:decimal"}`.

## Duration Values

A [duration field](../yaml-spec/field-types/duration-field.md) uses
`_ui.inputType: "duration"` and `_valueConstraints.durationType: "xsd:duration"`.
The optional bounds `minValue` and `maxValue` and the field's `defaultValue` are
XSD duration strings. The optional `coarsestGranularity` and `finestGranularity`
limit the components used to express a duration. See the [stored binding
example](../yaml-spec/value-constraints.md#binding-a-field) for the reference and
the corresponding rules.

## Temporal Values

A temporal field specifies `temporalType` in `_valueConstraints`.
`temporalGranularity` sets the finest precision for acquisition and display.
Keep precision and any timezone setting together in `_valueConstraints`.
Legacy fields keep both settings in `_ui`. See [Preserving the Rule Location](../yaml-spec/field-types/temporal-field.md#preserving-the-rule-location).

| `temporalType` | `temporalGranularity` | Example instance `@value` |
| --- | --- | --- |
| `xsd:date` | `year`, `month`, `day` | `"1999-12-01"` |
| `xsd:time` | `hour`, `minute`, `second`, `decimalSecond` | `"09:30:00"` |
| `xsd:dateTime` | `day`, `hour`, `minute`, `second`, `decimalSecond` | `"2024-05-17T09:30:00Z"` |

The boolean `timezoneEnabled` controls timezone input at clock precision.
The optional `_ui.inputTimeFormat` selects a `12h` or `24h` clock.
Omit both at year, month or day granularity. This example shows a legacy field.

```json
{
  "_ui": {
    "inputType": "temporal",
    "temporalGranularity": "minute",
    "inputTimeFormat": "24h",
    "timezoneEnabled": true
  },
  "_valueConstraints": {
    "requiredValue": false,
    "temporalType": "xsd:dateTime",
    "defaultValue": "2024-05-17T09:30Z"
  }
}
```

A default can express just the components the author will enter. The stored instance
uses the datatype's lexical form. For example, if a finest granularity of month is
specified for a date field and a user enters `1999-12`, that value is padded to
`1999-12-01`. A year starts on January 1. Use zeros for uncollected time components
and include fractional seconds for `decimalSecond`. The example above can produce
`{"@value": "2024-05-17T09:30:00Z", "@type": "xsd:dateTime"}`.

Specify `numberType` and `temporalType` explicitly on their respective fields. The
reader supplies `xsd:decimal` and `xsd:dateTime` when those keys are absent. These
reader defaults do not establish that an incomplete schema will pass validation.

## Default Values

The representation depends on the field. A default is part of the definition. An
instance records the actual answer, even if the user accepted the default unchanged.

| Field | How to specify the default |
| --- | --- |
| Text, text area, email, or telephone | String, for example `"defaultValue": "Yes"` |
| Numeric | Numeric string, for example `"defaultValue": "2.5"` |
| Temporal | String at the chosen granularity, for example `"defaultValue": "1999-12"` |
| Link or external authority | Absolute IRI string, for example `"defaultValue": "https://example.org/"` |
| Radio, checkbox, or list | `selectedByDefault` on the relevant `literals` entries |
| Controlled term | Object with `termUri` and `rdfs:label`, as in [Controlled Terms](controlled-terms.md#default-term) |

Omit `defaultValue` when there is no default. The reader treats `null` and the empty
string as absent.
