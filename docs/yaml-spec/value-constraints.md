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
datatype: xsd:string
minLength: 5
maxLength: 16
regex: "^SP-[A-Z0-9]+$"
annotations:
  "https://example.org/protocol":
    id: "https://example.org/protocols/SP"
```

Standalone value constraints — and any field, element, or template that binds to one — use
`modelVersion: 1.7.0`; see [Model Version](core-structure.md#model-version).

## Structure and Metadata

A standalone value constraint opens with `type: value-constraint` and the standard schema artifact
metadata: `name`, optional `description`, `identifier`, `language`, `prefLabel`, `altLabels`,
versioning, provenance, and `annotations`. Following the metadata, `datatype` selects
one of six rule families and fixes which rule keys may appear. Write it exactly as the
[datatype table](appendices/datatypes.md) does.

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
  `/value-constraints/<id>` with no query or fragment. Each revision has an `id` of its own, so a
  new version of a constraint has a new `id`. Minimal YAML omits it before repository assignment.
- **Lifecycle defaults (`version`, `status`):** When omitted on a standalone YAML document,
  readers default to `0.0.1` and `draft`.
- Each key under [`annotations`](annotations.md) must be a
  [standalone absolute IRI](core-structure.md#standalone-absolute-iris). Its value contains either `value` for text or `id` for an
  absolute IRI, as in the protocol link above.

### What Belongs on the Field Instead

A value constraint says only *which answers are valid*, never how a particular form places,
repeats, or defaults a field. A bound field retains its own `default` and
presentation settings, including `inputTimeFormat` for a temporal field.
A parent still sets requirements, repetition and display overrides in
`configuration`. Only inline controlled-term fields can carry `actions`.
Literal option lists belong to [choice fields](field-types/index.md#literal-choices-and-defaults).

## Literal Value Constraints

Each literal family enforces the same validation rules as the corresponding inline field type.

### Text

A text constraint sets `datatype: xsd:string`, as in the **Specimen code** example above.
`minLength` and `maxLength` are nonnegative integers measured in Unicode code points, with
`minLength` ≤ `maxLength`. `regex` is a nonempty [regular expression](#regular-expressions) that the
whole value must match.

#### Regular Expressions

The same rules govern `regex` in a standalone constraint and on a
[text field](field-types/text-field.md). A pattern uses ECMAScript syntax, the regular expression
syntax of JavaScript, and is read without flags. Matching is therefore case-sensitive, and a dot
does not match a line break.

Write the pattern bare, without the slashes and flags of a JavaScript literal. In `/[a-z]{2,}/gi`
the slashes and the letters `gi` are text to match, so the pattern accepts `/abc/gi` and refuses
`abc`. The bare pattern for two or more letters in either case is `[A-Za-z]{2,}`.

The pattern must match the whole value. `[0-9]+` accepts `12` and refuses `a12`. An enclosing `^`
and `$` can be written and change nothing.

A pattern is not read in Unicode mode. A dot or a character class matches one UTF-16 code unit,
while `minLength` and `maxLength` count code points. The two counts differ only for a character above
U+FFFF, such as an emoji. The pattern `.` refuses 😀 and `..` accepts it, although it has a length
of 1. The escapes of Unicode mode, `\p{…}`, `\P{…}` and `\u{…}`, are invalid. Write the character
itself, a range such as `[À-ÿ]`, or `\u` followed by four hexadecimal digits.

Two constructs that recent JavaScript engines accept are also invalid:

- Inline flags, such as `(?i:a)`.
- A group name that two groups share, or that contains anything except ASCII letters, digits, `$`
  and `_`.

A pattern can have at most 10,000 UTF-16 code units and can nest groups at most 248 deep. CEDAR also
counts the steps that matching takes and stops after 1,000,000. A repetition inside a repetition,
such as `(a+)+b`, can pass that count on a value of 20 characters.

Readers refuse an invalid pattern and one that exceeds the length or nesting limit. They also refuse
a field whose `default` does not match its pattern or reaches the step limit. When an answer reaches
the step limit, validation reports the check as incomplete. CEDAR does not treat the answer as a
mismatch and can still save the instance, but does not report it as valid.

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

A temporal constraint has a `datatype` of `xsd:date`, `xsd:time` or `xsd:dateTime` and pairs it
with a matching `granularity`:

| `datatype` | Allowed `granularity` values |
| --- | --- |
| `xsd:date` | `year`, `month`, `day` |
| `xsd:time` | `hour`, `minute`, `second`, `fractional-second` |
| `xsd:dateTime` | `day`, `hour`, `minute`, `second`, `fractional-second` |

At clock precision (`hour` through `fractional-second`), `timezoneEnabled` (boolean) is required.
At `year`, `month`, or `day` precision — or when `granularity` is omitted — `timezoneEnabled` is
forbidden.

Datatype-only temporal definitions omit both `granularity` and `timezoneEnabled`, leaving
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

A duration constraint sets `datatype: xsd:duration`. An answer must be expressible exactly in the
units from `coarsestGranularity` to `finestGranularity`. The units are `year`, `month`, `day`,
`hour`, `minute`, `second` and `fractional-second`. The coarsest unit cannot be smaller than the
finest, and either end can be omitted to leave it unrestricted. A constraint from `hour` to
`minute` accepts `PT90M` and `P1D`, which is 24 hours, but not `PT90S`.

`minValue` and `maxValue` are XSD 1.1 duration literals, and either can be negative. The minimum
must not exceed the maximum, and the two must be comparable. A month is always shorter than 32
days, so a range from `P1M` to `P32D` is valid. A range from `P1M` to `P30D` is refused, because a
month can be shorter or longer than 30 days. The [duration field](field-types/duration-field.md)
follows the same rules.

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

A Boolean constraint sets `datatype: xsd:boolean` and takes no additional rule keys. Each bound
field sets its own default value when needed.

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

List each operand once in `values` and once in `exclude`. Readers and validation refuse a repeated
operand, including one that differs only by
[stating a default](field-types/controlled-term-field.md#repeated-entries). The members of an
`intersection` can repeat.

### Operands

Each entry in `values` or `exclude` is an **operand**, a rule that contributes a set of terms. Its
`type` selects one of five kinds.

| Entry `type` | What it contributes |
| --- | --- |
| `ontology` | Every term in a vocabulary. |
| `branch` | The terms at or below a chosen term of a vocabulary. |
| `term` | One listed answer, or one term verified against a vocabulary. |
| `reference` | Every term admitted by an exact published revision of another `datatype: iri` value constraint. |
| `intersection` | Only the terms that every member of its `of` list admits. |

The first three kinds are the entries of an inline field, with the same
[vocabulary keys](field-types/controlled-term-field.md#identifying-a-vocabulary) and the same
[rules for a single term](field-types/controlled-term-field.md#individual-terms). Beside its `type`,
each kind takes the following keys.

| Entry `type` | Key | Presence | Meaning |
| --- | --- | --- | --- |
| `ontology` | `vocabulary` | required | Identifies the ontology. |
| `ontology` | `termCount` | optional | Number of terms, as a nonnegative integer. |
| `ontology` | `links` | optional | Links to a landing page and an icon. |
| `branch` | `termBaseIri` | required | The [standalone absolute IRI](core-structure.md#standalone-absolute-iris) of the term at the root of the branch. |
| `branch` | `termBaseLabel` | required | The label of that term. |
| `branch` | `vocabulary` | required | Identifies the ontology that contains the branch. |
| `branch` | `termMaxDepth` | optional | Levels below the root, as a nonnegative integer. Omission or `0` means unlimited. |
| `branch` | `operator` | optional | The [scope of the branch](field-types/controlled-term-field.md#a-branch-of-an-ontology): `is-a`, `descendant-of` or `descendant-leaf`. |
| `branch` | `links` | optional | Links to a landing page and an icon. |
| `term` | `termIri` | required | The term's [standalone absolute IRI](core-structure.md#standalone-absolute-iris). |
| `term` | `termLabel` | required | The term's preferred label. |
| `term` | `source` | optional | Who supplied a listed answer. Refused beside `vocabulary`. |
| `term` | `vocabulary` | optional | Identifies the vocabulary in which CEDAR verifies the term. Without it, the term is a listed answer. |
| `term` | `termDisplayLabel` | optional | A label specific to this constraint. |
| `term` | `links` | optional | Links to a landing page and an icon. |
| `reference` | `id` | required | The IRI of the referenced revision. |
| `reference` | `version` | required | The version of that revision. |
| `intersection` | `of` | required | A sequence of at least two operands of the other four kinds. |

An `intersection` can appear in both `values` and `exclude`. It cannot contain another intersection.

### Composing With References

A `reference` operand pulls in another published controlled-term constraint without copying its
rules. Every reference must name an absolute `/value-constraints/<id>` IRI and an exact non-zero
published `major.minor.patch` `version` (`0.0.0` is invalid) targeting another `datatype: iri`
constraint. The `id` alone identifies the revision, and `version` must equal that revision's version.
A reader cannot compare the two without the referenced revision. Resolving the reference compares
them, and a mismatch is refused then.

A reader refuses a constraint that refers to itself, whichever version the reference names. A cycle
through other constraints is found when the references are resolved, and it is refused then.
Resolution is bounded to a maximum nesting depth of **32** and at most **256** distinct referenced
value constraints. On a standalone definition, a reference states only `type`, `id`, and `version`.

Each constraint applies its own `includeInactive` to its own rules. A referenced constraint that
leaves inactive terms out contributes none of them. One that admits them contributes them only to a
constraint that also sets `includeInactive: true`, so an inactive term passes through a reference when
both constraints allow it. In `exclude`, a reference removes only the terms that the referenced
constraint admits. An inactive term that it leaves out is therefore not removed.

### Moving an Inline Rule Into a Standalone Constraint

An inline field and a standalone constraint write the same `ontology`, `branch` and `term` entries,
but their JSON Schema stores them differently, and they remove terms in different ways. An inline
field writes one `values` list in YAML. Its JSON Schema stores three lists, one for each kind of entry,
and the JSON readers refuse a `values` or `exclude` list on a field that is not bound. An inline field
removes terms with `actions`, and the YAML readers refuse `exclude` on it. A standalone constraint
writes `values` and `exclude` as two ordered lists in both forms. Those lists can also hold references
and intersections. CEDAR keeps both ways of storing entries, so existing fields stay valid as they are.

To share an inline rule, convert each of its parts.

| Inline rule | Standalone form | Admits the same terms |
| --- | --- | --- |
| Entries in `values` | The same entries in `values`, in any order. A standalone constraint keeps the order. An inline field keeps it only among entries of one kind. | Yes. The order does not affect which terms are admitted. |
| `exclusions` on an `ontology` | A `term` entry in `exclude` for each IRI. | Only when no other entry admits those terms. `exclusions` removes a term from one ontology, and `exclude` removes it from the whole union. |
| `action: delete` | A `term` entry in `exclude` with the action's `termIri` and no `vocabulary`. Supply a `termLabel`, which an action does not store. | Yes. Both remove the term from the whole union. |
| `includeInactive` | The same key. | Yes. |

When another entry does admit an excluded term, a reference keeps the conversion exact. Publish the
ontology and its `exclude` list as a constraint of their own, with the same `includeInactive`, and add
a `reference` to it in `values`.

An inline entry without `vocabulary.version` follows the current release of its vocabulary. Publishing
the constraint [pins it](#vocabulary-pins-and-freeze-on-publish) to one release.

### Vocabulary Pins and Freeze-on-Publish

A vocabulary binding may leave `vocabulary.version` unset (or set
`vocabulary.version: "latest"`, the only scalar string accepted), or pin a snapshot explicitly with
`vocabulary.version: { id, effectiveDate, declaredVersion }` where `id` is the release's
[content hash](field-types/controlled-term-field.md#pinning-a-version) and is required.

Vocabularies evolve over time, so publishing a controlled-term value constraint freezes it
atomically to keep its admitted terms reproducible:

- Every unpinned `ontology` and `branch` across `values`, `exclude`, and `intersection.of` is
  resolved and pinned to the active snapshot in CEDAR's terminology store, using one consistent
  release per `(vocabulary.system, vocabulary.acronym)` across the document.
- Pre-existing pins on `ontology`, `branch`, and `term` entries are verified against the
  terminology store and preserved unchanged.
- Unpinned explicit `term` entries are preserved as-is.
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
        termBaseIri: "http://purl.obolibrary.org/obo/CL_0000066"
        termBaseLabel: "epithelial cell"
        vocabulary:
          acronym: "CL"
          system: "bioportal"
          name: "Cell Ontology"
          iri: "http://purl.obolibrary.org/obo/cl"
          version:
            id: "a3886e618ec1a8e1671e26e05e0854e36b4ff0de08633cd497df0fe6909e8aee"
            effectiveDate: "2026-07-01"
            declaredVersion: "2026-07-01"
        termMaxDepth: 0
        operator: descendant-of
      - type: reference
        id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000004"
        version: 2.0.0
  - type: term
    termIri: "http://purl.obolibrary.org/obo/CL_0000540"
    termLabel: "neuron"
    vocabulary:
      acronym: "CL"
      system: "bioportal"
      iri: "http://purl.obolibrary.org/obo/cl"
      version:
        id: "a3886e618ec1a8e1671e26e05e0854e36b4ff0de08633cd497df0fe6909e8aee"
        effectiveDate: "2026-07-01"
        declaredVersion: "2026-07-01"
exclude:
  - type: reference
    id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000005"
    version: 1.1.0
  - type: term
    termIri: "http://purl.obolibrary.org/obo/CL_0000082"
    termLabel: "epithelial cell of lung"
    vocabulary:
      acronym: "CL"
      system: "bioportal"
      iri: "http://purl.obolibrary.org/obo/cl"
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
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000020"
  version: 1.0.0
modelVersion: 1.7.0
```

Literal fields bind in the same way and still own field-local settings such as `default`:

```yaml
type: duration-field
name: "Procedure duration"
description: "Time from the start to the end of the procedure."
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000042"
  version: 1.2.2
modelVersion: 1.7.0
```

```yaml
type: boolean-field
name: "Consent recorded"
description: "Was informed consent recorded for this specimen?"
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/50000000-0000-4000-8000-000000000042"
  version: 1.0.0
modelVersion: 1.7.0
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
  version. The `id` identifies one revision, and `version` must equal that revision's version. A
  mismatch is refused when the binding is resolved.
- **No inline rule mixing:** A bound field must omit `datatype` and every shared rule key
  (`minLength`, `maxLength`, `regex`, `unit`, `minValue`, `maxValue`, `decimalPlaces`, `values`,
  `exclude`, `includeInactive`, `actions`, `coarsestGranularity`, `finestGranularity`). Mixing
  inline rules with `constraint` is refused.
- **Temporal fields** keep `inputTimeFormat` on the field. Specify `granularity` and
  `timezoneEnabled` on the field only when the constraint defines just the datatype.

### A Reading and Its Timestamp

This element uses the [temperature](#numeric) and [timestamp](#temporal)
constraints above. The numeric field inherits the unit and range. The time
field inherits minute precision and the timezone rule, but chooses how to
display the clock.

```yaml
type: element
name: "Temperature reading"
modelVersion: 1.7.0
children:
  - key: "temperature"
    type: numeric-field
    name: "Body temperature"
    constraint:
      id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000011"
      version: 1.0.0
    modelVersion: 1.7.0
    configuration:
      propertyIri: "https://example.org/temperature"
  - key: "observed-at"
    type: temporal-field
    name: "Time of observation"
    constraint:
      id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000012"
      version: 1.0.0
    modelVersion: 1.7.0
    inputTimeFormat: 24h
    configuration:
      propertyIri: "https://example.org/observedAt"
```

### A Binding Inside a Template

Here the specimen code field refers to the published text constraint at
the start of this page. The template and that field use `1.7.0`. The
independent notes field still uses `1.6.0`. Both children have a property
binding because this is a full schema.

```yaml
type: template
name: "Specimen registration"
modelVersion: 1.7.0
children:
  - key: "code"
    type: text-field
    name: "Specimen code"
    constraint:
      id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000010"
      version: 1.0.0
    modelVersion: 1.7.0
    configuration:
      required: true
      propertyIri: "https://example.org/specimenCode"
  - key: "notes"
    type: text-area-field
    name: "Notes"
    modelVersion: 1.6.0
    configuration:
      propertyIri: "https://example.org/notes"
```

### Resolution, Model Version, and Retention

**Unresolved bindings and validation.** Reading a bound field from YAML produces an
*unresolved* binding holding only `constraint: { id, version }`. You can inspect that model and
write it back to YAML without contacting a repository. When validating instances or resolving
constraints at runtime, CEDAR resolves each binding against the exact published revision named by
`id` and `version`, along with any referenced controlled-term constraints.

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
| Compact | Same as minimal, plus the root `id`. Reading it back in [compact mode](minimal-and-full.md#compact-mode) supplies `status: draft` and `version: 0.0.1`. |
| Full | `modelVersion: 1.7.0` and all assigned metadata. History links and provenance appear when available. |

Semantic references — `constraint` on a bound field, `reference` entries inside `values` or
`exclude`, and terminology `vocabulary.version` pins — are preserved in all three forms.
