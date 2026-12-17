# Reusable Value Constraints

A value constraint defines which answers a field accepts. Several fields can use
one published revision while keeping their own names, descriptions, translations,
defaults, requiredness and cardinality. Use inline rules when the field alone
owns the rules.

## Definition

The following definition allows a nonnegative duration expressed in hours and minutes.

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

In JSON-LD the definition has `@type` equal to
`https://schema.metadatacenter.org/core/ValueConstraint`. Its metadata and
provenance surround a `_valueConstraints` object containing `datatype` and the rules.
Omit field-specific `_ui`, `properties` and `requiredValue`. Top-level `@nest`
is invalid. Additional namespace prefixes in `@context` must use absolute IRIs
and preserve the standard vocabulary.

For coded definitions, `values` accepts `ontology`, `branch` and `class` entries (a list of `class`
entries represents a value set directly; legacy external `valueSet` entries are not permitted on
standalone value constraints). Use absolute IRIs for identifiers such as `sourceUri`, `sourceIri`
and `termBaseIri`. Every whole-ontology entry in JSON must include `sourceUri`. For example, the
BioPortal ontology with acronym `CL` can omit `sourceUri` in YAML when the URI is exactly
`https://data.bioontology.org/ontologies/CL`. Keep any other URI explicit.

## Binding a Field

Use the definition's identifier and exact published version in `constraint`.
The field inherits the datatype and shared rules. Changing a definition creates
a new revision and leaves existing references pinned.

```yaml
type: duration-field
name: "Procedure duration"
description: "Time from the start to the end of the procedure."
modelVersion: 1.7.0
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000042"
  version: 1.2.2
```

The stored field includes the reference and the effective rules. In this JSON
excerpt, `durationType` comes from the definition's `datatype` and the field
supplies `requiredValue`.

```json
{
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

The server checks the effective rules against the pinned revision. An inline
field omits `_valueConstraintRef`. See [Model Version](core-structure.md#model-version)
for the effect of a binding on a parent template or element.
