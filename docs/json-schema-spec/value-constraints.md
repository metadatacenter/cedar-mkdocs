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
`_ui.inputType: "duration"` and `_valueConstraints.durationType: "xsd:duration"` (the full
XSD IRI `http://www.w3.org/2001/XMLSchema#duration` is also accepted). The optional bounds
`minValue` and `maxValue` and the field's `defaultValue` are XSD 1.1 duration strings; bounds
must be comparable (a calendar month has no fixed number of days, so month/year bounds and
day/time bounds cannot be compared directly) with `minValue` ≤ `maxValue`. The optional
`coarsestGranularity` and `finestGranularity` (`year`, `month`, `day`, `hour`, `minute`,
`second`, `decimalSecond`) limit the units allowed to express the duration.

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

The answer is a typed literal string, for example `{"@value": "PT1H30M", "@type": "xsd:duration"}`.
See [Bound Fields](#bound-fields) for the reference and materialized rules when bound to a
standalone value constraint.

## Boolean Values

A [Boolean field](../yaml-spec/field-types/boolean-field.md) uses `_ui.inputType: "boolean"`,
`_valueConstraints.booleanType: "xsd:boolean"` (the full XSD IRI
`http://www.w3.org/2001/XMLSchema#boolean` is also accepted), and a value schema whose
`@value` accepts `["boolean", "null"]` with `"required": ["@value", "@type"]`. The optional
`defaultValue` is a native JSON boolean (`true` or `false`).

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
`@type` equal to `"https://schema.metadatacenter.org/core/ValueConstraint"` and
`schema:schemaVersion` equal to `"1.7.0"`. Standalone value constraints are validated against
`value-constraint-meta-schema.json`. Unlike templates, elements, and fields, a standalone value
constraint is not itself a JSON Schema:

* **Required top-level properties:** `@id` (an absolute `http`/`https` IRI ending in
  `/value-constraints/<id>` with no query or fragment, or `null` before repository assignment),
  `@type`, `@context`, `schema:name` (nonempty string), `schema:description` (string, may be
  empty), `pav:createdOn`, `pav:createdBy`, `pav:lastUpdatedOn`, `oslc:modifiedBy`,
  `schema:schemaVersion` (`"1.7.0"`), and `_valueConstraints`.
* **Optional top-level properties:** `schema:identifier`, `skos:prefLabel`, `skos:altLabel`,
  `pav:version` (semver `major.minor.patch`, defaulting to `"0.0.1"` when read standalone if
  omitted), `bibo:status` (`"bibo:draft"` or `"bibo:published"`, defaulting to `"bibo:draft"`),
  `pav:previousVersion`, `pav:derivedFrom`, and `_annotations` (each property mapping to either
  `{"@value": "..."}` or `{"@id": "..."}`).
* **Closed top-level vocabulary (`additionalProperties: false`):** A standalone value
  constraint omits `$schema`, `type`, `title`, `description`, `properties`, `required`,
  `additionalProperties`, `_ui`, `_valueConstraintRef`, `@nest`, custom top-level extension
  properties, and field-local keys such as `requiredValue`, `recommendedValue`,
  `multipleChoice`, `defaultValue`, `literals`, and `actions`.
* **`@context`:** Requires `xsd`, `pav`, `schema`, `oslc`, `skos`, and typed metadata terms for
  `schema:name`, `schema:description`, `skos:prefLabel`, `skos:altLabel`, `pav:createdOn`,
  `pav:createdBy`, `pav:lastUpdatedOn`, and `oslc:modifiedBy`. Optional `bibo`, `@language`,
  `"_annotations": "@nest"`, and custom namespace prefixes (matching
  `[A-Za-z_][A-Za-z0-9_-]*` mapped to absolute IRIs without redefining CEDAR prefixes) are
  permitted.

The `_valueConstraints` object requires `datatype` (`additionalProperties: false`) and matches
one of six rule shapes:

| Family | `datatype` | Allowed keys inside `_valueConstraints` |
| --- | --- | --- |
| Text | `"xsd:string"` | `minLength`, `maxLength`, `regex` |
| Numeric | `"xsd:decimal"`, `"xsd:long"`, `"xsd:int"`, `"xsd:double"`, `"xsd:float"`, `"xsd:byte"`, `"xsd:short"` | `minValue`, `maxValue`, `unit`, `decimalPlaces` |
| Temporal | `"xsd:date"`, `"xsd:time"`, `"xsd:dateTime"` | `granularity`, `timezoneEnabled` |
| Duration | `"xsd:duration"` *(or full XSD IRI)* | `minValue`, `maxValue`, `coarsestGranularity`, `finestGranularity` |
| Boolean | `"xsd:boolean"` *(or full XSD IRI)* | *(none beyond `datatype`)* |
| Controlled term | `"iri"` | `values` *(required, nonempty)*, optional `exclude` *(nonempty)*, optional `includeInactive` |

Standalone definitions use the YAML rule keys (`unit`, `decimalPlaces`, `granularity`,
`timezoneEnabled`) inside `_valueConstraints` and apply the same consistency checks as inline
fields:

* **Text:** nonnegative integer `minLength` / `maxLength` (`minLength` ≤ `maxLength`), valid
  and safe `regex`.
* **Numeric:** finite `minValue` / `maxValue` (`minValue` ≤ `maxValue`) fitting the chosen
  `datatype` and nonnegative `decimalPlaces` (`0` or omitted for integer types), nonempty `unit`.
* **Temporal:** case-sensitive `datatype`; when `granularity` is present, it must match
  `datatype`, and `timezoneEnabled` is **required** at clock precision (`hour` through
  `decimalSecond`) and **forbidden** at `year`/`month`/`day` or when `granularity` is omitted.
  Legacy datatype-only temporal definitions omit both `granularity` and `timezoneEnabled`.
* **Duration:** coarsest unit ≥ finest unit; comparable XSD 1.1 duration bounds (`minValue` ≤
  `maxValue`).
* **Boolean:** only `datatype` is permitted.
* **Controlled term (`"datatype": "iri"`):** `values` (nonempty, unique items) and optional
  `exclude` (nonempty, unique items; omit when empty) hold operands using the YAML rule keys,
  plus optional boolean `includeInactive` (defaults to `false`; forbidden on non-`iri`
  datatypes). Five operand types are allowed:
  * **`class`** — `sourceAcronym`, `termIri`, `termType` (`"class"` or `"value"`), `termLabel`,
    optional `termDisplayLabel`, `sourceIri`, `sourceSystem`, `version`, `links`.
  * **`branch`** — `sourceAcronym`, `sourceName`, `termBaseIri`, `termBaseLabel`,
    `termMaxDepth` (`>= 0`, `0` = unlimited), optional `operator` (`"is-a"`, `"descendant-of"`,
    or `"descendant-leaf"`, valid only on `branch`), `sourceIri`, `sourceSystem`, `version`,
    `links`.
  * **`ontology`** — `sourceAcronym`, `sourceName`, optional `sourceUri`, `sourceIri`,
    `sourceSystem`, `version`, `links`, `termCount`.
  * **`reference`** — `id` (absolute `/value-constraints/<id>` IRI) and exact non-zero
    published `version` (`major.minor.patch`) targeting another coded (`"datatype": "iri"`)
    value constraint. Self-references, cycles, and `resolved` blocks are forbidden on
    standalone definitions.
  * **`intersection`** — `of`, an array of at least two atomic entries (`class`, `branch`,
    `ontology`, or `reference`). Valid in both `values` and `exclude`. Intersections never nest
    inside another intersection.

Legacy `valueSet` entries and per-ontology `exclusions` are forbidden on standalone value
constraints. The admitted set is the union of `values` minus the union of `exclude`. On
`ontology`, `branch`, and `class` operands, `version` may be omitted, `"latest"`, or
`{ "id", "effectiveDate"?, "declaredVersion"? }` with a nonblank `id`. Publishing a standalone
coded value constraint strictly freezes every unpinned `ontology` and `branch` operand across
`values`, `exclude`, and `intersection.of` to the active terminology snapshot, verifies any
pre-existing pins (including pinned `class` entries), preserves unpinned explicit `class`
entries, and leaves `reference` entries unchanged.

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
    ],
    "includeInactive": true
  }
}
```

## Bound Fields

Six field shapes can bind to a published value constraint. Other input types (including
`textarea`, `radio`, `checkbox`, `list`, `email`, `phone-number`, `link`, external authorities,
`attribute-value`, and static fields) cannot carry `_valueConstraintRef`.

| Field `_ui.inputType` and value schema | Compatible standalone `datatype` | Projected rule keys in field `_valueConstraints` |
| --- | --- | --- |
| `textfield` with `@value` | `"xsd:string"` | `minLength`, `maxLength`, `regex` |
| `numeric` with `@value` | Numeric XSD datatypes | `numberType`, `minValue`, `maxValue`, `decimalPlace`, `unitOfMeasure` |
| `temporal` with `@value` | `"xsd:date"`, `"xsd:time"`, `"xsd:dateTime"` | `temporalType`, plus `temporalGranularity` and `timezoneEnabled` when owned by the definition (`_ui.inputTimeFormat` stays in `_ui`) |
| `duration` with `@value` | `"xsd:duration"` | `durationType`, `minValue`, `maxValue`, `coarsestGranularity`, `finestGranularity` |
| `boolean` with `@value` (`boolean`/`null`) | `"xsd:boolean"` | `booleanType` (`"xsd:boolean"`) |
| `textfield` with `@id` | `"iri"` | Flat definition: `ontologies`, `classes`, `branches`, `valueSets: []`, optional `includeInactive`. Composed definition: `values`, optional `exclude`, optional `includeInactive` (with `resolved` on every `reference`). |

Every bound field must satisfy these structural rules:

* **Exact `_valueConstraintRef`:** An object with only `id` (absolute `/value-constraints/<id>`
  IRI) and `version` (exact non-zero published `major.minor.patch` string). An inline field
  omits `_valueConstraintRef`.
* **Model version coupling (`"1.7.0"`):** Every bound field and every enclosing element or
  template that contains a binding must declare `"schema:schemaVersion": "1.7.0"`. Unbound
  sibling fields and elements without bindings stay at `"1.6.0"`; declaring `"1.7.0"` on a
  field, element, or template with no bindings is rejected.
* **No forbidden cross-family or legacy keys:** A bound field keeps its own field-local keys
  (`requiredValue`, `recommendedValue`, `defaultValue`) alongside the materialized rules, and
  must never carry rule keys of another family, `literals`, or legacy `actions`.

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

When a controlled-term field binds to a **flat** coded constraint (only `ontology`, `branch`,
and `class` entries, with no `reference`, `intersection`, or `exclude`), its materialized
`_valueConstraints` populates the standard `ontologies`, `branches`, and `classes` arrays (with
empty `valueSets: []`, preserving pins and branch `operator` values) plus `includeInactive`
when `true`.

When it binds to a **composed** coded constraint (using `reference`, `intersection`, or
`exclude`), `_valueConstraints` carries `values`, optional `exclude`, and optional
`includeInactive` instead of populated grouped arrays (nonempty `ontologies`, `branches`,
`classes`, or `valueSets` alongside `values`/`exclude` are rejected; empty arrays are
tolerated). Inline (unbound) controlled-term fields cannot carry composed `values` or `exclude`.

Inside a composed snapshot, **every** `reference` operand — at top level in `values`, inside
`exclude`, or inside an `intersection`'s `of` — must carry a `resolved` object containing the
referenced revision's rules:

* `includeInactive` *(required boolean — always stated explicitly, even when `false`, so each
  resolved block reads standalone)*,
* `values` *(required nonempty array of snapshot operands)*,
* `exclude` *(optional nonempty array of snapshot operands; omitted when empty)*.

Nested references inside `resolved` are themselves resolved recursively up to a maximum depth
of **32** and at most **256** distinct referenced value constraints (cycles are refused). That
self-contained snapshot lets CEDAR evaluate membership and validate instances without fetching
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

When a bound field, element, or template is saved or validated against its source definitions:

* CEDAR verifies that `_valueConstraintRef` names an existing published revision of a
  compatible datatype and that the materialized `_valueConstraints` snapshot (and every
  transitively nested `resolved` block) matches the exact rules of the referenced revision(s).
* Updating a persisted schema cannot silently drop `_valueConstraintRef` from a retained field;
  detaching or rebinding to a different revision requires an explicit operation.
* An unchanged binding on a retained field keeps its already-verified snapshot across edits
  even if a later editor does not have read access to the referenced private value constraint.

Compare the compact [YAML binding syntax](../yaml-spec/value-constraints.md#binding-a-field).
