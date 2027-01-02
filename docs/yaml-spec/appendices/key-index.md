# Key Index

The index lists the keys used to author CEDAR YAML. A child key, a named
attribute or an annotation IRI is supplied by the author. The same
structural key can have different meanings depending on its parent.

| Key | Defined in |
|-----|-----------|
| `acronym` | [Vocabulary](../field-types/controlled-term-field.md#identifying-a-vocabulary) |
| `action` | [Controlled Term Field](../field-types/controlled-term-field.md#actions) |
| `actions` | [Controlled Term Field](../field-types/controlled-term-field.md#actions) |
| `altLabels` | [Fields](../fields-core.md#semantic-labels), [Elements](../elements-core.md), [Reusable Value Constraints](../value-constraints.md#structure-and-metadata) |
| `annotations` | [Annotations](../annotations.md) — each key must be a [standalone absolute IRI](../core-structure.md#standalone-absolute-iris). Use `value` for text or `id` for an absolute IRI. |
| `children` | [Templates: Core Structure](../templates-core.md), [Elements: Core Structure](../elements-core.md), [Instances: Core Structure](../instances-core.md), [Attribute-Value Field](../field-types/attribute-value-field.md#in-an-instance) |
| `coarsestGranularity` | [Duration Field](../field-types/duration-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `configuration` | [Fields: Core Structure](../fields-core.md) |
| `constraint` | [Reusable Value Constraints](../value-constraints.md) |
| `content` | [Static Fields](../field-types/static-fields.md) |
| `continuePreviousLine` | [Fields: Core Structure](../fields-core.md) |
| `createdBy` | [Provenance](../provenance.md) |
| `createdOn` | [Provenance](../provenance.md) |
| `datatype` | [Inline Fields](datatypes.md#the-datatype-of-an-inline-field), [Reusable Value Constraints](../value-constraints.md), [Boolean Field](../field-types/boolean-field.md), [Duration Field](../field-types/duration-field.md), [Numeric Field](../field-types/numeric-field.md), [Temporal Field](../field-types/temporal-field.md), [Instances: Core Structure](../instances-core.md) |
| `decimalPlaces` | [Numeric Field](../field-types/numeric-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `declaredVersion` | [Controlled Term Field](../field-types/controlled-term-field.md#pinning-a-version), [Instances: Core Structure](../instances-core.md#vocabulary-provenance) |
| `default` | [Field Types](../field-types/index.md), [Literal Choices](../field-types/index.md#literal-choices-and-defaults), [Controlled Terms](../field-types/controlled-term-field.md#default-value) |
| `derivedFrom` | [Provenance](../provenance.md) |
| `description` | [Core Artifact Structure](../core-structure.md#descriptive-keys) |
| `effectiveDate` | [Controlled Term Field](../field-types/controlled-term-field.md#pinning-a-version), [Instances: Core Structure](../instances-core.md#vocabulary-provenance) |
| `exclude` | [Reusable Value Constraints](../value-constraints.md#controlled-term-constraints) |
| `exclusions` | [Exclusions on One Ontology](../field-types/controlled-term-field.md#choosing-the-scope-of-an-exclusion) |
| `finestGranularity` | [Duration Field](../field-types/duration-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `footer` | [Templates: Core Structure](../templates-core.md), [Elements: Core Structure](../elements-core.md) |
| `granularity` | [Temporal Field](../field-types/temporal-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `header` | [Templates: Core Structure](../templates-core.md), [Elements: Core Structure](../elements-core.md) |
| `height` | [Fields: Core Structure](../fields-core.md), [Static Fields](../field-types/static-fields.md) |
| `hidden` | [Fields: Core Structure](../fields-core.md) |
| `icon` | [Controlled Term Field](../field-types/controlled-term-field.md#value-specifications) |
| `id` | [Core Artifact Structure](../core-structure.md#identity), [Controlled Term Field](../field-types/controlled-term-field.md#default-value), [Instances: Core Structure](../instances-core.md), [Annotations](../annotations.md) |
| `identifier` | [Core Artifact Structure](../core-structure.md#descriptive-keys) |
| `includeInactive` | [Controlled Term Field](../field-types/controlled-term-field.md#including-inactive-terms), [Reusable Value Constraints](../value-constraints.md#controlled-term-constraints) |
| `inputTimeFormat` | [Temporal Field](../field-types/temporal-field.md) |
| `instanceType` | [Templates: Core Structure](../templates-core.md), [Elements: Core Structure](../elements-core.md), [Fields: Core Structure](../fields-core.md#answer-type), [Instances: Core Structure](../instances-core.md#instance-types) |
| `iri` | [Vocabulary](../field-types/controlled-term-field.md#identifying-a-vocabulary), [Instances: Core Structure](../instances-core.md#vocabulary-provenance) |
| `isBasedOn` | [Instances: Core Structure](../instances-core.md) |
| `key` | [Templates: Core Structure](../templates-core.md), [Reserved Child Keys](../templates-core.md#reserved-child-keys), [Fields: Core Structure](../fields-core.md) |
| `label` | [Radio Field](../field-types/radio-field.md), [Controlled Term Field](../field-types/controlled-term-field.md), [Instances: Core Structure](../instances-core.md) |
| `landingPage` | [Controlled Term Field](../field-types/controlled-term-field.md#value-specifications) |
| `language` | [Core Artifact Structure](../core-structure.md#descriptive-keys), [Instances: Core Structure](../instances-core.md) |
| `links` | [Controlled Term Field](../field-types/controlled-term-field.md#value-specifications) |
| `maxItems` | [Fields: Core Structure](../fields-core.md), [Elements: Core Structure](../elements-core.md#element-configuration) |
| `maxLength` | [Text Field](../field-types/text-field.md), [Text Area](../field-types/text-area-field.md), [Email](../field-types/email-field.md), [Phone](../field-types/phone-number-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `maxValue` | [Duration Field](../field-types/duration-field.md), [Numeric Field](../field-types/numeric-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `minItems` | [Fields: Core Structure](../fields-core.md), [Elements: Core Structure](../elements-core.md#element-configuration) |
| `minLength` | [Text Field](../field-types/text-field.md), [Text Area](../field-types/text-area-field.md), [Email](../field-types/email-field.md), [Phone](../field-types/phone-number-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `minValue` | [Duration Field](../field-types/duration-field.md), [Numeric Field](../field-types/numeric-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `modelVersion` | [Core Artifact Structure](../core-structure.md#model-version) |
| `modifiedBy` | [Provenance](../provenance.md) |
| `modifiedOn` | [Provenance](../provenance.md) |
| `multiple` | [Fields: Core Structure](../fields-core.md), [Elements: Core Structure](../elements-core.md#element-configuration) |
| `name` | [Core Artifact Structure](../core-structure.md#descriptive-keys), [Vocabulary](../field-types/controlled-term-field.md#identifying-a-vocabulary) |
| `notation` | [Instances: Core Structure](../instances-core.md#field-values) |
| `of` | [Reusable Value Constraints](../value-constraints.md#operands) |
| `operator` | [Controlled Term Field](../field-types/controlled-term-field.md#a-branch-of-an-ontology), [Reusable Value Constraints](../value-constraints.md#operands) |
| `overrideDescription` | [Fields: Core Structure](../fields-core.md), [Elements: Core Structure](../elements-core.md#element-configuration) |
| `overrideLabel` | [Fields: Core Structure](../fields-core.md), [Elements: Core Structure](../elements-core.md#element-configuration) |
| `prefLabel` | [Fields](../fields-core.md#semantic-labels), [Elements](../elements-core.md), [Reusable Value Constraints](../value-constraints.md#structure-and-metadata) |
| `previousVersion` | [Versioning and Status](../versioning.md) |
| `propertyIri` | [Child Property Bindings](../templates-core.md#child-property-bindings), [Fields](../fields-core.md#property-binding), [Elements: Core Structure](../elements-core.md#element-configuration), [Named Attributes](../field-types/attribute-value-field.md#in-an-instance) |
| `recommended` | [Fields: Core Structure](../fields-core.md) |
| `regex` | [Regular Expressions](../value-constraints.md#regular-expressions), [Text Field](../field-types/text-field.md) |
| `required` | [Fields: Core Structure](../fields-core.md) |
| `selected` | [Radio Field](../field-types/radio-field.md), [Single-Select List Field](../field-types/single-select-list-field.md), [Checkbox Field](../field-types/checkbox-field.md), [Multi-Select List Field](../field-types/multi-select-list-field.md) |
| `serviceUri` | [Vocabulary](../field-types/controlled-term-field.md#identifying-a-vocabulary) |
| `source` | [Listed Answers](../field-types/controlled-term-field.md#individual-terms) |
| `sourceServiceUri` | [List Actions](../field-types/controlled-term-field.md#actions) |
| `status` | [Versioning and Status](../versioning.md) |
| `system` | [Vocabulary](../field-types/controlled-term-field.md#identifying-a-vocabulary), [Instances: Core Structure](../instances-core.md#vocabulary-provenance) |
| `termBaseIri` | [Controlled Term Field](../field-types/controlled-term-field.md) |
| `termBaseLabel` | [Controlled Term Field](../field-types/controlled-term-field.md) |
| `termCount` | [Controlled Term Field](../field-types/controlled-term-field.md) |
| `termDisplayLabel` | [Controlled Term Field](../field-types/controlled-term-field.md) |
| `termIri` | [Controlled Term Field](../field-types/controlled-term-field.md) |
| `termLabel` | [Controlled Term Field](../field-types/controlled-term-field.md) |
| `termMaxDepth` | [Controlled Term Field](../field-types/controlled-term-field.md) |
| `timezoneEnabled` | [Temporal Field](../field-types/temporal-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `to` | [Settings Kept for Stored Artifacts](../field-types/controlled-term-field.md#settings-kept-for-stored-artifacts) |
| `type` | [Core Artifact Structure](../core-structure.md#the-type-discriminator), [Value Specifications](../field-types/controlled-term-field.md#value-specifications), [Constraint Operands](../value-constraints.md#operands), [Nested Elements](../instances-core.md#nested-elements) |
| `unit` | [Numeric Field](../field-types/numeric-field.md), [Reusable Value Constraints](../value-constraints.md) |
| `value` | [Instances: Core Structure](../instances-core.md#field-values), [Annotations](../annotations.md) |
| `valueRecommendation` | [Settings Kept for Stored Artifacts](../field-types/controlled-term-field.md#settings-kept-for-stored-artifacts) |
| `values` | [Literal Choices](../field-types/index.md#literal-choices-and-defaults), [Controlled Term Field](../field-types/controlled-term-field.md), [Reusable Value Constraints](../value-constraints.md#controlled-term-constraints) |
| `version` | [Versioning and Status](../versioning.md), [Reusable Value Constraints](../value-constraints.md), [Vocabulary](../field-types/controlled-term-field.md#pinning-a-version), [Instances: Core Structure](../instances-core.md#vocabulary-provenance) |
| `vocabulary` | [Controlled Term Field](../field-types/controlled-term-field.md#identifying-a-vocabulary), [Constraint Operands](../value-constraints.md#operands), [Instances: Core Structure](../instances-core.md#vocabulary-provenance) |
| `width` | [Fields: Core Structure](../fields-core.md), [Static Fields](../field-types/static-fields.md) |
