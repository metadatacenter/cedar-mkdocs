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
limit the components used to express a duration. See [Bound Fields](#bound-fields) for
the reference and materialized rules when bound to a standalone value constraint.

## Boolean Values

A [Boolean field](../yaml-spec/field-types/boolean-field.md) uses `_ui.inputType: "boolean"`,
`_valueConstraints.booleanType: "xsd:boolean"`, and a value schema whose `@value` accepts
`["boolean", "null"]` with `"required": ["@value", "@type"]`. The optional `defaultValue` is
a native JSON boolean (`true` or `false`).

```json
{
  "_ui": { "inputType": "boolean" },
  "_valueConstraints": {
    "booleanType": "xsd:boolean",
    "defaultValue": true,
    "requiredValue": false
  },
  "properties": {
    "@type": { "type": "string", "format": "uri" },
    "@value": { "type": ["boolean", "null"] }
  },
  "required": ["@value", "@type"]
}
```

The answer in an instance is a native boolean typed literal, such as
`{"@value": true, "@type": "xsd:boolean"}` or `{"@value": false, "@type": "xsd:boolean"}`,
and `{"@value": null, "@type": "xsd:boolean"}` when unanswered or cleared.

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
| Duration | XSD duration string, for example `"defaultValue": "PT1H30M"` |
| Temporal | String at the chosen granularity, for example `"defaultValue": "1999-12"` |
| Boolean | JSON boolean, for example `"defaultValue": true` or `"defaultValue": false` |
| Link or external authority | Absolute IRI string, for example `"defaultValue": "https://example.org/"` |
| Radio, checkbox, or list | `selectedByDefault` on the relevant `literals` entries |
| Controlled term | Object with `termUri` and `rdfs:label`, as in [Controlled Terms](controlled-terms.md#default-term) |

Omit `defaultValue` when there is no default. The reader treats `null` and the empty
string as absent.

## Standalone Value Constraint Artifacts

In model `1.7.0`, reusable value rules can be stored as standalone JSON-LD artifacts with
`@type` equal to `https://schema.metadatacenter.org/core/ValueConstraint` and
`schema:schemaVersion` equal to `"1.7.0"`. Standalone value constraints are validated against
`value-constraint-meta-schema.json`. Unlike templates, elements, and fields, a standalone value
constraint is not itself a JSON Schema: it omits `$schema`, `type`, `title`, `description`,
`properties`, `required`, `additionalProperties`, `_ui`, and field-local keys such as
`requiredValue`, `recommendedValue`, `multipleChoice`, `defaultValue`, and `actions`. Top-level
`@nest` is invalid; additional `@context` prefixes must map to absolute IRIs and preserve the
standard CEDAR prefixes.

The `_valueConstraints` object requires `datatype` and matches one of six rule shapes:

| Family | `datatype` | Allowed keys inside `_valueConstraints` |
| --- | --- | --- |
| Text | `"xsd:string"` | `minLength`, `maxLength`, `regex` |
| Numeric | `"xsd:decimal"`, `"xsd:long"`, `"xsd:int"`, `"xsd:double"`, `"xsd:float"`, `"xsd:byte"`, `"xsd:short"` | `minValue`, `maxValue`, `unit`, `decimalPlaces` |
| Temporal | `"xsd:date"`, `"xsd:time"`, `"xsd:dateTime"` | `granularity`, `timezoneEnabled` |
| Duration | `"xsd:duration"` | `minValue`, `maxValue`, `coarsestGranularity`, `finestGranularity` |
| Boolean | `"xsd:boolean"` | *(none beyond `datatype`)* |
| Controlled term | `"iri"` | `values` *(required, nonempty)*, optional `exclude` *(nonempty)*, optional `includeInactive` |

Standalone numeric and temporal definitions use the YAML rule keys (`unit`, `decimalPlaces`,
`granularity`, `timezoneEnabled`) inside `_valueConstraints`. Standalone coded definitions
(`"datatype": "iri"`) likewise serialize each entry in `values` and `exclude` using the YAML
rule keys and allow five entry types:

* **`class`** — `sourceAcronym`, `termIri`, `termType` (`"class"` or `"value"`), `termLabel`,
  optional `termDisplayLabel`, `sourceIri`, `sourceSystem`, `version`, `links`.
* **`branch`** — `sourceAcronym`, `sourceName`, `termBaseIri`, `termBaseLabel`,
  `termMaxDepth`, optional `operator` (`"is-a"`, `"descendant-of"`, or `"descendant-leaf"`),
  `sourceIri`, `sourceSystem`, `version`, `links`.
* **`ontology`** — `sourceAcronym`, `sourceName`, optional `sourceUri`, `sourceIri`,
  `sourceSystem`, `version`, `links`, `termCount`.
* **`reference`** — `id` (value-constraint IRI) and exact published `version` (`major.minor.patch`).
* **`intersection`** — `of`, an array of at least two atomic entries (`class`, `branch`,
  `ontology`, or `reference`). Intersections do not nest inside another intersection.

Legacy `valueSet` entries and per-ontology `exclusions` are not permitted on standalone value
constraints. The admitted set is the union of `values` minus the union of `exclude`.

### Standalone Controlled-Term Example

```json
{
  "@id": "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000020",
  "@type": "https://schema.metadatacenter.org/core/ValueConstraint",
  "@context": {
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "pav": "http://purl.org/pav/",
    "bibo": "http://purl.org/ontology/bibo/",
    "oslc": "http://open-services.net/ns/core#",
    "schema": "http://schema.org/",
    "skos": "http://www.w3.org/2004/02/skos/core#",
    "schema:name": { "@type": "xsd:string" },
    "schema:description": { "@type": "xsd:string" },
    "skos:prefLabel": { "@type": "xsd:string" },
    "skos:altLabel": { "@type": "xsd:string" },
    "pav:createdOn": { "@type": "xsd:dateTime" },
    "pav:createdBy": { "@type": "@id" },
    "pav:lastUpdatedOn": { "@type": "xsd:dateTime" },
    "oslc:modifiedBy": { "@type": "@id" }
  },
  "schema:name": "Approved epithelial cells and control",
  "schema:description": "Restricts the epithelial cell branch to approved terms and excludes withdrawn terms.",
  "pav:createdOn": "2026-12-18T10:00:00Z",
  "pav:createdBy": "https://metadatacenter.org/users/8d787b98",
  "pav:lastUpdatedOn": "2026-12-18T10:00:00Z",
  "oslc:modifiedBy": "https://metadatacenter.org/users/8d787b98",
  "pav:version": "1.0.0",
  "bibo:status": "bibo:published",
  "schema:schemaVersion": "1.7.0",
  "_valueConstraints": {
    "datatype": "iri",
    "values": [
      {
        "type": "intersection",
        "of": [
          {
            "type": "branch",
            "sourceSystem": "bioportal",
            "sourceAcronym": "CL",
            "sourceName": "Cell Ontology",
            "sourceIri": "http://purl.obolibrary.org/obo/cl",
            "termBaseIri": "http://purl.obolibrary.org/obo/CL_0000066",
            "termBaseLabel": "epithelial cell",
            "termMaxDepth": 0,
            "operator": "descendant-of",
            "version": {
              "id": "a1b2c3d4e5f6",
              "effectiveDate": "2026-07-01",
              "declaredVersion": "2026-07-01"
            }
          },
          {
            "type": "reference",
            "id": "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000004",
            "version": "2.0.0"
          }
        ]
      },
      {
        "type": "class",
        "sourceSystem": "bioportal",
        "sourceAcronym": "CL",
        "sourceIri": "http://purl.obolibrary.org/obo/cl",
        "termIri": "http://purl.obolibrary.org/obo/CL_0000540",
        "termType": "class",
        "termLabel": "neuron",
        "version": {
          "id": "a1b2c3d4e5f6",
          "effectiveDate": "2026-07-01",
          "declaredVersion": "2026-07-01"
        }
      }
    ],
    "exclude": [
      {
        "type": "reference",
        "id": "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000005",
        "version": "1.1.0"
      }
    ]
  }
}
```

## Bound Fields

When a field binds to a published value constraint, the field schema carries
`schema:schemaVersion: "1.7.0"` (propagated to every enclosing element and template), an exact
`_valueConstraintRef` (`id` and `version`), and the materialized effective rules in
`_valueConstraints`. An inline field omits `_valueConstraintRef`.

### Literal Bound Field Excerpt

```json
{
  "schema:schemaVersion": "1.7.0",
  "_ui": { "inputType": "duration" },
  "_valueConstraintRef": {
    "id": "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000042",
    "version": "1.2.2"
  },
  "_valueConstraints": {
    "durationType": "xsd:duration",
    "minValue": "PT0S",
    "coarsestGranularity": "hour",
    "finestGranularity": "minute",
    "requiredValue": false
  }
}
```

### Composed Controlled-Term Bound Field Snapshot

When a controlled-term field binds to a simple coded constraint (only `ontology`, `branch`,
and `class` entries), its materialized `_valueConstraints` populates the standard `ontologies`,
`branches`, and `classes` arrays (plus `includeInactive` when true). When it binds to a
**composed** coded constraint (using `reference`, `intersection`, or `exclude`), `_valueConstraints`
also carries `values`, optional `exclude`, and optional `includeInactive`, with every
`reference` entry embedding a `resolved` snapshot (`includeInactive`, `values`, and optional
`exclude`) of the referenced revision’s rules. That snapshot keeps the template self-contained
for metadata validation and terminology search even when a referenced constraint is private to
its author:

```json
{
  "schema:schemaVersion": "1.7.0",
  "_ui": { "inputType": "textfield" },
  "_valueConstraintRef": {
    "id": "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000020",
    "version": "1.0.0"
  },
  "_valueConstraints": {
    "requiredValue": false,
    "ontologies": [],
    "classes": [],
    "branches": [],
    "valueSets": [],
    "values": [
      {
        "type": "reference",
        "id": "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000004",
        "version": "2.0.0",
        "resolved": {
          "includeInactive": false,
          "values": [
            {
              "type": "branch",
              "sourceSystem": "bioportal",
              "sourceAcronym": "CL",
              "sourceName": "Cell Ontology",
              "termBaseIri": "http://purl.obolibrary.org/obo/CL_0000066",
              "termBaseLabel": "epithelial cell",
              "termMaxDepth": 0
            }
          ]
        }
      }
    ],
    "exclude": [
      {
        "type": "class",
        "sourceSystem": "bioportal",
        "sourceAcronym": "CL",
        "termIri": "http://purl.obolibrary.org/obo/CL_0000540",
        "termType": "class",
        "termLabel": "neuron"
      }
    ]
  }
}
```

The server verifies materialized rules against the pinned revision when a bound field, element,
or template is saved. Compare the compact [YAML binding syntax](../yaml-spec/value-constraints.md#binding-a-field).
