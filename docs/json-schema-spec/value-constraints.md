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

Text fields, text areas, email fields, and phone-number fields may have properties `minLength`
and `maxLength` that indicate minimum and maximum lengths for strings. Both are nonnegative
integers measured in Unicode code points. The minimum cannot exceed the maximum. Use a nonblank
`regex` on a single-line text field to specify a
[regular expression](../yaml-spec/value-constraints.md#regular-expressions) (blank `regex` values
are refused). For example, a study code may consist of two capital letters and four digits.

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

Each label must be unique within the field, because the label identifies the answer. At most
one option of a radio field or a single-select list can have `selectedByDefault: true`. Such a field
can also state its initial answer with a string `defaultValue`, which must be the label of the selected
option when one is selected. The validator refuses a field that breaks any of these rules.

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
* `unitOfMeasure` is a nonblank string (blank values are refused). Keep the unit separate from the numeric value.

The bounds are JSON numbers. Write the numeric default as a string. The Java reader
can parse a bare number, but the meta-schema requires the string form the writer
produces. The answer is a typed literal, for example
`{"@value": "2.5", "@type": "xsd:decimal"}`.

## Duration Values

A [duration field](../yaml-spec/field-types/duration-field.md) collects a span of time
expressed as an XSD 1.1 duration literal. It uses `_ui.inputType: "duration"` and sets
`durationType` in `_valueConstraints`.

```json
{
  "_ui": { "inputType": "duration" },
  "_valueConstraints": {
    "requiredValue": false,
    "durationType": "xsd:duration",
    "minValue": "PT0S",
    "coarsestGranularity": "hour",
    "finestGranularity": "minute",
    "defaultValue": "PT1H30M"
  }
}
```

* `durationType` is `"xsd:duration"` (the full IRI
  `http://www.w3.org/2001/XMLSchema#duration` is also accepted).
* `minValue`, `maxValue`, and `defaultValue` are XSD 1.1 duration strings, with
  `minValue` ≤ `maxValue`. Bounds must be comparable under XSD 1.1 partial order: because a
  calendar month lasts between 28 and 31 days, `P1M` is comparable to `P27D` (greater) and `P32D`
  (less), while `P1M` against `P28D` through `P31D` is incomparable and refused.
* `coarsestGranularity` and `finestGranularity` limit which units may appear, drawn from
  `year`, `month`, `day`, `hour`, `minute`, `second`, and `decimalSecond`.

The answer in an instance is a typed literal string, for example
`{"@value": "PT1H30M", "@type": "xsd:duration"}`. See [Bound Fields](#bound-fields) for the
reference and materialized rules when bound to a standalone value constraint.

## Boolean Values

A [Boolean field](../yaml-spec/field-types/boolean-field.md) uses `_ui.inputType: "boolean"`
and sets `booleanType` to `"xsd:boolean"` (the full IRI
`http://www.w3.org/2001/XMLSchema#boolean` is also accepted). Unlike string-encoded literals,
its value schema types `@value` as `["boolean", "null"]` with `"required": ["@value", "@type"]`,
and its optional `defaultValue` is a native JSON boolean (`true` or `false`).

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

In an instance, an answered Boolean field is a native boolean typed literal such as
`{"@value": true, "@type": "xsd:boolean"}` or `{"@value": false, "@type": "xsd:boolean"}`.
When unanswered or cleared, it stores `{"@value": null, "@type": "xsd:boolean"}`.

## Temporal Values

A temporal field declares `temporalType` in `_valueConstraints` to select a date, a clock time,
or a combined timestamp, and pairs it with `temporalGranularity` to set the finest unit collected.
Keep `temporalGranularity` and any `timezoneEnabled` setting together in `_valueConstraints`.
JSON `decimalSecond` corresponds to [YAML `fractional-second`](../yaml-spec/field-types/temporal-field.md#timezone-settings).

| `temporalType` | `temporalGranularity` | Example instance `@value` |
| --- | --- | --- |
| `xsd:date` | `year`, `month`, `day` | `"1999-12-01"` |
| `xsd:time` | `hour`, `minute`, `second`, `decimalSecond` | `"09:30:00"` |
| `xsd:dateTime` | `day`, `hour`, `minute`, `second`, `decimalSecond` | `"2024-05-17T09:30:00Z"` |

At clock precision (`hour` through `decimalSecond`), the boolean `timezoneEnabled` controls
whether a timezone is recorded, and the optional `_ui.inputTimeFormat` chooses a `12h` or `24h`
clock. Omit both at `year`, `month` or `day` granularity. This field collects a
timestamp to the minute and displays a 24-hour clock.

```json
{
  "_ui": {
    "inputType": "temporal",
    "inputTimeFormat": "24h"
  },
  "_valueConstraints": {
    "requiredValue": false,
    "temporalType": "xsd:dateTime",
    "temporalGranularity": "minute",
    "timezoneEnabled": true,
    "defaultValue": "2024-05-17T09:30Z"
  }
}
```

A default value may stop at the configured granularity, whereas a stored instance always records
the datatype's full lexical form — padding a month-precision entry such as `1999-12` to
`1999-12-01`, starting a year-only entry on January 1, filling omitted time components with zeros,
and including fractional seconds for `decimalSecond`. For the field above, a saved answer looks
like `{"@value": "2024-05-17T09:30:00Z", "@type": "xsd:dateTime"}`.

Specify `numberType` on numeric fields and `temporalType` on temporal fields explicitly.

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
| Radio, checkbox, or list | `selectedByDefault` on the relevant `literals` entries, or an offered label, for example `"defaultValue": "France"` |
| Controlled term | Object with `termUri` and `rdfs:label`, as in [Controlled Terms](controlled-terms.md#default-term) |

Omit `defaultValue` when there is no default. Readers and validation refuse `defaultValue: ""`
(and treat `null` as absent only where omitted).

## Standalone Value Constraint Artifacts

In model `1.7.0`, reusable answer rules can live as their own versioned JSON-LD artifacts rather
than inside a single template field. Unlike templates, elements, and fields, a standalone value
constraint is **not** a JSON Schema: it describes no form layout or JSON object structure and has
no `$schema`, `properties`, `required`, or `_ui`. Instead, it is a closed JSON-LD document with
`@type: "https://schema.metadatacenter.org/core/ValueConstraint"`, validated against
`value-constraint-meta-schema.json`.

Inside `_valueConstraints`, standalone artifacts use the concise rule keys from the
[YAML specification](../yaml-spec/value-constraints.md) (`datatype`, `unit`, `decimalPlaces`,
`granularity`, `timezoneEnabled`, `values`, `exclude`, `includeInactive`). See the
[JSON and YAML mapping](../yaml-mapping.md#standalone-value-constraints-and-bound-fields)
for the keys and values that differ between formats.

This published text constraint includes a link to the protocol that specifies the
code format, as in the [YAML example](../yaml-spec/value-constraints.md).

```json
{
  "@id": "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000010",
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
    "oslc:modifiedBy": { "@type": "@id" },
    "_annotations": "@nest"
  },
  "schema:name": "Specimen code",
  "schema:description": "Uppercase specimen accession code.",
  "pav:createdOn": "2026-12-18T10:00:00Z",
  "pav:createdBy": "https://metadatacenter.org/users/8d787b98",
  "pav:lastUpdatedOn": "2026-12-18T10:00:00Z",
  "oslc:modifiedBy": "https://metadatacenter.org/users/8d787b98",
  "pav:version": "1.0.0",
  "bibo:status": "bibo:published",
  "schema:schemaVersion": "1.7.0",
  "_annotations": {
    "https://example.org/protocol": {
      "@id": "https://example.org/protocols/SP"
    }
  },
  "_valueConstraints": {
    "datatype": "xsd:string",
    "minLength": 5,
    "maxLength": 16,
    "regex": "^SP-[A-Z0-9]+$"
  }
}
```

### Artifact Envelope and `@context`

The top-level object is closed (`additionalProperties: false`) so a value constraint carries only
artifact identity, provenance, versioning, annotations, and `_valueConstraints`:

| Group | Top-level keys | Notes |
| --- | --- | --- |
| Identity and metadata *(required)* | `@id`, `@type`, `@context`, `schema:name`, `schema:description`, `schema:schemaVersion` | `@id` is an absolute `http`/`https` IRI ending in `/value-constraints/<id>` with no query or fragment, or `null` before repository assignment. `schema:name` is nonempty; `schema:description` may be empty. `schema:schemaVersion` is `"1.7.0"`. |
| Provenance *(required)* | `pav:createdOn`, `pav:createdBy`, `pav:lastUpdatedOn`, `oslc:modifiedBy` | Same provenance properties as other schema artifacts. |
| Rules *(required)* | `_valueConstraints` | Closed object beginning with `datatype`. |
| Optional metadata | `schema:identifier`, `skos:prefLabel`, `skos:altLabel`, `pav:version`, `bibo:status`, `pav:previousVersion`, `pav:derivedFrom` | Standalone readers default `pav:version` (`major.minor.patch`) to `"0.0.1"` and `bibo:status` (`"bibo:draft"` or `"bibo:published"`) to `"bibo:draft"`. |
| Optional [annotations](semantics.md#annotations) | `_annotations` | Each key must be a [standalone absolute IRI](../yaml-spec/core-structure.md#standalone-absolute-iris). Its value is an object with just `@value` for text or `@id` for an absolute IRI. |

Because a standalone value constraint is not a JSON Schema and carries no form layout, it omits
JSON Schema keys (`$schema`, `type`, `title`, `description`, `properties`, `required`,
`additionalProperties`), UI and binding keys (`_ui`, `_valueConstraintRef`, `@nest`), and
field-local keys (`requiredValue`, `recommendedValue`, `multipleChoice`, `defaultValue`,
`literals`).

`@context` must define the prefixes `xsd`, `pav`, `schema`, `oslc`, and `skos`, along with typed
metadata terms for `schema:name`, `schema:description`, `skos:prefLabel`, `skos:altLabel`,
`pav:createdOn`, `pav:createdBy`, `pav:lastUpdatedOn`, and `oslc:modifiedBy`. It may also include
`bibo` and `@language`. When the constraint carries annotations, its `@context` must
include `"_annotations": "@nest"`.

### Rule Shapes Inside `_valueConstraints`

`_valueConstraints` requires `datatype` and rejects unrecognized keys (`additionalProperties: false`).
The `datatype` fixes which rule keys may appear:

| Family | `datatype` | Allowed keys inside `_valueConstraints` |
| --- | --- | --- |
| Text | `"xsd:string"` | `minLength`, `maxLength`, `regex` |
| Numeric | `"xsd:decimal"`, `"xsd:long"`, `"xsd:int"`, `"xsd:double"`, `"xsd:float"`, `"xsd:byte"`, `"xsd:short"` | `minValue`, `maxValue`, `unit`, `decimalPlaces` |
| Temporal | `"xsd:date"`, `"xsd:time"`, `"xsd:dateTime"` | `granularity`, `timezoneEnabled` |
| Duration | `"xsd:duration"` *(or full XSD IRI)* | `minValue`, `maxValue`, `coarsestGranularity`, `finestGranularity` |
| Boolean | `"xsd:boolean"` *(or full XSD IRI)* | *(none beyond `datatype`)* |
| Controlled term | `"iri"` | `values` *(required, nonempty)*, optional `exclude` *(nonempty)*, optional `includeInactive` |

The five literal families apply the same consistency checks as inline fields:

* **Text:** nonnegative integer `minLength` and `maxLength` (`minLength` ≤ `maxLength`), and a
  valid, safe `regex`.
* **Numeric:** finite `minValue` and `maxValue` (`minValue` ≤ `maxValue`) fitting the datatype
  and nonnegative `decimalPlaces` (`0` or omitted for integer types), plus a nonempty `unit`.
* **Temporal:** case-sensitive `datatype`; when `granularity` is stated it must match `datatype`,
  with `timezoneEnabled` required at clock precision (`hour` through `decimalSecond`) and
  forbidden at `year`, `month`, or `day` or when `granularity` is omitted.
* **Duration:** coarsest unit ≥ finest unit, and comparable XSD 1.1 duration bounds
  (`minValue` ≤ `maxValue`).
* **Boolean:** only `datatype` is permitted.

### Controlled-Term Rules and Freeze-on-Publish

A controlled-term value constraint sets `"datatype": "iri"` and defines its permitted set as the
**union** of `values` minus the **union** of `exclude`. Both arrays must be nonempty when present
and contain unique items (omit `exclude` when empty). The optional boolean `includeInactive`
defaults to `false` and is forbidden on non-`iri` datatypes.

Each item in `values` or `exclude` is one of five operand types:

| Operand `type` | Keys | Meaning |
| --- | --- | --- |
| `"class"` | `sourceAcronym`, `termIri`, `termType` (`"class"` or `"value"`), `termLabel`, optional `termDisplayLabel`, `sourceIri`, `sourceSystem`, `version`, `links` | One explicitly named term. |
| `"branch"` | `sourceAcronym`, `sourceName`, `termBaseIri`, `termBaseLabel`, `termMaxDepth` (`>= 0`, `0` = unlimited), optional `operator` (`"is-a"`, `"descendant-of"`, or `"descendant-leaf"`, valid only on `branch`), `sourceIri`, `sourceSystem`, `version`, `links` | Terms in an ontology branch. |
| `"ontology"` | `sourceAcronym`, `sourceName`, optional `sourceUri`, `sourceIri`, `sourceSystem`, `version`, `links`, `termCount` | All terms in a vocabulary. |
| `"reference"` | `id` *(absolute `/value-constraints/<id>` IRI)*, `version` *(exact non-zero published `major.minor.patch`)* | All terms admitted by another `"datatype": "iri"` value constraint. |
| `"intersection"` | `of` *(array of at least two distinct atomic operands: `class`, `branch`, `ontology`, or `reference`)* | Only terms admitted by every operand in `of`. Valid in `values` and `exclude`; never nests inside another intersection, and duplicate operands are refused. |

For [YAML interchange](../yaml-mapping.md#standalone-value-constraints-and-bound-fields),
`"termType": "value"` identifies a listed answer and `"termType": "class"` identifies
a vocabulary term. YAML writes both as `type: term`. Only a vocabulary term has
a `vocabulary` object. `sourceAcronym` retains the list's provenance or the
vocabulary acronym.

Put exclusions in `exclude`. References must form an acyclic graph. Only bound fields
carry `resolved` snapshots.

On `ontology`, `branch`, and `class` operands, `version` may be omitted, `"latest"`, or
`{ "id", "effectiveDate"?, "declaredVersion"? }` with a nonblank `id`. Publishing a standalone
controlled-term constraint freezes it atomically so its admitted terms remain reproducible:

* Every unpinned `ontology` and `branch` across `values`, `exclude`, and `intersection.of` is
  pinned to the active snapshot in CEDAR's terminology store.
* Pre-existing pins (including pinned `class` entries) are verified and kept unchanged.
* Unpinned explicit `class` entries are preserved as-is.
* `reference` entries already identify an immutable published revision and remain unchanged.

### Standalone Controlled-Term Example

This published artifact intersects a pinned Cell Ontology branch (`descendant-of`) with a
referenced value constraint, adds an explicit `neuron` class, excludes another published
constraint, and admits inactive terms:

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
              "id": "a3886e618ec1a8e1671e26e05e0854e36b4ff0de08633cd497df0fe6909e8aee",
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
          "id": "a3886e618ec1a8e1671e26e05e0854e36b4ff0de08633cd497df0fe6909e8aee",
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
    ],
    "includeInactive": true
  }
}
```

## Bound Fields

Whereas YAML records a bound field with only a two-key `constraint` reference, JSON Schema carries
**both** the reference (`_valueConstraintRef`) **and** a materialized copy of the rules inside
`_valueConstraints`. That design keeps a template or field self-contained: forms and validators can
enforce the field's rules directly without fetching referenced constraints over the network.

Six field shapes can carry `_valueConstraintRef`. Other input types — `textarea`, `radio`,
`checkbox`, `list`, `email`, `phone-number`, `link`, external authorities, `attribute-value`, and
static fields — cannot bind to a standalone value constraint.

| Field `_ui.inputType` and value schema | Compatible standalone `datatype` | Projected rule keys in field `_valueConstraints` |
| --- | --- | --- |
| `textfield` with `@value` | `"xsd:string"` | `minLength`, `maxLength`, `regex` |
| `numeric` with `@value` | Numeric XSD datatypes | `numberType`, `minValue`, `maxValue`, `decimalPlace`, `unitOfMeasure` |
| `temporal` with `@value` | `"xsd:date"`, `"xsd:time"`, `"xsd:dateTime"` | `temporalType`, plus `temporalGranularity` and `timezoneEnabled` when owned by the definition (`_ui.inputTimeFormat` stays in `_ui`) |
| `duration` with `@value` | `"xsd:duration"` | `durationType`, `minValue`, `maxValue`, `coarsestGranularity`, `finestGranularity` |
| `boolean` with `@value` (`boolean`/`null`) | `"xsd:boolean"` | `booleanType` (`"xsd:boolean"`) |
| `textfield` with `@id` | `"iri"` | Flat constraint: `ontologies`, `classes`, `branches`, `valueSets: []`, optional `includeInactive`. Composed constraint: `values`, optional `exclude`, optional `includeInactive` (with `resolved` on every `reference`). |

Every bound field follows three structural rules:

* **Exact `_valueConstraintRef`:** Contains only `id` (absolute `/value-constraints/<id>` IRI) and
  `version` (exact non-zero published `major.minor.patch` string). Inline fields omit it.
* **Model version coupling (`"1.7.0"`):** The bound field and every enclosing element or template
  must declare `"schema:schemaVersion": "1.7.0"`. Unbound siblings stay at `"1.6.0"`, and
  declaring `"1.7.0"` where no binding exists is rejected.
* **Clean separation of keys:** The bound field keeps its own `requiredValue`, `recommendedValue`,
  and `defaultValue` alongside the materialized rules, and never carries rule keys of another
  family or `literals`.

### Literal Bound Field Excerpt

Here a duration field binds to version `1.2.2` of a standalone duration constraint, projecting its
bounds and granularity into `_valueConstraints` beside the field's own `requiredValue`:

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

### Controlled-Term Bound Fields and Resolved Snapshots

A bound controlled-term field materializes into one of two shapes depending on whether the
referenced value constraint is flat or composed:

* **Flat constraints** (only `ontology`, `branch`, and `class` entries, with no `reference`,
  `intersection`, or `exclude`) project into the standard `ontologies`, `branches`, and `classes`
  arrays — with `valueSets: []`, preserving version pins and branch `operator` values — plus
  `includeInactive` when `true`.
* **Composed constraints** (using `reference`, `intersection`, or `exclude`) project into `values`,
  optional `exclude`, and optional `includeInactive` instead of populated grouped arrays. Empty
  grouped arrays are tolerated alongside `values` and `exclude`, while populated ones are
  rejected. Inline controlled-term fields cannot carry composed `values` or `exclude`.

Inside a composed snapshot, **every** `reference` operand — at top level in `values`, inside
`exclude`, or inside an `intersection`'s `of` — embeds a `resolved` block carrying the referenced
revision's rules:

* `includeInactive` *(required boolean — always stated explicitly, even when `false`, so each
  resolved block stands on its own)*,
* `values` *(required nonempty array of snapshot operands)*,
* `exclude` *(optional nonempty array of snapshot operands; omitted when empty)*.

Nested references inside `resolved` expand recursively up to a maximum depth of **32** and at most
**256** distinct referenced constraints (cycles are refused). Because the entire rule tree is
embedded in the field, CEDAR can evaluate term membership and validate instances without fetching
referenced revisions — including revisions private to their original author:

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

### Verification and Binding Retention

When a bound field, element, or template is saved or validated against the repository:

* **Snapshot verification:** CEDAR verifies that `_valueConstraintRef` names an existing published
  revision of a compatible datatype and that `_valueConstraints` — including every nested
  `resolved` block — matches that revision's exact rules.
* **No silent unbinding:** Updating a persisted schema cannot silently drop `_valueConstraintRef`
  from a retained field; detaching or switching revisions requires an explicit operation.
* **Preserving private references:** An unchanged binding on a retained field keeps its
  already-verified snapshot across edits even if a later editor does not have read access to a
  referenced private value constraint.

Compare the compact [YAML binding syntax](../yaml-spec/value-constraints.md#binding-a-field).
