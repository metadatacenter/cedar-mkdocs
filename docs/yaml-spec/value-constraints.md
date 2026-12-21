# Reusable Value Constraints

A value constraint defines which answers a field accepts as a standalone, versioned artifact
(`type: value-constraint`). Several fields across different templates can bind to one published
revision while keeping their own names, descriptions, labels, defaults, requiredness, and
cardinality. Use inline rules when a single field owns the rules on its own.

Standalone value constraints and any field, element, or template that carries a binding use
`modelVersion: 1.7.0`. See [Model Version](core-structure.md#model-version) and the
corresponding [JSON-LD representation](../json-schema-spec/value-constraints.md#standalone-value-constraint-artifacts).

## Artifact Structure

A standalone value constraint opens with `type: value-constraint` and the standard schema
artifact metadata (`name`, optional `description`, `identifier`, `language`, `prefLabel`,
`altLabels`, versioning, provenance, `annotations`, and `extensions`), followed by `datatype`
and the rules for that datatype family.

- **`id`** — when assigned, must be an absolute `http` or `https` IRI whose path ends in
  `/value-constraints/<id>` with no query or fragment (omitted in minimal YAML before
  repository assignment).
- **`version` and `status`** — when omitted on a standalone YAML document, readers default to
  `0.0.1` and `draft`.
- **`annotations`** — optional named literal (`value`) or IRI (`id`) annotations, as on other
  schema artifacts (see [Annotations](annotations.md)).
- **`extensions`** — standalone value constraints permit custom JSON-LD namespace prefixes in
  `extensions.prefixes` (with `properties: {}`), but no top-level extension properties.

| Datatype family | `datatype` value | Rule keys |
| --- | --- | --- |
| Text | `xsd:string` | `minLength`, `maxLength`, `regex` |
| Numeric | `xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, `xsd:double` | `unit`, `minValue`, `maxValue`, `decimalPlaces` |
| Temporal | `xsd:date`, `xsd:time`, `xsd:dateTime` | `granularity`, `timezoneEnabled` |
| Duration | `xsd:duration` | `minValue`, `maxValue`, `coarsestGranularity`, `finestGranularity` |
| Boolean | `xsd:boolean` | *(none beyond `datatype`)* |
| Controlled term | `iri` | `values`, optional `exclude`, optional `includeInactive` |

Field-local settings — `required`, `recommended`, `multiple`, `minItems`, `maxItems`, `default`,
`configuration`, `actions`, `literals`, and presentation keys (`hidden`, `continuePreviousLine`,
`valueRecommendation`, `inputTimeFormat`) — do not belong on a standalone value constraint;
each bound field states them for its own placement. Readers also reject field-side grouped keys
(`numberType`, `unitOfMeasure`, `decimalPlace`, `temporalType`, `temporalGranularity`,
`booleanType`, `durationType`, `ontologies`, `classes`, `branches`, `valueSets`) and
experimental aliases (`value-domain`, `valueDomain`, `constraintIri`, `constraintId`).

### Text, Numeric, Temporal, Duration, and Boolean Definitions

Each literal datatype family enforces the same validation rules as the matching inline field
type:

- **Text (`xsd:string`)** — `minLength` and `maxLength` are nonnegative integers measured in
  Unicode code points with `minLength` ≤ `maxLength`. `regex` is a nonempty regular-expression
  pattern validated for syntax and safe evaluation.
- **Numeric** — `minValue` and `maxValue` are finite inclusive bounds with `minValue` ≤
  `maxValue` that fit the chosen `datatype` and `decimalPlaces`. `decimalPlaces` is a
  nonnegative integer and must be omitted or `0` for integer datatypes (`xsd:byte`, `xsd:short`,
  `xsd:int`, `xsd:long`). `unit` is a nonempty display string kept separate from numeric values.
- **Temporal (`xsd:date`, `xsd:time`, `xsd:dateTime`)** — `datatype` is case-sensitive. When
  `granularity` is stated, it must match `datatype` (`xsd:date`: `year`, `month`, `day`;
  `xsd:time`: `hour`, `minute`, `second`, `decimalSecond`; `xsd:dateTime`: `day`, `hour`,
  `minute`, `second`, `decimalSecond`). `timezoneEnabled` (boolean) is **required** whenever
  `granularity` is clock-bearing (`hour` through `decimalSecond`) and **forbidden** at `year`,
  `month`, or `day` precision or when `granularity` is omitted. Readers accept `inputTimeZone`
  as a YAML alias for `timezoneEnabled` on a clock-bearing definition with explicit
  `granularity` (conflicting values are rejected). Legacy datatype-only temporal definitions
  omit both `granularity` and `timezoneEnabled`, leaving precision and timezone on each bound
  field; definitions that state `granularity` own precision and timezone rules while leaving
  `inputTimeFormat` (`12h` or `24h`) on the bound field.
- **Duration (`xsd:duration`)** — readers also accept the full XSD IRI
  `http://www.w3.org/2001/XMLSchema#duration`. `coarsestGranularity` and `finestGranularity`
  pick endpoints from `year`, `month`, `day`, `hour`, `minute`, `second`, and `decimalSecond`
  with coarsest ≥ finest in unit size (omit either to leave that end unrestricted). `minValue`
  and `maxValue` are valid XSD 1.1 duration literals that must be comparable (`minValue` ≤
  `maxValue`; month/year durations and day/time durations cannot be compared directly because a
  calendar month has no fixed length in days).
- **Boolean (`xsd:boolean`)** — readers also accept the full XSD IRI
  `http://www.w3.org/2001/XMLSchema#boolean`. No additional rule keys are permitted; defaults
  are set on each bound field.

```yaml
# Text constraint with length and regular-expression bounds
type: value-constraint
name: "Specimen code"
description: "Uppercase specimen accession code."
id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000010"
status: published
version: 1.0.0
modelVersion: 1.7.0
datatype: xsd:string
minLength: 5
maxLength: 16
regex: "^SP-[A-Z0-9]+$"
```

```yaml
# Numeric constraint
type: value-constraint
name: "Body temperature (Celsius)"
description: "Human body temperature measured in degrees Celsius."
id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000011"
status: published
version: 1.0.0
modelVersion: 1.7.0
datatype: xsd:decimal
unit: "degC"
minValue: 30
maxValue: 45
decimalPlaces: 1
```

```yaml
# Temporal constraint
type: value-constraint
name: "Collection timestamp"
description: "Date and time to minute precision with timezone."
id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000012"
status: published
version: 1.0.0
modelVersion: 1.7.0
datatype: xsd:dateTime
granularity: minute
timezoneEnabled: true
```

```yaml
# Duration constraint
type: value-constraint
name: "Elapsed hours and minutes"
description: "Time spent on a procedure."
id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000042"
status: published
version: 1.2.2
modelVersion: 1.7.0
datatype: xsd:duration
minValue: "PT0S"
coarsestGranularity: hour
finestGranularity: minute
```

```yaml
# Boolean constraint
type: value-constraint
name: "Binary observation"
description: "Records whether a stated condition holds."
id: "https://repo.metadatacenter.org/value-constraints/50000000-0000-4000-8000-000000000042"
status: published
version: 1.0.0
modelVersion: 1.7.0
datatype: xsd:boolean
```

### Controlled-Term (Coded) Definitions and Composition

A controlled-term value constraint sets `datatype: iri` and declares a nonempty `values`
sequence of unique operands. The admitted terms are the **union** of everything `values` admits,
minus the **union** of everything the optional top-level `exclude` sequence admits.

| Key | Value | Presence | Meaning |
| --- | --- | --- | --- |
| `values` | nonempty sequence of unique coded operands | required | Operands whose union forms the base admitted set. |
| `exclude` | nonempty sequence of unique coded operands | optional | Operands subtracted from the entire admitted set. Omit when empty. |
| `includeInactive` | boolean | optional | When `true`, admits terms marked obsolete or retired by their source. Defaults to `false`, omitted when `false`, and forbidden on non-`iri` datatypes. |

Each operand in `values` or `exclude` has one of five `type` values:

| Entry `type` | Keys | Meaning |
| --- | --- | --- |
| `ontology` | `sourceAcronym`, `sourceName`, optional `sourceUri`, `sourceIri`, `sourceSystem`, `version`, `links`, `termCount` | All terms in a vocabulary. `sourceUri` is optional and never derived automatically. |
| `branch` | `sourceAcronym`, `sourceName`, `termBaseIri`, `termBaseLabel`, `termMaxDepth` (`>= 0`, `0` = unlimited), optional `operator`, `sourceIri`, `sourceSystem`, `version`, `links` | Terms in an ontology branch. `operator` is `"is-a"` *(default: root and descendants)*, `"descendant-of"` *(descendants without root)*, or `"descendant-leaf"` *(leaf descendants with no children)*; valid only on `branch`. |
| `class` | `sourceAcronym`, `termIri`, `termType` (`class` or `value`), `termLabel`, optional `termDisplayLabel`, `sourceIri`, `sourceSystem`, `version`, `links` | A single enumerated term. |
| `reference` | `id`, `version` | All terms admitted by the exact published revision of another coded (`datatype: iri`) value constraint. |
| `intersection` | `of` (sequence of at least two atomic operands: `ontology`, `branch`, `class`, or `reference`) | Only terms admitted by **every** operand in `of`. Valid in both `values` and `exclude`. Intersections are one level deep and cannot nest inside another intersection. |

Additional coded-constraint rules:

- **Unified exclusions, no legacy `valueSet`:** Legacy external `valueSet` entries and
  per-ontology `exclusions` arrays are not permitted on standalone value constraints. Represent
  enumerated value-set members directly as `class` entries, and place all exclusions in the
  top-level `exclude` list.
- **Reference constraints and limits:** Every `reference` must name an absolute
  `/value-constraints/<id>` IRI and an exact non-zero published `major.minor.patch` `version`
  (`0.0.0` is invalid) of another coded (`datatype: iri`) value constraint. Self-references and
  dependency cycles are forbidden. Standalone definitions state only `type`, `id`, and
  `version` (carrying `resolved` is forbidden on standalone definitions and belongs only to
  bound field snapshots in JSON Schema). Reference chains are bounded to a maximum nesting
  depth of **32** and at most **256** distinct referenced value constraints per resolution.
- **Terminology version pins and strict freeze-on-publish:** Each `ontology`, `branch`, and
  `class` entry may omit `version` (or set `version: "latest"` — the only scalar string
  accepted) while drafting, or pin an exact snapshot with
  `version: { id, effectiveDate, declaredVersion }` (where `id` is required and nonblank).
  When a coded value constraint is **published**, CEDAR strictly freezes it atomically:
  - Every unpinned `ontology` and `branch` entry across `values`, `exclude`, and
    `intersection.of` is resolved and pinned to the active snapshot served by the terminology
    store (using one consistent release per `(sourceSystem, sourceAcronym)` across the
    document).
  - Pre-existing pins on `ontology`, `branch`, and `class` entries are verified against the
    terminology store and preserved unchanged.
  - Unpinned explicit `class` entries are preserved as-is.
  - `reference` entries already identify an immutable published revision and remain unchanged.

The following example combines an intersection of a branch and a published reference, an
individual class, an explicit branch operator, top-level exclusions (both a published reference
and a specific class), and `includeInactive: true`:

```yaml
type: value-constraint
name: "Approved epithelial cells and control"
description: "Restricts the epithelial cell branch to approved terms and excludes withdrawn terms."
id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000020"
status: published
version: 1.0.0
modelVersion: 1.7.0
datatype: iri
values:
- type: intersection
  of:
  - type: branch
    sourceSystem: "bioportal"
    sourceAcronym: "CL"
    sourceName: "Cell Ontology"
    sourceIri: "http://purl.obolibrary.org/obo/cl"
    termBaseIri: "http://purl.obolibrary.org/obo/CL_0000066"
    termBaseLabel: "epithelial cell"
    termMaxDepth: 0
    operator: "descendant-of"
    version:
      id: "a1b2c3d4e5f6"
      effectiveDate: "2026-07-01"
      declaredVersion: "2026-07-01"
  - type: reference
    id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000004"
    version: 2.0.0
- type: class
  sourceSystem: "bioportal"
  sourceAcronym: "CL"
  sourceIri: "http://purl.obolibrary.org/obo/cl"
  termIri: "http://purl.obolibrary.org/obo/CL_0000540"
  termType: class
  termLabel: "neuron"
  version:
    id: "a1b2c3d4e5f6"
    effectiveDate: "2026-07-01"
    declaredVersion: "2026-07-01"
exclude:
- type: reference
  id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000005"
  version: 1.1.0
- type: class
  sourceSystem: "bioportal"
  sourceAcronym: "CL"
  sourceIri: "http://purl.obolibrary.org/obo/cl"
  termIri: "http://purl.obolibrary.org/obo/CL_0000082"
  termType: class
  termLabel: "epithelial cell of lung"
includeInactive: true
```

## Binding a Field

Six field types can bind to a published value constraint, each matching its own datatype
family:

| Bindable YAML field type | Compatible value-constraint `datatype` |
| --- | --- |
| `text-field` | `xsd:string` |
| `numeric-field` | `xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, `xsd:double` |
| `temporal-field` | `xsd:date`, `xsd:time`, `xsd:dateTime` |
| `duration-field` | `xsd:duration` |
| `boolean-field` | `xsd:boolean` |
| `controlled-term-field` | `iri` |

Other field types — including `text-area-field`, literal choice fields, link/contact fields,
external-authority fields, attribute-value fields, and static fields — cannot bind to a
standalone value constraint.

A bound field names the target revision under `constraint` with **only** two keys: `id` (the
value constraint's `/value-constraints/<id>` IRI) and `version` (its exact non-zero published
`major.minor.patch` version). In YAML, a bound field **must omit** `datatype` and every shared
rule key (`minLength`, `maxLength`, `regex`, `unit`, `minValue`, `maxValue`, `decimalPlaces`,
`values`, `exclude`, `includeInactive`, `actions`, `coarsestGranularity`, `finestGranularity`)
— mixing inline rule keys with `constraint` is refused. The bound field keeps its own `name`,
`description`, `prefLabel`, `altLabels`, `default`, `configuration`, and presentation keys
(including `inputTimeFormat` on a temporal field, and `granularity`/`inputTimeZone` only when
bound to a legacy datatype-only temporal revision).

```yaml
type: duration-field
name: "Procedure duration"
description: "Time from the start to the end of the procedure."
modelVersion: 1.7.0
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000042"
  version: 1.2.2
```

```yaml
type: controlled-term-field
name: "Cell type"
description: "Observed epithelial cell or control."
modelVersion: 1.7.0
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000020"
  version: 1.0.0
```

```yaml
type: boolean-field
name: "Consent recorded"
description: "Was informed consent recorded for this specimen?"
modelVersion: 1.7.0
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/50000000-0000-4000-8000-000000000042"
  version: 1.0.0
default: true
```

### Resolution, Model Version, and Retention

- **Unresolved YAML vs. materialized JSON Schema:** Reading a bound field from YAML produces
  an *unresolved* binding carrying only `constraint: { id, version }`. An unresolved schema can
  be inspected and re-serialized as YAML, while converting it to JSON Schema or validating
  instances resolves the binding against the exact published revision(s) to materialize
  `_valueConstraintRef` and `_valueConstraints` — including embedded `resolved` snapshots for
  every referenced coded value constraint. See
  [Bound Fields in JSON Schema](../json-schema-spec/value-constraints.md#bound-fields).
- **Model version coupling:** Every bound field and every enclosing element or template that
  contains a binding must declare `modelVersion: 1.7.0` in full YAML; unbound sibling fields
  and elements without bindings keep `1.6.0`. Stating `1.7.0` on a field, element, or template
  that contains no bindings is rejected.
- **Pinned revisions and retention:** Creating a newer revision of a value constraint leaves
  existing bindings pinned to the version they name until an author explicitly changes the
  bound version or detaches the binding. Updating a persisted schema cannot silently drop a
  retained field's binding; detaching or rebinding requires an explicit operation.

## Minimal, Compact, and Full Forms

As with other schema artifacts (see [Minimal, Compact, and Full Serializations](minimal-and-full.md)):

- **Minimal YAML** omits `id`, `status`, `version`, `modelVersion`, `previousVersion`,
  `derivedFrom`, and repository provenance, carrying `type: value-constraint`, `name`, optional
  `description`, `datatype`, and the rules.
- **Compact YAML** retains the root `id` while omitting `status`, `version`, `modelVersion`,
  `previousVersion`, `derivedFrom`, and repository provenance.
- **Full YAML** includes all repository metadata, `modelVersion: 1.7.0`, `status`, `version`,
  `previousVersion`, `derivedFrom`, and provenance.

Semantic references — `constraint` on a bound field, `reference` entries inside `values` or
`exclude`, and terminology `version` pins — are preserved in all three forms.
