# Reusable Value Constraints

A value constraint defines which answers a field accepts as a standalone, versioned artifact
(`type: value-constraint`). Several fields across different templates can bind to one published
revision while keeping their own names, descriptions, translations, defaults, requiredness, and
cardinality. Use inline rules when a single field owns the rules on its own.

Standalone value constraints and any field, element, or template that carries a binding use
`modelVersion: 1.7.0`. See [Model Version](core-structure.md#model-version) and the
corresponding [JSON-LD representation](../json-schema-spec/value-constraints.md#standalone-value-constraint-artifacts).

## Artifact Structure

A standalone value constraint opens with `type: value-constraint` and the standard schema
artifact metadata (`name`, optional `description`, `identifier`, `language`, `prefLabel`,
`altLabels`, versioning, provenance, `annotations`, and `extensions`), followed by `datatype`
and the rules for that datatype family.

| Datatype family | `datatype` value | Rule keys |
| --- | --- | --- |
| Text | `xsd:string` | `minLength`, `maxLength`, `regex` |
| Numeric | `xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, `xsd:double` | `unit`, `minValue`, `maxValue`, `decimalPlaces` |
| Temporal | `xsd:date`, `xsd:time`, `xsd:dateTime` | `granularity`, `timezoneEnabled` |
| Duration | `xsd:duration` | `minValue`, `maxValue`, `coarsestGranularity`, `finestGranularity` |
| Boolean | `xsd:boolean` | *(none beyond `datatype`)* |
| Controlled term | `iri` | `values`, optional `exclude`, optional `includeInactive` |

Field-local settings — `required`, `recommended`, `multiple`, `default`, `actions`, and
presentation keys — do not belong on a standalone value constraint; each bound field states
them for its own placement.

### Text, Numeric, Temporal, Duration, and Boolean Definitions

Each literal datatype family uses the same rule keys as the matching inline field type:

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

A controlled-term value constraint sets `datatype: iri` and declares a nonempty `values` list.
The admitted terms are the **union** of everything `values` admits, minus the union of
everything the optional top-level `exclude` list admits.

| Key | Value | Presence | Meaning |
| --- | --- | --- | --- |
| `values` | sequence of coded entries | required | Entries whose union forms the base admitted set. |
| `exclude` | sequence of coded entries | optional | Entries removed from the admitted set. Omit when empty. |
| `includeInactive` | boolean | optional | When `true`, admits terms marked obsolete or retired by their source. Defaults to `false` and is omitted when `false`. |

Each entry in `values` or `exclude` has one of five `type` values:

| Entry `type` | Keys | Meaning |
| --- | --- | --- |
| `ontology` | `sourceAcronym`, `sourceName`, optional `sourceUri`, `sourceIri`, `sourceSystem`, `version`, `links`, `termCount` | All terms in a vocabulary. `sourceUri` is optional and never derived automatically. |
| `branch` | `sourceAcronym`, `sourceName`, `termBaseIri`, `termBaseLabel`, `termMaxDepth`, optional `operator`, `sourceIri`, `sourceSystem`, `version`, `links` | Terms in an ontology branch. `operator` is `"is-a"` *(default: root and descendants)*, `"descendant-of"` *(descendants without root)*, or `"descendant-leaf"` *(leaf descendants with no children)*. |
| `class` | `sourceAcronym`, `termIri`, `termType` (`class` or `value`), `termLabel`, optional `termDisplayLabel`, `sourceIri`, `sourceSystem`, `version`, `links` | A single enumerated term. |
| `reference` | `id`, `version` | All terms admitted by the exact published revision of another coded (`datatype: iri`) value constraint. |
| `intersection` | `of` (sequence of at least two atomic entries: `ontology`, `branch`, `class`, or `reference`) | Only terms admitted by **every** operand in `of`. Intersections do not nest inside another intersection. |

Legacy external `valueSet` entries and per-ontology `exclusions` arrays are not permitted on
standalone value constraints. Represent an enumerated value set directly as `class` entries,
and put all exclusions in the top-level `exclude` list.

Every `ontology`, `branch`, and `class` entry may omit `version` (or set `version: "latest"`)
to track the active release while drafting, or pin an exact terminology snapshot with
`version: { id, effectiveDate, declaredVersion }`. Publishing a value constraint freezes any
unpinned terminology entries to the active snapshot served by the terminology store.

The following example combines an intersection of a branch and a published reference, an
individual class, an explicit branch operator, a top-level exclusion, and inactive-term
handling:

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
```

## Binding a Field

Any compatible field (`text-field`, `text-area-field`, `numeric-field`, `temporal-field`,
`duration-field`, `boolean-field`, or `controlled-term-field`) binds to a published value
constraint by naming its `id` and exact published `version` under `constraint`. In YAML, the
bound field omits the shared `datatype` and rules it inherits from the definition, while
keeping its own name, description, `default`, and `configuration`:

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

Creating a newer revision of a value constraint leaves existing field bindings pinned to the
version they name until an author explicitly changes the bound version or detaches the binding.
When stored or rendered in JSON Schema, a bound field records `_valueConstraintRef` alongside
its materialized effective `_valueConstraints` snapshot — including resolved snapshots for any
referenced coded value constraints — so templates remain self-contained for validation and
metadata entry. See [Bound Fields in JSON Schema](../json-schema-spec/value-constraints.md#bound-fields).

## Minimal, Compact, and Full Forms

As with other schema artifacts (see [Minimal, Compact, and Full Serializations](minimal-and-full.md)):

- **Minimal YAML** omits `id`, `status`, `version`, `modelVersion`, `previousVersion`, and
  repository provenance, carrying `type: value-constraint`, `name`, optional `description`,
  `datatype`, and the rules.
- **Compact YAML** retains the root `id` while omitting `status`, `version`, `modelVersion`,
  `previousVersion`, and repository provenance.
- **Full YAML** includes all repository metadata, `modelVersion: 1.7.0`, `status`, `version`,
  `previousVersion`, and provenance.

Semantic references — `constraint` on a bound field, `reference` entries inside `values` or
`exclude`, and terminology `version` pins — are preserved in all three forms.
