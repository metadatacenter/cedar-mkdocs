# Reusable Value Constraints

A standalone value constraint (`type: value-constraint`) captures a field's answer rules as its
own versioned artifact. Multiple fields across different templates can bind to the same published
revision while each field keeps its own name, description, labels, default value, requiredness,
and repetition. Use inline rules when a rule belongs only to a single field.

This published text constraint defines a lab's accession code format. An annotation
links the constraint to the protocol that specifies the format.

```yaml
type: value-constraint
name: "Specimen code"
description: "Uppercase specimen accession code."
id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000010"
status: published
version: 1.0.0
modelVersion: 1.7.0
annotations:
  "https://example.org/protocol":
    id: "https://example.org/protocols/SP"
datatype: xsd:string
minLength: 5
maxLength: 16
regex: "^SP-[A-Z0-9]+$"
```

Standalone value constraints — and any field, element, or template that binds to one — use
`modelVersion: 1.7.0`. See [Model Version](core-structure.md#model-version) and the matching
[JSON-LD representation](../json-schema-spec/value-constraints.md#standalone-value-constraint-artifacts).

## Structure and Metadata

A standalone value constraint opens with `type: value-constraint` and the standard schema artifact
metadata: `name`, optional `description`, `identifier`, `language`, `prefLabel`, `altLabels`,
versioning, provenance, and `annotations`. Following the metadata, `datatype` selects
one of six rule families and fixes which rule keys may appear:

| Datatype family | `datatype` value | Rule keys |
| --- | --- | --- |
| Text | `xsd:string` | `minLength`, `maxLength`, `regex` |
| Numeric | `xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, `xsd:double` | `unit`, `minValue`, `maxValue`, `decimalPlaces` |
| Temporal | `xsd:date`, `xsd:time`, `xsd:dateTime` | `granularity`, `timezoneEnabled` |
| Duration | `xsd:duration` | `minValue`, `maxValue`, `coarsestGranularity`, `finestGranularity` |
| Boolean | `xsd:boolean` | *(none beyond `datatype`)* |
| Controlled term | `iri` | `values`, optional `exclude`, optional `includeInactive` |

A few envelope rules distinguish value constraints from templates, elements, and fields:

- **Identity (`id`):** When assigned, `id` must be an absolute `http` or `https` IRI ending in
  `/value-constraints/<id>` with no query or fragment. Minimal YAML omits it before repository
  assignment.
- **Lifecycle defaults (`version`, `status`):** When omitted on a standalone YAML document,
  readers default to `0.0.1` and `draft`.
- Each key under [`annotations`](annotations.md) must be a standalone absolute IRI
  accepted by CEDAR. Its value contains either `value` for text or `id` for an
  absolute IRI, as in the protocol link above.

### What Belongs on the Field Instead

A value constraint says only *which answers are valid*, never how a particular form places,
repeats, or defaults a field. Field-local settings stay on each bound field: `required`,
`recommended`, `multiple`, `minItems`, `maxItems`, `default`, `configuration`, `actions`,
`literals`, and presentation keys (`hidden`, `continuePreviousLine`, `inputTimeFormat`).

Readers also reject field-side JSON names (`numberType`, `unitOfMeasure`, `decimalPlace`,
`temporalType`, `temporalGranularity`, `booleanType`, `durationType`, `ontologies`, `classes`,
`branches`, `valueSets`) and unsupported aliases (`value-domain`, `valueDomain`, `constraintIri`,
`constraintId`).

## Literal Value Constraints

Each literal family enforces the same validation rules as the corresponding inline field type.

### Text

A text constraint sets `datatype: xsd:string`, as in the **Specimen code** example above.
`minLength` and `maxLength` are nonnegative integers measured in Unicode code points, with
`minLength` ≤ `maxLength`. `regex` is a nonempty regular expression checked for valid syntax and
safe evaluation.

### Numeric

A numeric constraint picks one of the seven XSD numeric datatypes (`xsd:decimal`, `xsd:int`,
`xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, or `xsd:double`). `minValue` and `maxValue` are
finite inclusive bounds (`minValue` ≤ `maxValue`) that fit the chosen datatype and precision.
`decimalPlaces` is a nonnegative integer and must be omitted or `0` for integer datatypes
(`xsd:byte`, `xsd:short`, `xsd:int`, `xsd:long`). `unit` is a nonempty display string kept
separate from numeric values.

```yaml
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

### Temporal

A temporal constraint chooses a case-sensitive `datatype` — `xsd:date`, `xsd:time`, or
`xsd:dateTime` — and pairs it with a matching `granularity`:

| `datatype` | Allowed `granularity` values |
| --- | --- |
| `xsd:date` | `year`, `month`, `day` |
| `xsd:time` | `hour`, `minute`, `second`, `decimalSecond` |
| `xsd:dateTime` | `day`, `hour`, `minute`, `second`, `decimalSecond` |

At clock precision (`hour` through `decimalSecond`), `timezoneEnabled` (boolean) is required;
readers also accept `inputTimeZone` as a YAML alias when `granularity` is explicit, rejecting
conflicting values. At `year`, `month`, or `day` precision — or when `granularity` is omitted —
`timezoneEnabled` is forbidden.

Legacy datatype-only temporal definitions omit both `granularity` and `timezoneEnabled`, leaving
precision and timezone to each bound field. When a constraint states `granularity`, it owns
precision and timezone while leaving `inputTimeFormat` (`12h` or `24h`) on the bound field.

```yaml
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

### Duration

A duration constraint sets `datatype: xsd:duration` (the full IRI
`http://www.w3.org/2001/XMLSchema#duration` is also accepted). `coarsestGranularity` and
`finestGranularity` restrict which units may appear, chosen from `year`, `month`, `day`, `hour`,
`minute`, `second`, and `decimalSecond` with coarsest ≥ finest in unit size; omit either end to
leave it unrestricted.

`minValue` and `maxValue` are valid XSD 1.1 duration literals with `minValue` ≤ `maxValue`. Both
bounds must be comparable: a calendar month has no fixed length in days, so month/year durations
cannot be compared directly against day/time durations.

```yaml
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

### Boolean

A Boolean constraint sets `datatype: xsd:boolean` (or
`http://www.w3.org/2001/XMLSchema#boolean`) and takes no additional rule keys. Each bound field
sets its own default value when needed.

```yaml
type: value-constraint
name: "Binary observation"
description: "Records whether a stated condition holds."
id: "https://repo.metadatacenter.org/value-constraints/50000000-0000-4000-8000-000000000042"
status: published
version: 1.0.0
modelVersion: 1.7.0
datatype: xsd:boolean
```

## Controlled-Term Constraints

A controlled-term value constraint sets `datatype: iri` and builds a set of permitted terms from
`values` and an optional `exclude` list. Its membership rule is straightforward: the admitted terms
are the **union** of everything `values` admits, minus the **union** of everything `exclude`
admits.

| Key | Value | Presence | Meaning |
| --- | --- | --- | --- |
| `values` | nonempty sequence of unique operands | required | Operands whose union forms the base admitted set. |
| `exclude` | nonempty sequence of unique operands | optional | Operands subtracted from the admitted set. Omit when empty. |
| `includeInactive` | boolean | optional | When `true`, admits terms marked obsolete or retired by their source. Defaults to `false`, omitted when `false`, and forbidden on non-`iri` datatypes. |

### Operands

Each entry in `values` or `exclude` selects one of five operand kinds via `type`:

| Entry `type` | Keys | What it contributes |
| --- | --- | --- |
| `ontology` | `sourceAcronym`, `sourceName`, optional `sourceUri`, `sourceIri`, `sourceSystem`, `version`, `links`, `termCount` | Every term in a vocabulary. `sourceUri` is optional and never derived automatically. |
| `branch` | `sourceAcronym`, `sourceName`, `termBaseIri`, `termBaseLabel`, `termMaxDepth` (`>= 0`, `0` = unlimited), optional `operator`, `sourceIri`, `sourceSystem`, `version`, `links` | Terms in an ontology branch. `operator` (valid only on `branch`) selects `"is-a"` *(default: root and descendants)*, `"descendant-of"` *(descendants without root)*, or `"descendant-leaf"` *(leaf descendants with no children)*. |
| `class` | `sourceAcronym`, `termIri`, `termType` (`class` or `value`), `termLabel`, optional `termDisplayLabel`, `sourceIri`, `sourceSystem`, `version`, `links` | One explicitly named term. |
| `reference` | `id`, `version` | Every term admitted by an exact published revision of another `datatype: iri` value constraint. |
| `intersection` | `of` (sequence of at least two atomic operands: `ontology`, `branch`, `class`, or `reference`) | Only terms admitted by **every** member of `of`. Valid in both `values` and `exclude`; intersections are one level deep and cannot nest. |

Unlike inline [controlled-term fields](field-types/controlled-term-field.md), standalone value
constraints do not accept legacy `valueSet` entries or per-ontology `exclusions` arrays. Represent
enumerated value-set members directly as `class` entries, and place every exclusion in the
top-level `exclude` sequence.

### Composing With References

A `reference` operand pulls in another published controlled-term constraint without copying its
rules. Every reference must name an absolute `/value-constraints/<id>` IRI and an exact non-zero
published `major.minor.patch` `version` (`0.0.0` is invalid) targeting another `datatype: iri`
constraint.

Self-references and dependency cycles are forbidden. Resolution is bounded to a maximum nesting
depth of **32** and at most **256** distinct referenced value constraints. On a standalone
definition, a reference states only `type`, `id`, and `version` — embedded `resolved` snapshots
belong only inside materialized JSON Schema bound fields.

### Vocabulary Pins and Freeze-on-Publish

While drafting, any `ontology`, `branch`, or `class` operand may leave `version` unset (or set
`version: "latest"`, the only scalar string accepted), or pin a snapshot explicitly with
`version: { id, effectiveDate, declaredVersion }` where `id` is required and nonblank.

Vocabularies evolve over time, so publishing a controlled-term value constraint freezes it
atomically to keep its admitted terms reproducible:

- Every unpinned `ontology` and `branch` across `values`, `exclude`, and `intersection.of` is
  resolved and pinned to the active snapshot in CEDAR's terminology store, using one consistent
  release per `(sourceSystem, sourceAcronym)` across the document.
- Pre-existing pins on `ontology`, `branch`, and `class` entries are verified against the
  terminology store and preserved unchanged.
- Unpinned explicit `class` entries are preserved as-is.
- `reference` entries already identify an immutable published revision and remain unchanged.

### Complete Controlled-Term Example

This published constraint intersects a pinned Cell Ontology branch (`descendant-of`) with a
referenced value constraint, adds an explicit `neuron` class, subtracts both a referenced
exclusion list and a single class, and enables `includeInactive`:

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

In YAML, binding a field to a published value constraint is concise: replace `datatype` and any
inline rules with a `constraint` block naming the target `id` and published `version`. The field
keeps everything specific to its own role in the template — its `name`, `description`, `prefLabel`,
`altLabels`, `default`, `configuration`, and presentation keys.

Here a controlled-term field binds to version `1.0.0` of the **Approved epithelial cells and
control** constraint above:

```yaml
type: controlled-term-field
name: "Cell type"
description: "Observed epithelial cell or control."
modelVersion: 1.7.0
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000020"
  version: 1.0.0
```

Literal fields bind in the same way and still own field-local settings such as `default`:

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
type: boolean-field
name: "Consent recorded"
description: "Was informed consent recorded for this specimen?"
modelVersion: 1.7.0
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/50000000-0000-4000-8000-000000000042"
  version: 1.0.0
default: true
```

Six field types support bindings, each matching its own datatype family:

| Bindable YAML field type | Compatible value-constraint `datatype` |
| --- | --- |
| `text-field` | `xsd:string` |
| `numeric-field` | `xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, `xsd:double` |
| `temporal-field` | `xsd:date`, `xsd:time`, `xsd:dateTime` |
| `duration-field` | `xsd:duration` |
| `boolean-field` | `xsd:boolean` |
| `controlled-term-field` | `iri` |

Other field types — `text-area-field`, literal choice fields, link and contact fields,
external-authority fields, attribute-value fields, and static fields — cannot bind to a
standalone value constraint.

A bound field follows three strict authoring rules:

- **`constraint` takes only `id` and `version`:** `id` is the constraint's
  `/value-constraints/<id>` IRI, and `version` is its exact non-zero published `major.minor.patch`
  version.
- **No inline rule mixing:** A bound field must omit `datatype` and every shared rule key
  (`minLength`, `maxLength`, `regex`, `unit`, `minValue`, `maxValue`, `decimalPlaces`, `values`,
  `exclude`, `includeInactive`, `actions`, `coarsestGranularity`, `finestGranularity`). Mixing
  inline rules with `constraint` is refused.
- **Temporal presentation vs. legacy rules:** On a bound temporal field, `inputTimeFormat` stays
  on the field; `granularity` and `inputTimeZone` appear on the field only when bound to a legacy
  datatype-only temporal revision.

### Resolution, Model Version, and Retention

**Unresolved YAML vs. materialized JSON Schema.** Reading a bound field from YAML produces an
*unresolved* binding holding only `constraint: { id, version }`. You can inspect that model and
write it back to YAML without contacting a repository. Converting the schema to JSON Schema or
validating instances resolves each binding against the exact published revision(s) to materialize
`_valueConstraintRef`, `_valueConstraints`, and embedded `resolved` snapshots for every referenced
controlled-term constraint. See
[Bound Fields in JSON Schema](../json-schema-spec/value-constraints.md#bound-fields).

**Model version (`1.7.0`).** Every bound field — and every enclosing element or template that
contains one — declares `modelVersion: 1.7.0` in full YAML. Unbound sibling fields and elements
without bindings stay at `1.6.0`, and declaring `1.7.0` on a field, element, or template with no
bindings is rejected.

**Pinned revisions and retention.** Publishing a newer version of a value constraint leaves
existing bindings pinned to the version they name until an author explicitly upgrades or detaches
them. Updating a persisted schema cannot silently strip a retained field's binding; detaching or
rebinding requires an explicit operation.

## Minimal, Compact, and Full Forms

Standalone value constraints follow the same three serialization levels as other schema artifacts
(see [Minimal, Compact, and Full Serializations](minimal-and-full.md)):

| Form | What it includes |
| --- | --- |
| Minimal | `type: value-constraint`, `name`, optional `description`, `datatype`, and the rules; omits `id`, `status`, `version`, `modelVersion`, `previousVersion`, `derivedFrom`, and provenance. |
| Compact | Same as minimal, plus the root `id`. |
| Full | All repository metadata, `modelVersion: 1.7.0`, `status`, `version`, `previousVersion`, `derivedFrom`, and provenance. |

Semantic references — `constraint` on a bound field, `reference` entries inside `values` or
`exclude`, and terminology `version` pins — are preserved in all three forms.
