# Artifact Structure

With JSON Schema we define the structure of the primary artifacts in the CEDAR template
model. We first outline its use to define template fields, template elements, and
templates. We then describe the structure of template instances that conform to the
schema specification provided by templates.

## Schema Artifacts

A schema artifact is itself a JSON-LD document. Its `@type` identifies the kind of artifact.
Its JSON Schema `type` specifies the shape of the corresponding data. For example, the
[Investigator element](examples/investigator.json) has `@type`
`https://schema.metadatacenter.org/core/TemplateElement` and describes an `object`.

| Artifact | Single `@type` IRI | Shape described |
| --- | --- | --- |
| Template | `https://schema.metadatacenter.org/core/Template` | Object containing a complete metadata record |
| Element | `https://schema.metadatacenter.org/core/TemplateElement` | Object containing a group of fields or elements |
| Field | `https://schema.metadatacenter.org/core/TemplateField` | Value object, or a string naming an attribute in an attribute-value group |
| Static field | `https://schema.metadatacenter.org/core/StaticTemplateField` | Presentation only, with no answer in the instance |
| Value constraint | `https://schema.metadatacenter.org/core/ValueConstraint` | Standalone reusable value-rule definition (`schema:schemaVersion: "1.7.0"`), not itself a JSON Schema |

For templates, elements, and fields, the writer includes `$schema`, `type`, `title`,
`description`, `@id`, `@type`, `@context`, `_ui`, the
[names, model version, and provenance](provenance.md), and `additionalProperties`. Templates
and elements include `properties` and `required`. Fields that collect ordinary values include
`properties` and `_valueConstraints` (plus `_valueConstraintRef` when bound to a published
value constraint). A repeated child has an outer array schema with this definition under
`items`. A standalone [value constraint](value-constraints.md#standalone-value-constraint-artifacts)
omits JSON Schema wrapper keys (`$schema`, `type`, `title`, `description`, `properties`,
`required`, `additionalProperties`) and `_ui`, carrying its rules in `_valueConstraints`.

## Representing Template Fields

Template fields are used to describe an atomic piece of metadata. Informally, they correspond
to a single field in a form, which when filled out contains a single value. In principle, a
template field could be stored as a simple JSON property value, such as a string or number.
However, in many cases we would like the option to add additional metadata to describe
template fields. At a minimum, we want users to record a name and description of each field.
Hence, we use a JSON object to describe template fields.

### Literal Values

We use the JSON-LD `@value` field to hold raw literal values. For example, the
[Full Name field](examples/full-name.json) contains the full name of a person as a single
string. The following part of its definition specifies the permitted properties of the answer.

```json
{
  "type": "object",
  "_ui": { "inputType": "textfield" },
  "_valueConstraints": { "requiredValue": false },
  "properties": {
    "@type": { "type": "string", "format": "uri" },
    "rdfs:label": { "type": ["string", "null"] },
    "@value": { "type": ["string", "null"] },
    "@language": { "type": ["string", "null"], "minLength": 1 }
  },
  "required": ["@value"],
  "additionalProperties": false
}
```

A conforming instance of this template field could look as follows.

```json
{ "@value": "Ada Smith" }
```

An unfilled literal is `{"@value": null}`. A language-tagged string may carry `@language`,
for example `{"@value": "Étude", "@language": "fr"}`. Numeric, temporal, duration, and Boolean
field schemas add `"@type"` to `required`. Numeric, temporal, and duration fields store their
lexical form as a string — for example `{"@value": "42", "@type": "xsd:int"}` or
`{"@value": "PT1H30M", "@type": "xsd:duration"}`. A Boolean field uses
`"@value": { "type": ["boolean", "null"] }` and stores a native JSON boolean, such as
`{"@value": true, "@type": "xsd:boolean"}`. Keep `@type` when `@value` is `null`.

### IRI Values

The CEDAR model also distinguishes literal values from IRI values. We use the JSON-LD
`@id` field in place of the `@value` field to make this distinction. A field value cannot
contain both keys.

For example, a Home Page template field contains the URL of a page. Its value schema
allows a user-friendly label for the IRI, an optional `skos:notation` for a code or
accession, and optional vocabulary provenance (`sourceSystem`, `sourceIri`, and `version`):

```json
{
  "type": "object",
  "_ui": { "inputType": "link" },
  "_valueConstraints": { "requiredValue": false },
  "properties": {
    "@type": { "type": "string", "format": "uri" },
    "@id": { "type": "string", "format": "uri" },
    "rdfs:label": { "type": ["string", "null"] },
    "skos:notation": { "type": ["string", "null"] },
    "sourceSystem": { "type": "string", "minLength": 1 },
    "sourceIri": { "type": "string", "format": "uri" },
    "version": {
      "type": "object",
      "properties": {
        "id": { "type": "string", "minLength": 1 },
        "effectiveDate": { "type": "string" },
        "declaredVersion": { "type": "string" }
      },
      "required": ["id"],
      "additionalProperties": false
    }
  },
  "additionalProperties": false
}
```

```json
{ "@id": "https://example.org/", "rdfs:label": "Home Page" }
```

When a term is chosen from a versioned controlled vocabulary, the instance answer can record
its fill-time vocabulary provenance (`sourceSystem`, `sourceIri`, and `version`) alongside
`@id`, `rdfs:label`, and optional `skos:notation`:

```json
{
  "@id": "http://purl.obolibrary.org/obo/DOID_9351",
  "rdfs:label": "diabetes mellitus",
  "skos:notation": "DOID:9351",
  "sourceSystem": "bioportal",
  "sourceIri": "http://purl.obolibrary.org/obo/doid",
  "version": {
    "id": "63ef56df1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5",
    "effectiveDate": "2026-07-01",
    "declaredVersion": "2026-06-30"
  }
}
```

An identifier from an unversioned external authority (such as ORCID, ROR, or RRID) records
`sourceSystem` and `sourceIri` without `version`:

```json
{
  "@id": "https://orcid.org/0000-0003-3325-793X",
  "rdfs:label": "Mark Musen",
  "sourceSystem": "orcid",
  "sourceIri": "https://orcid.org/"
}
```

Inside `version`, `id` is the nonblank snapshot content hash; `effectiveDate` and
`declaredVersion` are optional display strings. See
[Controlled-Term Provenance in JSON-LD](semantics.md#controlled-term-provenance-in-json-ld)
for a complete template instance example.

The writer omits `required` on an IRI field so an unfilled field can be
`{}`. A supplied `@id` must be an IRI string. This differs from the nullable identifier of
a template or element occurrence. Vocabulary provenance keys are valid only alongside an `@id`
and have no JSON-LD `@context` mapping, so RDF conversion omits them. CEDAR's validators also
accept and shape-validate `sourceSystem`, `sourceIri`, and `version` on IRI field values when
validating instances against older published templates that predate those declarations. Use the
actual stored field schema for other optional keys: for example, the reader also understands
`skos:prefLabel` on an answer, but the value schema shown above has no such property.

### Standalone and Nested Fields

Whether an answer is required or recommended, and whether the field repeats, depends on
where it is used. In a standalone field definition with constraints the writer sets
`requiredValue` to `false` and omits `recommendedValue`. The reader rejects either flag
set to `true` there. In the Investigator element the same Full Name field has
`"_valueConstraints": {"requiredValue": true}`.

A standalone field is an object, even if a parent will collect several answers. The
[attribute-value field](rendering.md#attribute-value-fields) is the exception. Its array
holds the names of user-defined attributes.

## Representing Template Elements

Template elements can include multiple template fields and template elements. Again, we
specify that a template element must be represented as a JSON object. We can then restrict
each nested template field or template element using nested JSON Schema specifications.

The [Investigator element](examples/investigator.json) contains one nested template field
called `fullName`. Its `properties` object defines `@context`, `@id`, `@type`, and
`fullName`. Its `required` array contains `["@context", "@id", "fullName"]`. A conforming
*template element instance* could look like the following.

```json
{
  "@id": "https://example.org/people/1",
  "@context": { "fullName": "https://schema.org/name" },
  "fullName": { "@value": "Ada Smith" }
}
```

Keep the element's `@context` even when it is empty. The reader uses it to distinguish an
element occurrence from a field value. As with template fields, we do not require that
element instances contain provenance fields.

### Standalone Element Instances

An element instance can stand alone. Use the element instance reader for this
document. The writer includes `@context` (possibly empty) and `@id` (possibly
null). It can also include `@type`, `schema:name`, `schema:description`, and
creation and modification metadata. Only a template instance uses `schema:isBasedOn`.

```json
{
  "@id": null,
  "@context": {},
  "schema:name": "Address",
  "street": { "@value": "450 Serra Mall" },
  "city": { "@value": "Stanford" }
}
```

The [YAML form](../yaml-spec/instances-core.md#standalone-element-instances)
uses `type: element-instance` and groups `street` and `city` under `children`.
When converting sparse YAML to JSON, supply the element schema to restore child
property mappings and empty answers. Likewise use the template to complete a
template instance.

### Child Keys

The key under `properties` identifies a child within its parent. The same key appears in
`_ui.order`, in the instance, and in any [property mapping](semantics.md#property-mappings).
For example, the key `pi` identifies the Investigator element even though its display label
is “Principal Investigators”. Changing a label leaves the binding intact. Renaming a key
requires updating all of its uses.

Use unique, nonblank keys. A key cannot begin with `@`, take a name reserved for instance
metadata, or be `__proto__`, `constructor`, or `prototype`. The model's
[reserved child keys](../yaml-spec/templates-core.md#reserved-child-keys) also apply to
user-defined attribute names. Each nested element has its own set of keys. Only elements
and fields can be children. A template is always the root.

## Representing Templates

The representation of templates follows the same principles as template elements.
Like template elements, templates can have nested fields and elements. We require that
conforming template instances contain a `schema:isBasedOn` field to identify the template
to which they conform. Template instances must also include provenance fields.

In the [Study template](examples/study.json), `properties` contains a schema for each of
the required keys below, plus optional definitions for `@type`, `pav:derivedFrom`, and
`_annotations`.

```json
{
  "required": [
    "@context", "@id", "schema:isBasedOn", "schema:name", "schema:description",
    "pav:createdOn", "pav:createdBy", "pav:lastUpdatedOn", "oslc:modifiedBy",
    "studyTitle", "pi"
  ],
  "additionalProperties": false
}
```

Every ordinary child key is required, including a field whose answer is optional.
[Static fields and attribute-value groups](rendering.md) are excluded. By default
`additionalProperties: false` closes the object to undeclared keys. An attribute-value
field changes this rule for its immediate parent.

## Multiple Values and Repeated Elements

Some fields can also contain multiple values. In the CEDAR model these multiple values
are stored as an array of objects containing `@value` or `@id` fields.

```json
{
  "codes": [{ "@value": "O1" }, { "@value": "O2" }],
  "terms": [{ "@id": "https://example.org/A1" }, { "@id": "https://example.org/A2" }]
}
```

For a repeated field or element, put `"type": "array"`, `minItems`, and any `maxItems`
on the wrapper. Place the complete single-occurrence schema under `items`. The writer
states `minItems` explicitly, using zero if no minimum was given. Omit `maxItems` when
there is no upper bound. A field with no entries and a minimum of zero can be written
as `[]`. An array of answers contains objects of one kind. Do not mix fields, elements,
or bare nulls in the same array.

For example, an investigation can have between one and four principal investigators.
The following excerpt from `properties.pi` shows the bounds and the start of the
[embedded element definition](examples/investigator.json).

```json
{
  "type": "array",
  "minItems": 1,
  "maxItems": 4,
  "items": {
    "@type": "https://schema.metadatacenter.org/core/TemplateElement",
    "type": "object",
    "schema:name": "Investigator",
    "required": ["@context", "@id", "fullName"]
  }
}
```

Even a single investigator appears in an array in the
[complete instance](examples/study-instance.json). The bounds count occurrences.
Whether a particular answer is filled in is a separate
[value constraint](value-constraints.md#general-value-constraints).
