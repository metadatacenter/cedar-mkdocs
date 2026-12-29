# Attribute-Value Field

An attribute-value field collects a set of user-supplied attribute/value pairs. The instance
author names each attribute and gives its value, so the field suits metadata whose
properties are not known when the template is designed. In YAML its `type` is
`attribute-value-field`.

The definition takes no type-specific keys, since the attribute names are not known until the
instance is filled in. The group is inherently repeatable. In `configuration` omit
`multiple`, use `minItems: 0`, and optionally set `maxItems`. An optional `propertyIri`
on the group is separate from the property IRIs assigned to its individual attributes.

```yaml
- key: "extra-attributes"
  type: attribute-value-field
  name: "Additional Characteristics"
```

## In an Instance

The template defines the group. The person filling in the form names the attributes
within it. In YAML, the group's `key` sits alongside `children` in the template or
element instance. Each attribute appears under the group by name.

```yaml
type: instance
name: "SDY232"
isBasedOn: "https://repo.metadatacenter.org/templates/ec3f500"
children:
  study-name:
    value: "Cardiology cohort"
extra-attributes:
  Batch Number:
    propertyIri: "https://example.org/batchNumber"
    value: "3"
  Freezer ID:
    value: "F-12"
  Collection Date:
    propertyIri: "https://example.org/collectionDate"
    datatype: "xsd:date"
```

In [JSON](../../json-schema-spec/rendering.md#attribute-value-fields), the group
lists the attribute names in order. Each name identifies a sibling value object
and a property IRI in the instance's `@context`. In YAML, `propertyIri` on the
attribute preserves that mapping. For example, `Batch Number` uses
`https://example.org/batchNumber` as its RDF predicate. For a new attribute such
as `Freezer ID`, CEDAR can assign a property IRI on save. Supply one explicitly
for direct RDF export or a verbatim write.

The author has named `Collection Date` but has yet to enter a date. To preserve
an unanswered attribute in full or compact YAML, keep its `propertyIri` and any
`datatype` and omit `value`. The corresponding JSON value is
`{"@value": null, "@type": "xsd:date"}`. Some converters omit unanswered
attributes. When using one of those versions, keep the original JSON because
the template cannot restore an attribute's name, mapping or datatype.

An instance can have several groups at the same level. Each group must match an
attribute-value field declared by that parent. Each attribute belongs to exactly
one group and needs a nonblank name unique across the parent's declared children
and all its groups. Here the template declares both `extra-attributes` and
`storage-details`.

```yaml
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

An attribute-value field's `key` is written beside its parent's own keys rather than under
`children`, so it may not be one of them. The reserved keys depend on the parent. In a
template, the field sits beside every key of the instance: `type`, `name`, `description`,
`id`, `instanceType`, `isBasedOn`, `derivedFrom`, `children`, [`annotations`](../annotations.md), `createdOn`,
`createdBy`, `modifiedOn` and `modifiedBy`. In an element, the field sits beside the keys of an
element instance, which can be written nested in its parent or on its own, so it may take none of
the keys of either form: `type`, `name`, `description`, `id`, `instanceType`, `children`,
`createdOn`, `createdBy`, `modifiedOn` and `modifiedBy`.

These reservations add to the [reserved child keys](../templates-core.md#reserved-child-keys)
that apply to every field and element. The attribute names an instance author supplies are
subject only to the latter. An attribute may be called `type`, for example, because it is
written beneath the field's `key`.

An attribute name such as `Shelf` gets its property IRI from the instance's
JSON-LD context. Under `annotations`, each key supplies the property IRI
directly and must be a standalone absolute IRI accepted by CEDAR.
