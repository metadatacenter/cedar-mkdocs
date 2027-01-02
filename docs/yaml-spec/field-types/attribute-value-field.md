# Attribute-Value Field

An attribute-value field collects a set of user-supplied attribute/value pairs. The instance
author names each attribute and gives its value, so the field suits metadata whose
properties are not known when the template is designed. In YAML its `type` is
`attribute-value-field`.

The definition takes no type-specific keys, since the attribute names are not known until
the instance is filled in. The group is inherently repeatable, so its `configuration`
cannot take `multiple`. Its `minItems` is `0` (omitted by writers), and `maxItems` is optional. An optional
`propertyIri` on the group is separate from the property IRIs assigned to its individual
attributes.

```yaml
- key: "extra-attributes"
  type: attribute-value-field
  name: "Additional Characteristics"
```

## In an Instance

The template defines the group. The person filling in the form names the attributes
within it. In YAML, the group sits under `children` by its `key`, as any other child does, and each
attribute appears under the group by name.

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
      propertyIri: "https://example.org/batchNumber"
    Freezer ID:
      value: "F-12"
    Collection Date:
      datatype: xsd:date
      propertyIri: "https://example.org/collectionDate"
```

CEDAR writes the groups after the other children and leaves out a group that has no attributes. A
reader accepts them in any order.

An attribute is always a literal string. Its text is the `value`, and it can also state a `language`
or a `datatype`. A reader refuses an attribute with an `id`, and readers and validation refuse
`datatype: xsd:boolean` inside an attribute-value group (use a [`boolean-field`](boolean-field.md)
for Boolean answers). To record a web address, write it as the `value` with `datatype: xsd:anyURI`.

Every stored attribute needs a property mapping at the level where it
appears. In this record, `Batch Number` uses `https://example.org/batchNumber`
as its predicate. A normal save can assign the missing IRI for a new
attribute such as `Freezer ID`. Supply `propertyIri` explicitly as a
[standalone absolute IRI](../core-structure.md#standalone-absolute-iris)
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
children:
  extra-attributes:
    Batch Number:
      value: "3"
  storage-details:
    Freezer ID:
      value: "F-12"
    Shelf:
      value: "4"
```

## Reserved Attribute Names

A group shares `children` with answers and nested elements. A reader tells them apart by the keys each
mapping has, so an attribute cannot take a key that an answer or a nested element can have. CEDAR
refuses an attribute with one of these names:

- `value`, `id`, `label`, `notation`, `language`, `datatype`, `instanceType` and `vocabulary`, which
  describe an answer;
- `type`, `children` and `annotations`, which describe a nested element.

The comparison is exact and case-sensitive, so `Language` and `Value` are allowed. The rule applies to
JSON as well, so that every stored instance can be written as YAML.

An attribute also cannot take one of the [reserved child keys](../templates-core.md#reserved-child-keys)
that begin with `@`, identify CEDAR metadata or name a runtime object property. Unlike a child key, it
may begin with `$` or contain a period.

The `key` of the attribute-value field itself has no further restrictions. It follows the same rules as
the key of any other child, so a group may be called `type` or `name`.

An attribute name such as `Shelf` is a label whose RDF predicate is bound separately via
`propertyIri`. Under `annotations`, by contrast, each key supplies the property IRI directly
and must be a [standalone absolute IRI](../core-structure.md#standalone-absolute-iris), as `propertyIri` must be.
