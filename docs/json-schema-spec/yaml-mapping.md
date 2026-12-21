# YAML and JSON Schema Mapping

Use this reference to read the same CEDAR artifact in [YAML](../yaml-spec/index.md)
and [JSON Schema](index.md). In a definition, `type` in YAML identifies the artifact
or field kind. JSON uses `@type` for the schema artifact, `_ui.inputType` for the
control, and JSON Schema `type` for the shape of the data it accepts.

## Controlled Terms

A [YAML controlled-term field](../yaml-spec/field-types/controlled-term-field.md)
has `datatype: iri`. In [JSON](controlled-terms.md) it uses `textfield` with
an IRI value schema. Each `values` entry goes into one of four arrays in
`_valueConstraints`. Read the keys in each row from left to right in matching order.

| YAML `values` entry | YAML keys | JSON array and keys |
| --- | --- | --- |
| `type: ontology` | `sourceAcronym`, `sourceName`, `sourceUri`, `termCount` | `ontologies` → `acronym`, `name`, `uri`, `numTerms` |
| `type: branch` | `sourceAcronym`, `sourceName`, `termBaseIri`, `termBaseLabel`, `termMaxDepth`, `operator` | `branches` → `acronym`, `source`, `uri`, `name`, `maxDepth`, `operator` |
| `type: class` | `sourceAcronym`, `termIri`, `termLabel`, `termDisplayLabel`, `termType` | `classes` → `source`, `uri`, `prefLabel`, `label`, `type` |
| `type: valueSet` | `sourceAcronym`, `termBaseIri`, `termBaseLabel`, `termCount` | `valueSets` → `vsCollection`, `uri`, `name`, `numTerms` |

* An ontology's service address (`sourceUri` in YAML, `uri` in JSON) is optional in both
  formats and is never derived from the acronym. A missing YAML branch depth becomes
  `maxDepth: 0`, and an omitted `operator` defaults to `"is-a"`.
* A single member uses `type: class` in YAML whether it comes from an ontology
  (`termType: class` → `OntologyClass`) or a value set (`termType: value` → `Value`).
  The JSON display `label` defaults to the preferred label during conversion from YAML.
* In **every source entry**, `sourceIri` maps to `iri`, the vocabulary's identity.
  Both forms keep `sourceSystem`, `version` (`id`, `effectiveDate`, `declaredVersion`)
  and `links` (`landingPage`, `icon`) on that entry.
* At the field or value-constraint level, `includeInactive` uses the same key in both YAML
  and JSON (`_valueConstraints.includeInactive`).

### Actions, Defaults, and Answers

Compare the same exclusion in [YAML](../yaml-spec/field-types/controlled-term-field.md#actions)
and [JSON](controlled-terms.md#actions). Each action names an individual IRI,
even when the field draws from a whole ontology or value set.

| Purpose | YAML | JSON |
| --- | --- | --- |
| Combined result list | Field's `actions` | `_valueConstraints.actions` |
| Exclude a term | `action: delete` | `"action": "delete"` |
| Action target | `termIri`, `sourceAcronym`, `sourceIri` | `termUri`, `source`, `sourceUri` |
| Action target kind | `type: class` or `type: value` | `type` of `OntologyClass` or `Value` |
| Initial selection | `default` with `value` and `label` | `_valueConstraints.defaultValue` with `termUri` and `rdfs:label` |
| Selected term in an instance | `id`, `label`, optional `notation`, `sourceSystem`, `sourceIri`, `version` | `@id`, `rdfs:label`, optional `skos:notation`, `sourceSystem`, `sourceIri`, `version` |

## Artifact Metadata

See [Core Artifact Structure](../yaml-spec/core-structure.md) and
[Artifact Provenance and Versioning](provenance.md).

| YAML | JSON |
| --- | --- |
| `id`, `name`, `description`, `identifier` | `@id`, `schema:name`, `schema:description`, `schema:identifier` |
| `language` on a schema artifact | `@language` inside its `@context` |
| `modelVersion` | `schema:schemaVersion`. The JSON Schema dialect is specified separately by `$schema`. |
| `version`, `previousVersion`, `derivedFrom` | `pav:version`, `pav:previousVersion`, `pav:derivedFrom` |
| `status` of `draft` or `published` | `bibo:status` of `bibo:draft` or `bibo:published` |
| `createdBy`, `createdOn` | `pav:createdBy`, `pav:createdOn` |
| `modifiedBy`, `modifiedOn` | `oslc:modifiedBy`, `pav:lastUpdatedOn` |
| `annotations` with `value` or `id` | `_annotations` with `@value` or `@id` |
| `extensions.prefixes`, `extensions.properties` | Namespace bindings in `@context`, qualified properties on the schema artifact |

Use [full YAML](../yaml-spec/minimal-and-full.md) to keep assigned child IDs, property
IRIs, provenance and version metadata. JSON Schema `title`, `description` and
structural rules such as `required` and `additionalProperties` are generated from
the model. They have no separate YAML settings.

## Children and Presentation

The YAML `configuration` of a child describes its placement. In JSON, check
the [parent and child schemas](structure.md) and their [rendering settings](rendering.md).
For a repeated child, its definition is inside `items`.

| YAML | JSON |
| --- | --- |
| `children` sequence with a `key` on each definition | `properties` keyed by child, in `_ui.order` display order |
| `header`, `footer` | Parent `_ui.header`, `_ui.footer` |
| `instanceType` on a template or element | Permitted classes in [`properties.@type`](semantics.md#instance-types) |
| `prefLabel`, `altLabels` on a field or element | `skos:prefLabel`, `skos:altLabel` |
| `configuration.propertyIri` | Child's [property mapping](semantics.md#property-mappings) in the parent's `properties.@context.properties` |
| `configuration.overrideLabel`, `configuration.overrideDescription` | Parent `_ui.propertyLabels` and `_ui.propertyDescriptions` keyed by child |
| `configuration.multiple`, `minItems`, `maxItems` | Array wrapper with `items`, `minItems`, optional `maxItems` |
| `configuration.required`, `recommended` | Child `_valueConstraints.requiredValue`, `recommendedValue` |
| `configuration.hidden`, `continuePreviousLine`, `valueRecommendation` | Child `_ui.hidden`, `continuePreviousLine`, `valueRecommendationEnabled` |
| `content`, `configuration.width`, `configuration.height` | `_ui._content`, `_ui._size.width`, `_ui._size.height` |

## Field Types and Constraints

The [26 YAML field types](../yaml-spec/field-types/index.md) use [24 JSON input types](field-types.md).
Two pairs share an input type. Check the value schema for `textfield` and
`multipleChoice` for `list`.

| YAML `type` | JSON `_ui.inputType` |
| --- | --- |
| `text-field`, `controlled-term-field` | `textfield` with `@value` or `@id`, respectively |
| `text-area-field` | `textarea` |
| `email-field`, `phone-number-field`, `link-field` | `email`, `phone-number`, `link` |
| `numeric-field`, `temporal-field`, `duration-field`, `boolean-field` | `numeric`, `temporal`, `duration`, `boolean` |
| `radio-field`, `checkbox-field` | `radio`, `checkbox` |
| `single-select-list-field`, `multi-select-list-field` | `list` with `multipleChoice` false or true, respectively |
| `ext-ror-field`, `ext-orcid-field`, `ext-doi-field`, `ext-rrid-field` | `ext-ror`, `ext-orcid`, `ext-doi`, `ext-rrid` |
| `ext-pfas-field`, `ext-pubmed-field`, `ext-nih-grant-id-field` | `ext-pfas`, `ext-pubmed`, `ext-nih-grant-id` |
| `attribute-value-field` | `attribute-value` |
| `static-rich-text`, `static-image`, `static-youtube-video` | `richtext`, `image`, `youtube` |
| `static-section-break`, `static-page-break` | `section-break`, `page-break` |

The following [JSON constraints](value-constraints.md) belong in `_valueConstraints`
except for display settings and the separate [binding reference](../yaml-spec/value-constraints.md).

| YAML field keys | JSON keys |
| --- | --- |
| `minLength`, `maxLength`, `regex` | Same names |
| `default` | `defaultValue`. Write numeric defaults as strings in JSON. |
| Literal `values` with `label`, `selected` | `literals` with `label`, `selectedByDefault` |
| Numeric `datatype`, `unit`, `decimalPlaces` | `numberType`, `unitOfMeasure`, `decimalPlace` |
| `minValue`, `maxValue` | Same names, both numbers |
| Temporal `datatype` | `temporalType` |
| Duration `datatype` | `durationType` |
| Boolean `datatype` | `booleanType` |
| `coarsestGranularity`, `finestGranularity` | Same names on a duration field |
| `constraint` | `_valueConstraintRef` alongside the materialized `_valueConstraints` |
| `granularity` with `timezoneEnabled` or `temporalRules: true` | `temporalGranularity` and any `timezoneEnabled` in `_valueConstraints` |
| Legacy `granularity`, `inputTimeZone` | `_ui.temporalGranularity`, `_ui.timezoneEnabled` |
| `inputTimeFormat` | `_ui.inputTimeFormat` |

## Standalone Value Constraints and Composed Rules

A standalone [value constraint](../yaml-spec/value-constraints.md) uses the YAML rule keys
inside JSON-LD `_valueConstraints` as well. Six field kinds can bind (`text-field`,
`numeric-field`, `temporal-field`, `duration-field`, `boolean-field`, and
`controlled-term-field`). See
[Standalone Value Constraint Artifacts](value-constraints.md#standalone-value-constraint-artifacts)
and [Bound Fields](value-constraints.md#bound-fields).

| Purpose | YAML | JSON-LD |
| --- | --- | --- |
| Artifact kind | `type: value-constraint` | `@type: "https://schema.metadatacenter.org/core/ValueConstraint"` |
| Artifact identity | `id` (`/value-constraints/<id>`) | `@id` (`/value-constraints/<id>` or `null`) |
| Model version | `modelVersion: 1.7.0` | `schema:schemaVersion: "1.7.0"` |
| Custom namespace prefixes | `extensions.prefixes` (`properties: {}`) | Additional prefixes in `@context` (no custom top-level properties) |
| Rule keys (`datatype`, `unit`, `decimalPlaces`, `granularity`, `timezoneEnabled`, etc.) | Top-level keys on the artifact | Keys inside `_valueConstraints` |
| Coded entries (`ontology`, `branch`, `class`, `reference`, `intersection` with `of`) | Top-level `values` and optional `exclude` | `_valueConstraints.values` and optional `_valueConstraints.exclude` |
| Inactive terms | `includeInactive: true` | `_valueConstraints.includeInactive: true` |
| Bound field reference | `constraint: { id, version }` (shared rules omitted) | `_valueConstraintRef: { id, version }` plus materialized `_valueConstraints` |
| Resolved composed reference (bound snapshot only) | *(not written in YAML; resolved on projection)* | `resolved: { includeInactive, values, exclude? }` on every `reference` operand |

## Instances

[Instance YAML](../yaml-spec/instances-core.md) can omit unanswered fields. Use
the matching schema to restore the JSON structure, including the local `@context`
of each element. See the [complete JSON example](semantics.md#a-complete-template-instance)
and [Controlled-Term Provenance in JSON-LD](semantics.md#controlled-term-provenance-in-json-ld).

| YAML | JSON |
| --- | --- |
| `isBasedOn` | `schema:isBasedOn` |
| `instanceType` on an instance or element occurrence | Actual classes in `@type` |
| `children` keyed by child | Direct properties on the parent instance or element |
| `value`, `datatype`, `language` | `@value` (native boolean for `xsd:boolean`), `@type`, `@language` |
| `id`, `label`, `notation`, `prefLabel` | `@id`, `rdfs:label`, `skos:notation`, `skos:prefLabel` where permitted by the stored schema |
| `sourceSystem`, `sourceIri`, `version` (`id`, `effectiveDate`, `declaredVersion`) | Same keys on IRI values (no `@context` mapping; omitted in RDF) |
| Attribute group beside `children` | [Array of names, sibling values and context mappings](rendering.md#attribute-value-fields) |
