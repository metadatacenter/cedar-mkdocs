# Attribute-Value Field

An attribute-value field collects a set of user-supplied attribute/value pairs. The instance
author names each attribute and gives its value, so the field suits metadata whose
properties are not known when the template is designed. In YAML its `type` is
`attribute-value-field`.

The definition takes no type-specific keys, since the attribute names are not known until
the instance is filled in. The group is inherently repeatable, so its `configuration`
cannot take `multiple`. Use `minItems: 0`, and optionally set `maxItems`. An optional
`propertyIri` on the group is separate from the property IRIs assigned to its individual
attributes.

```yaml
- key: "extra-attributes"
  type: attribute-value-field
  name: "Additional Characteristics"
```

## In an Instance

The template defines the group. The person filling in the form names the attributes
within it. In YAML, the template or element instance that holds the group writes it under
`attributeGroups`, a mapping that sits alongside `children`. The group appears there by its
`key`, and each attribute appears under the group by name.

```yaml
type: instance
name: "SDY232"
isBasedOn: "https://repo.metadatacenter.org/templates/ec3f500"
children:
  study-name:
    value: "Cardiology cohort"
attributeGroups:
  extra-attributes:
    Batch Number:
      propertyIri: "https://example.org/batchNumber"
      value: "3"
    Freezer ID:
      value: "F-12"
    Collection Date:
      propertyIri: "https://example.org/collectionDate"
      datatype: xsd:date
```

An instance with no group omits `attributeGroups`. A reader refuses a group written directly
beside `children`, and its message names `attributeGroups`.

Every stored attribute needs a property mapping at the level where it
appears. In this record, `Batch Number` uses `https://example.org/batchNumber`
as its predicate. A normal save can assign the missing IRI for a new
attribute such as `Freezer ID`. Supply an absolute `propertyIri` explicitly
for direct RDF export or a verbatim write. The group's own mapping cannot
serve as a substitute.

In the example, the author has named `Collection Date` but has yet to enter a date. To
preserve an unanswered attribute in full or compact YAML, keep its `propertyIri` and any
`datatype` and omit `value`, because the template cannot restore a user-supplied attribute's
name, property mapping, or datatype.

An instance can have several groups at the same level. Each group must match an
attribute-value field declared by that parent. Each attribute belongs to exactly
one group and needs a nonblank name unique across the parent's declared children
and all its groups. Here the template declares both `extra-attributes` and
`storage-details`.

```yaml
attributeGroups:
  extra-attributes:
    Batch Number:
      value: "3"
  storage-details:
    Freezer ID:
      value: "F-12"
    Shelf:
      value: "4"
```

## Reserved Keys

CEDAR refuses an attribute-value field whose `key` is one of the metadata keys of an instance.
The reserved keys depend on the field's parent. In a template they are `type`, `name`,
`description`, `id`, `instanceType`, `isBasedOn`, `derivedFrom`, `children`,
[`annotations`](../annotations.md), `createdOn`, `createdBy`, `modifiedOn` and `modifiedBy`. In an
element they are the same keys without `isBasedOn` and `derivedFrom`, which an element instance
does not carry.

These reservations add to the [reserved child keys](../templates-core.md#reserved-child-keys)
that apply to every field and element. The names an instance author gives to attributes are less
restricted. An attribute may be called `type`, for example. It may also begin with `$` or contain
a period, which a child key may not. The other reserved child keys are refused as attribute
names too.

An attribute name such as `Shelf` is a label whose RDF predicate is bound separately via
`propertyIri`. Under `annotations`, by contrast, each key supplies the property IRI directly
and must be a standalone absolute IRI accepted by CEDAR.
