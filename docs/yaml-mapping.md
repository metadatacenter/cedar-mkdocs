# YAML and JSON Schema Mapping

The [YAML Specification](yaml-spec/index.md) and the
[JSON Schema Specification](json-schema-spec/index.md) serialize the same
[CEDAR model](yaml-spec/cedar-model.md). Every template, element, field, standalone value
constraint, and metadata instance can be expressed in either format, and CEDAR's Java and
TypeScript libraries translate between them through that shared model.

The two formats look quite different because they are built on different foundations. YAML
writes the CEDAR model directly: every artifact opens with a single `type` key, lists its
members in display order under `children`, and keeps parent-relative settings together inside
each child's `configuration` block. JSON embeds the same model inside JSON Schema Draft 4 and
JSON-LD, so one YAML definition spreads across several structures: `@type` identifies the
artifact kind, `type` and `properties` constrain the data shape, `@context` binds names to RDF
properties, `_ui` governs form layout, and `_valueConstraints` holds answer rules.

This mapping covers model `1.6.0` and the `1.7.0` representation of standalone value
constraints and bound fields.

## Artifact Kinds

In YAML, a single `type` key distinguishes every kind of artifact and every field type.
In JSON, schema artifacts identify their kind through `@type` while using JSON Schema's
`type` keyword for the shape of the data they describe, and fields add `_ui.inputType` to
select the control.

| Artifact kind | YAML `type` | JSON `@type` | JSON representation |
| --- | --- | --- | --- |
| Template | `template` | `https://schema.metadatacenter.org/core/Template` | JSON Schema object describing a complete metadata record |
| Element | `element` | `https://schema.metadatacenter.org/core/TemplateElement` | JSON Schema object describing a reusable group of children |
| Field | One of 22 non-static field tokens | `https://schema.metadatacenter.org/core/TemplateField` | JSON Schema value object (or string array item for `attribute-value`) with `_ui.inputType` |
| Static field | One of 5 `static-*` tokens | `https://schema.metadatacenter.org/core/StaticTemplateField` | Presentation-only object with `_ui.inputType` and no value schema |
| Value constraint | `value-constraint` | `https://schema.metadatacenter.org/core/ValueConstraint` | Closed JSON-LD document (`schema:schemaVersion: "1.7.0"`), not a JSON Schema |
| Template instance | `instance` | Optional instance classes (`@type`) | JSON-LD metadata record carrying `schema:isBasedOn` |
| Element instance | `element-instance` | Optional instance classes (`@type`) | Standalone or empty typed JSON-LD element carrying `@context` and `@id` |

## A Small Template in Both Formats

The [Study template](json-schema-spec/index.md#a-study-template-and-its-instance)
requires a title and a full name for each investigator. The YAML below keeps each
child's property IRI beside its configuration. Each definition supplies its own
[model version](yaml-spec/core-structure.md#model-version).

```yaml
type: template
name: "Study"
description: "A clinical study"
modelVersion: 1.6.0
instanceType: "https://example.org/Study"
children:
  - key: "studyTitle"
    type: text-field
    name: "Study Title"
    modelVersion: 1.6.0
    configuration:
      required: true
      propertyIri: "http://purl.org/dc/terms/title"
  - key: "pi"
    type: element
    name: "Investigator"
    modelVersion: 1.6.0
    children:
      - key: "fullName"
        type: text-field
        name: "Full Name"
        description: "The full name of a person"
        modelVersion: 1.6.0
        configuration:
          required: true
          propertyIri: "https://schema.org/name"
    configuration:
      propertyIri: "https://example.org/hasPI"
      overrideLabel: "Principal Investigators"
      multiple: true
      minItems: 1
      maxItems: 4
```

In JSON Schema, the same template separates display order, label overrides, property bindings,
repetition bounds, and field requirements into distinct sections. The excerpt below omits the
generated `$schema`, `title`, `description`, provenance, and standard `@context` declarations
(see the [complete Study template](json-schema-spec/examples/study.json)).

```json
{
  "@type": "https://schema.metadatacenter.org/core/Template",
  "type": "object",
  "schema:name": "Study",
  "schema:description": "A clinical study",
  "_ui": {
    "order": ["studyTitle", "pi"],
    "propertyLabels": {
      "studyTitle": "Study Title",
      "pi": "Principal Investigators"
    },
    "propertyDescriptions": { "studyTitle": "", "pi": "" }
  },
  "properties": {
    "@context": {
      "type": "object",
      "properties": {
        "studyTitle": { "enum": ["http://purl.org/dc/terms/title"] },
        "pi": { "enum": ["https://example.org/hasPI"] }
      }
    },
    "@type": {
      "oneOf": [
        { "type": "string", "format": "uri", "enum": ["https://example.org/Study"] },
        {
          "type": "array",
          "minItems": 1,
          "items": { "type": "string", "format": "uri", "enum": ["https://example.org/Study"] },
          "uniqueItems": true
        }
      ]
    },
    "studyTitle": {
      "@type": "https://schema.metadatacenter.org/core/TemplateField",
      "type": "object",
      "schema:name": "Study Title",
      "_ui": { "inputType": "textfield" },
      "_valueConstraints": { "requiredValue": true }
    },
    "pi": {
      "type": "array",
      "minItems": 1,
      "maxItems": 4,
      "items": {
        "@type": "https://schema.metadatacenter.org/core/TemplateElement",
        "type": "object",
        "schema:name": "Investigator",
        "_ui": {
          "order": ["fullName"],
          "propertyLabels": { "fullName": "Full Name" },
          "propertyDescriptions": { "fullName": "The full name of a person" }
        },
        "properties": {
          "@context": {
            "type": "object",
            "properties": {
              "fullName": { "enum": ["https://schema.org/name"] }
            }
          },
          "fullName": {
            "@type": "https://schema.metadatacenter.org/core/TemplateField",
            "type": "object",
            "schema:name": "Full Name",
            "schema:description": "The full name of a person",
            "_ui": { "inputType": "textfield" },
            "_valueConstraints": { "requiredValue": true }
          }
        }
      }
    }
  }
}
```

## Artifact Metadata and Provenance

Every artifact carries a common envelope of descriptive, versioning, and provenance metadata;
see [Core Artifact Structure](yaml-spec/core-structure.md) and
[Artifact Provenance and Versioning](json-schema-spec/provenance.md).

| YAML | JSON | Notes |
| --- | --- | --- |
| `id` | `@id` | Written as `null` in JSON before repository assignment; omitted in minimal YAML. |
| `name` | `schema:name` | User-supplied artifact name. |
| `description` | `schema:description` | Omitted in YAML when empty; written as an empty string in JSON. |
| `identifier` | `schema:identifier` | Optional application-defined identifier on schema artifacts. |
| `language` | `@context.@language` | Optional BCP 47 language tag inside the schema artifact's `@context`. |
| `modelVersion` | `schema:schemaVersion` | `"1.6.0"` or `"1.7.0"`. Templates, elements and fields declare the JSON Schema dialect separately in `$schema`. |
| `version` | `pav:version` | Artifact version as `major.minor.patch`. |
| `status` | `bibo:status` | `draft` or `published` in YAML; `bibo:draft` or `bibo:published` in JSON. |
| `previousVersion` | `pav:previousVersion` | Absolute IRI of the preceding version of the same schema artifact. |
| `derivedFrom` | `pav:derivedFrom` | Absolute IRI of the source artifact when copied. |
| `createdBy` | `pav:createdBy` | Creator user IRI, or `null` in JSON when unassigned. |
| `createdOn` | `pav:createdOn` | Creation ISO-8601 timestamp, or `null` in JSON when unassigned. |
| `modifiedBy` | `oslc:modifiedBy` | Last modifier user IRI, or `null` in JSON when unassigned. |
| `modifiedOn` | `pav:lastUpdatedOn` | Last modification ISO-8601 timestamp, or `null` in JSON when unassigned. |
| `annotations` | `_annotations` | On definitions, template instances, and [element occurrences](yaml-spec/annotations.md#element-occurrences) (including standalone element instances). Each annotation key is a [standalone absolute IRI](yaml-spec/core-structure.md#standalone-absolute-iris). |

The [YAML](yaml-spec/annotations.md) and [JSON](json-schema-spec/semantics.md#annotations)
examples use the same property IRIs for both annotations. The protocol number
`"0904"` is text, so `value` becomes `@value`. The organization is identified by
an absolute IRI, so `id` becomes `@id`. Each JSON object carrying annotations
includes `"_annotations": "@nest"` in its own `@context`.

Several JSON Schema keywords — `$schema`, `title`, `description`, `required`,
`additionalProperties`, and the standard prefix and term definitions in `@context` — are
derived from the model when rendering JSON and have no separate YAML keys. To preserve
assigned child identifiers, `propertyIri` bindings, `modelVersion`, versioning, and
provenance across a YAML round-trip, serialize as [full YAML](yaml-spec/minimal-and-full.md)
rather than compact or minimal YAML.

## Templates, Elements, and Children

In YAML, a template or element lists its members in an ordered `children` sequence, and each
nested member keeps its parent-relative settings together inside `configuration`. In JSON,
the child's schema lives under `properties`, its display order and label overrides belong to
the parent's `_ui`, its RDF property mapping lives in `properties.@context.properties`, and
a repeating child is wrapped in an array schema whose `items` holds the single-occurrence
definition. See [Artifact Structure](json-schema-spec/structure.md) and
[User Interface Rendering](json-schema-spec/rendering.md).

| YAML | JSON | Notes |
| --- | --- | --- |
| `children` (each with `key`) | `properties.<key>` and `_ui.order` | `_ui.order` records display order; `properties` holds each child schema by key. |
| `header` | `_ui.header` | Optional form header on a template or element. |
| `footer` | `_ui.footer` | Optional form footer on a template or element. |
| `instanceType` | `properties.@type` | Permitted RDF classes, encoded as a `oneOf` with `enum`. A template or an element lists the classes of its instances, and a field lists the [classes of its answers](yaml-spec/fields-core.md#answer-type). See [Instance Types](json-schema-spec/semantics.md#instance-types). |
| `prefLabel` | `skos:prefLabel` | Preferred semantic label on a field, element, or standalone value constraint. |
| `altLabels` | `skos:altLabel` | Alternate semantic labels on a field, element, or standalone value constraint. |
| `configuration.propertyIri` | `properties.@context.properties.<key>.enum` | A single-entry `enum` binds the key to a [standalone absolute IRI](yaml-spec/core-structure.md#standalone-absolute-iris). [Full YAML](yaml-spec/templates-core.md#child-property-bindings) requires the binding on ordinary child fields and elements. See [Property Mappings](json-schema-spec/semantics.md#property-mappings). |
| `configuration.overrideLabel` | Parent `_ui.propertyLabels.<key>` | Parent-specific display label for the child. |
| `configuration.overrideDescription` | Parent `_ui.propertyDescriptions.<key>` | Parent-specific display description for the child. |
| `configuration.multiple` | Array wrapper (`"type": "array"`, child under `items`) | Omitted in YAML on inherently multi-valued fields (checkbox, multi-select list, attribute-value). |
| `configuration.minItems`, `configuration.maxItems` | `minItems`, `maxItems` on the array wrapper | JSON writes `minItems` explicitly (using `0` when absent in YAML) and omits `maxItems` when unbounded. |
| `configuration.required` | Child `_valueConstraints.requiredValue` | Answer completeness requirement (inside `items` when repeating). |
| `configuration.recommended` | Child `_valueConstraints.recommendedValue` | Answer recommendation flag (inside `items` when repeating). |
| `configuration.hidden` | Child `_ui.hidden` | Written at top level on a standalone YAML field. |
| `configuration.continuePreviousLine` | Child `_ui.continuePreviousLine` | Written at top level on a standalone YAML field; omitted on static fields. |
| `content` | Static field `_ui._content` | HTML for rich text, or URL for image and YouTube static fields. |
| `configuration.width`, `configuration.height` | Static field `_ui._size.width`, `_ui._size.height` | Display dimensions in pixels; written at top level on a standalone YAML image or YouTube field. |

A standalone field definition in YAML has no parent and therefore carries no `configuration`
block (see [Nested and Standalone Fields](yaml-spec/fields-core.md#nested-and-standalone-fields)).
Its own presentation settings (`hidden`, `continuePreviousLine`, `width`, and `height`) sit
directly among the field's top-level keys, and it is neither required, recommended, nor
repeating until placed inside a template or element.

## Field Types

CEDAR defines [27 YAML field types](yaml-spec/field-types/index.md) and
[25 JSON `_ui.inputType` values](json-schema-spec/field-types.md). Twenty-three map one-to-one,
while two JSON input types — `textfield` and `list` — each correspond to a pair of YAML field
types.

| YAML `type` | JSON `_ui.inputType` | Notes |
| --- | --- | --- |
| `text-field` | `textfield` | Literal value schema (`properties.@value`). |
| `controlled-term-field` | `textfield` | IRI value schema (`properties.@id`) or controlled-term constraints. |
| `text-area-field` | `textarea` | Multi-line literal string. |
| `email-field` | `email` | Literal string checked as an email address. |
| `phone-number-field` | `phone-number` | Literal string checked as a phone number. |
| `numeric-field` | `numeric` | Typed numeric literal (`@value` string and `@type`). |
| `temporal-field` | `temporal` | Typed date, time, or dateTime literal (`@value` string and `@type`). |
| `duration-field` | `duration` | Typed XSD 1.1 duration literal (`@value` string and `@type`). |
| `boolean-field` | `boolean` | Typed native boolean literal (`@value` boolean and `@type`). |
| `radio-field` | `radio` | Literal choice with `_valueConstraints.multipleChoice: false`. |
| `checkbox-field` | `checkbox` | Literal choices with `_valueConstraints.multipleChoice: true` and array wrapper. |
| `single-select-list-field` | `list` | Literal choice with `_valueConstraints.multipleChoice: false`. |
| `multi-select-list-field` | `list` | Literal choices with `_valueConstraints.multipleChoice: true` and array wrapper. |
| `link-field` | `link` | IRI value object (`@id`). |
| `ext-ror-field` | `ext-ror` | IRI value object for a ROR identifier. |
| `ext-orcid-field` | `ext-orcid` | IRI value object for an ORCID identifier. |
| `ext-doi-field` | `ext-doi` | IRI value object for a DOI. |
| `ext-rrid-field` | `ext-rrid` | IRI value object for an RRID. |
| `ext-pfas-field` | `ext-pfas` | IRI value object for a PFAS identifier. |
| `ext-pubmed-field` | `ext-pubmed` | IRI value object for a PubMed identifier. |
| `ext-nih-grant-id-field` | `ext-nih-grant-id` | IRI value object for an NIH grant identifier. |
| `attribute-value-field` | `attribute-value` | Array of attribute names with parent `additionalProperties`; no `_valueConstraints`. |
| `static-rich-text` | `richtext` | Static field with HTML in `_ui._content`. |
| `static-image` | `image` | Static field with image URL in `_ui._content` and optional `_ui._size`. |
| `static-youtube-video` | `youtube` | Static field with video URL in `_ui._content` and optional `_ui._size`. |
| `static-section-break` | `section-break` | Static divider within a page. |
| `static-page-break` | `page-break` | Static divider starting a new page. |

When reading JSON, CEDAR distinguishes the two `textfield` kinds by inspecting the value schema
and constraints: a controlled-term field carries populated terminology constraints or declares
`properties.@id` without `properties.@value` (see
[Two Uses of Textfield](json-schema-spec/field-types.md#two-uses-of-textfield)). For `list`,
`_valueConstraints.multipleChoice` separates single-select (`false`) from multi-select (`true`),
which lets a repeating single-select list stay distinct from a multi-select list.

## Inline Field Constraints and Defaults

On an inline field, YAML writes type-specific constraints directly on the field alongside
`type` and `name`. In JSON, those rules move into `_valueConstraints` (inside `items` on a
repeating field), except for form-display settings that belong in `_ui`. See
[Field Value Constraints](json-schema-spec/value-constraints.md).

| YAML key | JSON location | Applies to and notes |
| --- | --- | --- |
| `minLength`, `maxLength` | `_valueConstraints.minLength`, `_valueConstraints.maxLength` | Text, text area, email and phone fields. Lengths count Unicode code points. |
| `regex` | `_valueConstraints.regex` | Single-line text fields. |
| `default` | `_valueConstraints.defaultValue` | JSON uses a string for text, contact details, [literal choices](yaml-spec/field-types/index.md#literal-choices-and-defaults), dates, times, durations and numbers. It uses a Boolean for a Boolean field, an IRI string for a link or external identifier and `{termUri, rdfs:label}` for a controlled term. |
| `values` (`label`, `selected`) | `_valueConstraints.literals` (`label`, `selectedByDefault`) | Radio, checkbox, and list fields. JSON also writes `_valueConstraints.multipleChoice`. |
| `datatype` (numeric) | `_valueConstraints.numberType` | Numeric fields (`xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`, `xsd:float`, `xsd:double`). |
| `unit` | `_valueConstraints.unitOfMeasure` | Numeric fields. |
| `decimalPlaces` | `_valueConstraints.decimalPlace` | Numeric fields (singular in JSON). |
| `minValue`, `maxValue` | `_valueConstraints.minValue`, `_valueConstraints.maxValue` | Numeric fields (JSON numbers) and duration fields (XSD 1.1 duration strings). |
| `datatype` (duration) | `_valueConstraints.durationType` | Duration fields (`xsd:duration`). |
| `coarsestGranularity`, `finestGranularity` | `_valueConstraints.coarsestGranularity`, `_valueConstraints.finestGranularity` | Duration fields. |
| `datatype` (Boolean) | `_valueConstraints.booleanType` | Boolean fields (`xsd:boolean`). |
| `datatype` (temporal) | `_valueConstraints.temporalType` | Temporal fields (`xsd:date`, `xsd:time`, `xsd:dateTime`). |
| `granularity`, `timezoneEnabled` | `_valueConstraints.temporalGranularity`, `_valueConstraints.timezoneEnabled` | Temporal precision and timezone rules. |
| `inputTimeFormat` | `_ui.inputTimeFormat` | Clock format (`12h` or `24h`) on temporal fields; always stays in `_ui`. |

For numeric fields, JSON Schema uses JSON numbers for `minValue` and `maxValue`, but requires
`defaultValue` to be written as a string (for example `"2.5"`). YAML accepts either a bare
number or a quoted string for a numeric `default`.

YAML spells the finest unit `fractional-second`. JSON retains `decimalSecond` for temporal
precision and for either end of a duration range, including reusable constraints.

An inline temporal field specifies `granularity` in YAML and adds `timezoneEnabled` at
clock precision. See [Temporal Field](yaml-spec/field-types/temporal-field.md#timezone-settings)
and [Temporal Values](json-schema-spec/value-constraints.md#temporal-values).

## Controlled Terms

An inline [controlled-term field](yaml-spec/field-types/controlled-term-field.md) declares
`type: controlled-term-field` and `datatype: iri` in YAML, and uses `_ui.inputType: "textfield"`
with an IRI value schema in [JSON](json-schema-spec/controlled-terms.md).

An inline field lists `ontology`, `branch` and `term` entries in `values`. JSON stores them in
`_valueConstraints.ontologies`, `branches` and `classes`.

**Listed answers and vocabulary terms.** A `term` without `vocabulary` becomes
`type: "Value"`. Optional `source` text becomes its JSON source, defaulting to `CEDAR`.
A `term` with `vocabulary` becomes `type: "OntologyClass"`. Its JSON source is
`vocabulary.acronym`. Writers use the explicit JSON type. A stored `Value` carrying
a vocabulary identity, system or version needs review before YAML export. Export
stops to preserve that information.

On an inline field, `exclusions` on an ontology maps to that JSON ontology’s `exclusions`
array. The listed IRIs are excluded only from that source. A standalone value constraint
uses its top-level `exclude` list for exclusions across all sources.

The JSON `valueSets` array must be absent or empty. It has no YAML counterpart.

Every YAML `vocabulary` requires a nonblank `system` and `acronym`. For a JSON
constraint without `sourceSystem`, CEDAR writes `system: bioportal` in YAML.
Converting that YAML back to JSON makes the existing optional `sourceSystem`
explicit. Direct JSON reads and writes preserve the omission. The system is a
lowercase token in both forms, in a definition and in an answer.

**Versions.** `vocabulary.version` pins a vocabulary in a definition and records a
release in an instance. A binding or reference names a revision with `version`. Each
maps to `version` in its own JSON object. Artifact versions map to `pav:version`.

The following keys are shared across source kinds.

| YAML | JSON | Meaning |
| --- | --- | --- |
| `vocabulary.iri` | `iri` | Canonical vocabulary IRI, distinct from an ontology's service address (`vocabulary.serviceUri` / `uri`). |
| `vocabulary.system` | `sourceSystem` | Terminology authority. Required in YAML. |
| `vocabulary.version` (`id`, `effectiveDate`, `declaredVersion`) | `version` (`id`, `effectiveDate`, `declaredVersion`) | Snapshot pin. `"latest"` or omission means unpinned. |
| `links` (`landingPage`, `icon`) | `links` (`landingPage`, `icon`) | Optional display URLs. |
| `includeInactive` (on the field) | `_valueConstraints.includeInactive` | Admits obsolete or retired terms when `true`. |

The remaining keys depend on the source kind. Each row below pairs one YAML key with its exact
JSON counterpart:

| YAML `values` entry | YAML key | JSON array and key | Notes |
| --- | --- | --- | --- |
| `type: ontology` | `vocabulary.acronym` | `ontologies[].acronym` | Vocabulary acronym. |
| | `vocabulary.name` | `ontologies[].name` | Vocabulary display name. |
| | `vocabulary.serviceUri` | `ontologies[].uri` | Optional service address; never derived from the acronym. |
| | `exclusions` | `ontologies[].exclusions` | Distinct term IRIs excluded from this entry alone. |
| | `termCount` | `ontologies[].numTerms` | Optional term count. |
| `type: branch` | `vocabulary.acronym` | `branches[].acronym` | Source ontology acronym. |
| | `vocabulary.name` | `branches[].source` | Source ontology display name. |
| | `termBaseIri` | `branches[].uri` | Branch root term IRI. |
| | `termBaseLabel` | `branches[].name` | Branch root label. |
| | `termMaxDepth` | `branches[].maxDepth` | An omitted YAML depth becomes `0` (unlimited). |
| | `operator` | `branches[].operator` | `"is-a"` (default when omitted), `"descendant-of"`, or `"descendant-leaf"`. |
| `type: term` | `vocabulary.acronym` or `source` | `classes[].source` | Vocabulary acronym or list provenance. |
| | `termIri` | `classes[].uri` | Individual term IRI. |
| | `termLabel` | `classes[].prefLabel` | Preferred label from the vocabulary. |
| | `termDisplayLabel` | `classes[].label` | Custom form label; defaults to `termLabel` when omitted in YAML. |
| | Presence of `vocabulary` | `classes[].type` | Present gives `OntologyClass`. Absent gives `Value`. |

For example, the following pinned branch constraint in YAML:

```yaml
values:
  - type: branch
    termBaseIri: "http://purl.obolibrary.org/obo/OBI_0000070"
    termBaseLabel: "assay"
    vocabulary:
      acronym: "OBI"
      system: "bioportal"
      name: "Ontology for Biomedical Investigations"
      iri: "http://purl.obolibrary.org/obo/obi"
      version:
        id: "032584c8e6faf8d3629ac1656717463d3ef72e6e39ab785eb37db38739705a0e"
        effectiveDate: "2026-04-20"
        declaredVersion: "2026-04-20"
    termMaxDepth: 3
    operator: descendant-of
```

maps to this entry inside `_valueConstraints` in JSON:

```json
{
  "branches": [
    {
      "sourceSystem": "bioportal",
      "acronym": "OBI",
      "source": "Ontology for Biomedical Investigations",
      "iri": "http://purl.obolibrary.org/obo/obi",
      "uri": "http://purl.obolibrary.org/obo/OBI_0000070",
      "name": "assay",
      "maxDepth": 3,
      "operator": "descendant-of",
      "version": {
        "id": "032584c8e6faf8d3629ac1656717463d3ef72e6e39ab785eb37db38739705a0e",
        "effectiveDate": "2026-04-20",
        "declaredVersion": "2026-04-20"
      }
    }
  ]
}
```

### Actions, Defaults, and Answers

A delete action applies to the combined results. An ontology's `exclusions`
apply only to that entry. Compare [Actions in YAML](yaml-spec/field-types/controlled-term-field.md#actions) and
[Actions in JSON](json-schema-spec/controlled-terms.md#actions). Actions follow the same rule as terms.

| Concept | YAML | JSON |
| --- | --- | --- |
| Result actions list | `actions` | `_valueConstraints.actions` |
| Exclude a term | `action: delete` | `"action": "delete"` |
| Excluded term IRI | `termIri` | `termUri` |
| Action source | `vocabulary.acronym` or `source` | `source` |
| Action system | `vocabulary.system` | Derived from the matching field vocabulary. An unmatched acronym uses `bioportal`. JSON actions have no system property. |
| Action source address | `vocabulary.serviceUri` or `sourceServiceUri` for a list | `sourceUri` |
| Action target kind | Presence of `vocabulary` | `type` (`OntologyClass` or `Value`) |
| Default term | `default` (`id`, `label`) | `_valueConstraints.defaultValue` (`termUri`, `rdfs:label`) |
| Selected term in an instance | `id`, `label`, optional `notation` | `@id`, `rdfs:label`, optional `skos:notation` |
| System that supplied a selected term | `vocabulary.system` | `sourceSystem` beside `@id` |
| Vocabulary that supplied a selected term | `vocabulary.iri` | `sourceIri` beside `@id` |
| Release that supplied a selected term | `vocabulary.version` | `version` beside `@id` |

A JSON answer can also carry a term's preferred label under `skos:prefLabel`. No field definition
permits the property on its answers, so validation refuses it. YAML has no key for it, and writers
leave it out.

Two JSON settings have no effect in CEDAR, and both forms keep them for stored artifacts. An action
with `"action": "move"` and its `to` become `action: move` and `to`. The switch
`_ui.valueRecommendationEnabled` becomes
[`valueRecommendation`](yaml-spec/field-types/controlled-term-field.md#settings-kept-for-stored-artifacts).

## Standalone Value Constraints and Bound Fields

[Standalone value constraints](yaml-spec/value-constraints.md) and bound fields use model
`1.7.0`. A standalone constraint is a closed JSON-LD document. It has no `$schema`, `type`,
`properties`, `required` or `_ui`. Its `_valueConstraints` object uses the YAML rule keys
`datatype`, `unit`, `decimalPlaces`, `granularity`, `timezoneEnabled`, `values`, `exclude`
and `includeInactive`. See
[Standalone Value Constraint Artifacts](json-schema-spec/value-constraints.md#standalone-value-constraint-artifacts).

Bound fields are asymmetric across the two formats. YAML records only a two-key `constraint`
reference and omits `datatype` and shared rules, whereas JSON Schema carries both
`_valueConstraintRef` and a materialized copy of the rules inside `_valueConstraints` so that
templates stay self-contained for form rendering and validation. Six field types can bind:
`text-field`, `numeric-field`, `temporal-field`, `duration-field`, `boolean-field`, and
`controlled-term-field`. See
[Bound Fields](json-schema-spec/value-constraints.md#bound-fields).

For reusable constraints the same naming rules apply inside `values`, `exclude` and
`intersection.of`. A listed answer maps to `type: "class"` with `termType: "value"`.
A vocabulary term maps to `type: "class"` with `termType: "class"`. JSON keeps
`sourceAcronym` for either the list source or vocabulary acronym. Inside
`vocabulary`, `name`, `system`, `iri`, `serviceUri` and `version` map to JSON
`sourceName`, `sourceSystem`, `sourceIri`, `sourceUri` and `version` respectively.

| Concept | YAML | JSON | Notes |
| --- | --- | --- | --- |
| Standalone artifact kind | `type: value-constraint` | `@type: "https://schema.metadatacenter.org/core/ValueConstraint"` | Closed JSON-LD document, not a JSON Schema. |
| Standalone identity | `id` | `@id` | `/value-constraints/<id>` IRI, or `null` in JSON before repository assignment. |
| Model version | `modelVersion: 1.7.0` | `schema:schemaVersion: "1.7.0"` | Required on standalone constraints, bound fields, and every enclosing element or template. |
| Standalone rule keys | Top-level keys (`datatype`, `minLength`, `unit`, `decimalPlaces`, `granularity`, `timezoneEnabled`, etc.) | Identical keys inside `_valueConstraints` | Same key names in both formats. |
| Composed controlled-term rules | Top-level `values`, optional `exclude`, optional `includeInactive` | `_valueConstraints.values`, optional `exclude`, optional `includeInactive` | YAML `term` maps to JSON `class`. Other operand types retain their names. |
| Bound field reference | `constraint: { id, version }` (shared rules omitted) | `_valueConstraintRef: { id, version }` plus materialized `_valueConstraints` | The field keeps its own `required`, `recommended`, repetition, and `default`. |
| Bound controlled-term projection | Omitted in YAML; projected on conversion | Flat rules project into `ontologies`, `branches`, `classes`, and `valueSets: []`; composed rules project into `values` and optional `exclude` | Bound fields never carry `actions`. |
| Embedded reference snapshot | Omitted in YAML; resolved on conversion | `resolved: { includeInactive, values, exclude? }` on every `reference` operand | Expanded recursively on bound-field JSON snapshots (up to depth 32 and 256 distinct references). |

Compare a bound duration field in YAML:

```yaml
type: duration-field
name: "Procedure duration"
description: "Time from the start to the end of the procedure."
constraint:
  id: "https://repo.metadatacenter.org/value-constraints/10000000-0000-4000-8000-000000000042"
  version: 1.2.2
modelVersion: 1.7.0
```

with the materialized `_valueConstraintRef` and `_valueConstraints` in JSON Schema:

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

## Instances

An [instance in YAML](yaml-spec/instances-core.md) groups field and element answers under
`children`. The corresponding
[JSON-LD instance](json-schema-spec/semantics.md#a-complete-template-instance) places every
declared child directly as a property on the parent object and pairs each level with a local
`@context` mapping child keys to RDF property IRIs.

| Concept | YAML | JSON-LD | Notes |
| --- | --- | --- | --- |
| Template instance | `type: instance` | Root object with `schema:isBasedOn` | No fixed core `@type`; `@type` carries the instance's own RDF classes. |
| Standalone element instance | `type: element-instance` | Root object with `@context` and `@id` | Omits `schema:isBasedOn`; may carry `schema:name`, `schema:description`, `@type`, and provenance. |
| Template reference | `isBasedOn` | `schema:isBasedOn` | Absolute IRI of the template the instance conforms to. |
| Instance classes | `instanceType` | `@type` | Single IRI or list of IRIs on an instance, element occurrence, or resource answer. |
| Declared child answers | `children.<key>` | Direct property `<key>` on the instance or element | Repeating fields and elements are lists/arrays in both formats. |
| Literal answer | `value`, optional `datatype`, optional `language` | `@value`, optional `@type`, optional `@language` | String for text, numeric, temporal, and duration; native boolean for `xsd:boolean`. |
| Unanswered field | Omitted except for [cleared Booleans](yaml-spec/field-types/boolean-field.md) and values with a label or notation | `{"@value": null}` (keeping `@type` when typed) or `{}` for IRI fields | Restored from the template or element schema when converting YAML to JSON. |
| IRI or controlled-term answer | `id`, optional `instanceType`, optional `label`, `notation`, `prefLabel` | `@id`, optional `@type`, optional `rdfs:label`, `skos:notation`, `skos:prefLabel` | `instanceType` states RDF class(es) on resource answers. No field schema can permit `skos:prefLabel` on an answer, so validation refuses `prefLabel` there. |
| Fill-time vocabulary provenance | `vocabulary` with `system`, `iri` and `version` (`id`, `effectiveDate`, `declaredVersion`) | `sourceSystem`, `sourceIri` and `version` directly on the IRI value object | Valid only alongside `@id`; unmapped in `@context` and omitted from RDF. See [Controlled-Term Provenance in JSON-LD](json-schema-spec/semantics.md#controlled-term-provenance-in-json-ld). |
| Nested element occurrence | Entry under `children.<key>` with its own `children` or `type: element-instance` | Object with `@context`, `@id`, optional `@type`, and child properties | Full YAML preserves an empty occurrence's `id`. Compact YAML omits nested IDs. See [Nested Elements](yaml-spec/instances-core.md#nested-elements). |
| Attribute-value group | `children.<key>`, a mapping of attribute names to answers | Array of attribute names under `<key>`, sibling value objects, and `@context` entries | Both forms keep a named attribute's `propertyIri` when present, even if its answer is empty. See [Attribute-Value Fields](json-schema-spec/rendering.md#attribute-value-fields). |

Here is a small Study instance in YAML:

```yaml
type: instance
name: "Study metadata"
id: "https://repo.metadatacenter.org/template-instances/6677"
instanceType: "https://example.org/Study"
isBasedOn: "https://repo.metadatacenter.org/templates/4353"
children:
  studyTitle:
    value: "A study of sleep"
  pi:
    - id: "https://example.org/people/1"
      children:
        fullName:
          value: "Ada Smith"
```

and the corresponding JSON-LD structure (omitting the standard metadata context declarations
and provenance keys shown in the
[complete Study instance](json-schema-spec/semantics.md#a-complete-template-instance)):

```json
{
  "@id": "https://repo.metadatacenter.org/template-instances/6677",
  "@type": "https://example.org/Study",
  "schema:name": "Study metadata",
  "schema:description": "",
  "schema:isBasedOn": "https://repo.metadatacenter.org/templates/4353",
  "@context": {
    "studyTitle": "http://purl.org/dc/terms/title",
    "pi": "https://example.org/hasPI"
  },
  "studyTitle": { "@value": "A study of sleep" },
  "pi": [
    {
      "@id": "https://example.org/people/1",
      "@context": { "fullName": "https://schema.org/name" },
      "fullName": { "@value": "Ada Smith" }
    }
  ]
}
```

## Round-Tripping Between Formats

**Full and compact YAML for schemas.** Compact and minimal YAML omit nested artifact IDs,
`propertyIri` bindings, `modelVersion`, versioning, and provenance. Use
[full YAML](yaml-spec/minimal-and-full.md) whenever a schema must round-trip cleanly with
JSON or be written back through the REST API.

**Schema-assisted instance conversion.** Because instance YAML omits empty field placeholders and
local `@context` blocks, converting an instance from YAML to JSON requires the matching
template — or the element schema for a standalone `element-instance` — to restore property
bindings and empty value placeholders.

**Resolving bound value constraints.** Reading a bound field from YAML produces an unresolved
reference holding only `constraint: { id, version }`. Rendering JSON Schema resolves that
published revision and any nested controlled-term references to populate `_valueConstraints`
and every embedded `resolved` snapshot.

**Attribute-value fields.** Each named attribute's `propertyIri` maps to the entry for its
name in the parent instance's `@context`. Both full and compact YAML preserve that mapping.
For a named attribute awaiting an answer, keep `propertyIri` and any `datatype` and omit
`value`. See [Attribute-Value Field](yaml-spec/field-types/attribute-value-field.md#in-an-instance).
