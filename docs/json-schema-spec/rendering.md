# User Interface Rendering

CEDAR’s templates can also contain markup that can drive knowledge acquisition tools.
It is used at design time to indicate rendering preferences when displaying templates,
and at instance population time to specify types of user interface elements that should
be used when generating instances from templates.

In a CEDAR template, user interface markup is contained in a field called `_ui`.
This field is present in templates, template elements, and template fields. Instances
do not contain this user interface field. The associated template is used to indicate
how populated instances are displayed.

## Template Rendering Information

CEDAR templates contain an ordered collection of template elements and fields. Since
JSON Schema does not have directives to specify field ordering we store this order in
the `_ui` field. We use a field called `order` to store this information. It contains
an array of the keys of the enclosed fields and elements in display order.

A field called `propertyLabels` maps JSON field names to customized display names for
the enclosing template or element. Similarly, an optional field called
`propertyDescriptions` is used to customize field descriptions. The optional strings
`header` and `footer` specify content above and below the form.

The [Study template](examples/study.json) displays its `pi` element as “Principal
Investigators”. The label does not change the element's own name or the key in an instance.

```json
{
  "_ui": {
    "order": ["studyTitle", "pi"],
    "propertyLabels": {
      "studyTitle": "Study Title",
      "pi": "Principal Investigators"
    },
    "propertyDescriptions": { "studyTitle": "", "pi": "" }
  }
}
```

List every child exactly once in `order`, including static fields and attribute-value groups.
Labels and descriptions may override the defaults for any of those keys. An unknown key
in either map or a missing, repeated or unknown entry in `order` prevents saving.

## Template Element Rendering Information

As with a template, a template element can have nested fields and elements so we also
need an `order` field to indicate their order. Each element supplies its own
`propertyLabels` and may include `propertyDescriptions`, `header`, and `footer`.
The [Investigator element](examples/investigator.json) has one entry.

```json
{
  "_ui": {
    "order": ["fullName"],
    "propertyLabels": { "fullName": "Full Name" },
    "propertyDescriptions": { "fullName": "The full name of a person" }
  }
}
```

## Template Field Rendering Information

By default the `schema:name` field can effectively be treated as the question, but in
some cases customized questions are desirable. Template fields also support two
additional optional fields that can be used to store question text that can be
presented to users. The `skos:prefLabel` field can store the preferred wording and
`skos:altLabel` can contain alternate wording. These properties sit on the field
alongside `_ui`. Elements can also have these labels.

```json
{
  "schema:name": "Full Name",
  "skos:prefLabel": "What is your full name?",
  "skos:altLabel": ["Name in full", "Given and family names"],
  "_ui": {
    "inputType": "textfield",
    "continuePreviousLine": true
  }
}
```

| Field UI property | Meaning |
| --- | --- |
| `inputType` | Required. Selects one of the [field types](field-types.md). |
| `hidden` | Hide the field in the form. Provide an appropriate default if an answer is needed. |
| `continuePreviousLine` | Place an input beside the preceding input. Omit for static content. |
| `inputTimeFormat` | Sets the clock format. Specify [precision and timezone](value-constraints.md#temporal-values) in `_valueConstraints`. |
| `_content`, `_size` | Supply static content and its display dimensions. |

The boolean flags `hidden` and `continuePreviousLine` default to false. Hiding a field leaves its
schema and its key in the instance unchanged.

## Static Fields and Page Breaks

A page break is a child with `@type` ending in `StaticTemplateField`. To start a new
page between `studyTitle` and `pi`, place a static field under `properties` with the
key `investigatorPage`, include its label in `propertyLabels`, and set `order` to
`["studyTitle", "investigatorPage", "pi"]`. The field definition includes the following
properties.

```json
{
  "@type": "https://schema.metadatacenter.org/core/StaticTemplateField",
  "type": "object",
  "schema:name": "Investigators",
  "_ui": { "inputType": "page-break", "_content": null },
  "additionalProperties": false
}
```

A `section-break` divides content within a page, while a `page-break` starts a new page; both take
their heading from the field definition and may leave `_content` as `null`. Because page order is
determined by the position of page breaks in `order`, the template `_ui` has no separate `pages`
property.

A `richtext` field stores HTML in `_content`. An `image` field stores a
[standalone absolute IRI](../yaml-spec/core-structure.md#standalone-absolute-iris) in `_content`,
and a `youtube` field stores a YouTube video ID there. Either an `image` or a `youtube` field may
specify pixel dimensions as `width` and `height` inside `_size`.

```json
{
  "_ui": {
    "inputType": "image",
    "_content": "https://example.org/logo.png",
    "_size": { "width": 300, "height": 120 }
  }
}
```

Static fields have neither `properties` nor `_valueConstraints`. They have no entry
in the parent's `required` array or the instance's context and collect no answer.

## Attribute-Value Fields

CEDAR also supports attribute-value fields, which allow users to dynamically add fields
to a template instance in a controlled way. For example, if we would like users to be
able to add new fields in a particular place in the form we can position an
attribute-value field in the desired location in the enclosing template or element.

Since we cannot directly specify a JSON Schema specification for an instance field
whose name is unknown, we need a level of indirection. The field specification defines
an array that contains the user-defined attribute names in an instance. This array
contains an ordered list of attribute field names. We then use a JSON Schema
`additionalProperties` specification to indicate how the values of such fields must
appear in the instance.

### The Array of Names

A field called “My User-Defined Fields” has the following structure under its parent's
`properties`. The excerpt omits the common field metadata inside `items`.

```json
{
  "My User-Defined Fields": {
    "type": "array",
    "minItems": 0,
    "items": {
      "@type": "https://schema.metadatacenter.org/core/TemplateField",
      "type": "string",
      "schema:name": "My User-Defined Fields",
      "_ui": { "inputType": "attribute-value" },
      "additionalProperties": false
    }
  }
}
```

Because the group is optional, its key is omitted from the parent's `required` list, its
`minItems` must be `0`, and it carries no `_valueConstraints`. An embedded group may set
`maxItems`, whereas a standalone attribute-value field has no upper bound.

The group key follows the same rules as any other [child key](members.md#child-and-attribute-names).
The names of the attributes have
[reservations of their own](../yaml-spec/field-types/attribute-value-field.md#reserved-attribute-names),
which keep a group distinct from an answer or a nested element when exchanged as YAML.
For example, `name` can be a user-defined attribute or a group key, but `value` can only be a group key.

### The Values and Their Property IRIs

Only the immediate parent of a group allows new names. It declares a value schema in
`additionalProperties` and a string with `format: "uri"` in
`properties.@context.additionalProperties`. An ancestor with no group of its own stays closed.
Each value has a required string or null `@value` and an optional datatype `@type`
(`xsd:boolean` is refused inside an attribute-value group; use a `boolean` field for Boolean answers).

```json
{
  "additionalProperties": {
    "type": "object",
    "properties": {
      "@value": { "type": ["string", "null"] },
      "@type": { "type": "string", "format": "uri" }
    },
    "required": ["@value"],
    "additionalProperties": false
  }
}
```

The parent also sets `additionalProperties` inside `properties` → `@context` to
`{"type": "string", "format": "uri"}`. This allows the instance author to assign an
RDF property to each new name. A template instance with two attributes named “Name”
and “Alias” could contain the following entries.

```json
{
  "@context": {
    "Name": "https://schema.org/name",
    "Alias": "https://schema.org/alternateName"
  },
  "My User-Defined Fields": ["Name", "Alias"],
  "Name": { "@value": "Frederick" },
  "Alias": { "@value": "Fred" }
}
```

A template or element may include several attribute-value groups. Every user-supplied attribute
name must be nonblank, unique within its parent, and distinct from declared child keys,
[reserved keys](structure.md#child-keys) and
[reserved attribute names](../yaml-spec/field-types/attribute-value-field.md#reserved-attribute-names).
Each listed name must have a matching sibling value object in the parent. Conversely, exactly one group must list each dynamic answer.
Its position in the array gives its display order.

Give each named attribute a property IRI in its parent's `@context`, even if its value is
`{"@value": null}`. The template defines the group and cannot reconstruct these names
or mappings. [YAML](../yaml-spec/field-types/attribute-value-field.md#in-an-instance)
carries each mapping as `propertyIri`. The ordinary save path can assign an IRI to a new
attribute. Supply it yourself for a verbatim write or direct RDF export. To delete an
attribute, remove the name, sibling value and context entry together.
