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

An attribute-value field is represented differently from other fields in instances. Its
values do not sit under the instance's `children`. Instead the field's `key` becomes a
top-level key of the instance, and beneath it each attribute the author supplied is paired
with its value. Those attribute names are chosen by the author at fill-in time, not fixed by
the template.

```yaml
type: instance
name: "SDY232"
isBasedOn: "https://repo.metadatacenter.org/templates/ec3f500"
children:
  study-name:
    value: "Cardiology cohort"
extra-attributes:
  Batch Number:
    value: "3"
  Freezer ID:
    value: "F-12"
```

Each attribute name must be nonblank and unique across the parent, including its
declared children and other groups. In [JSON](../../json-schema-spec/rendering.md#attribute-value-fields)
the group holds the ordered names, each name identifies a sibling literal value,
and the instance's `@context` holds its property IRI. YAML omits that context.
Keep the JSON context when specific user-supplied property IRIs must be retained.

An instance can have several groups at the same level. Each group must match an
attribute-value field declared by that parent. Put each attribute in exactly one
group. Here the template declares both `extra-attributes` and `storage-details`.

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
