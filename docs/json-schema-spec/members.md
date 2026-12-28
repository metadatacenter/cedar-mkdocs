# JSON Members and Validation

A template makes two promises. It describes what a form asks for and how each answer
will be interpreted. In the [Study template](examples/study.json), `pi` names an element,
its array schema permits several investigators, and its property mapping gives the
relationship between the study and each investigator. Removing any of those pieces
changes what the form can record or what the resulting graph says.

## Checking a Document

First check the definition against the matching [meta-schema](#downloadable-meta-schemas).
Then check the completed instance against that definition. Finally, check relationships
between keys, including display order, attribute ownership and the property IRIs used
for RDF. A general Draft 4 validator alone cannot establish these relationships.

Closure applies at each level. The meta-schema controls which keys may appear in the
template. The template's `additionalProperties` controls which answers may appear in a
record. Each element, field value and context definition has its own rules. A closed
root alone leaves nested objects unconstrained.

## Definition Members

All definitions carry `@id`, `@type`, `schema:name`, `schema:description`,
`schema:schemaVersion`, `pav:createdOn`, `pav:createdBy`, `pav:lastUpdatedOn`
and `oslc:modifiedBy`. Some required keys permit a null value. For example,
a new template can have `"@id": null`. An omitted key and a null value are different.

Templates, elements and fields also carry `$schema`, `type`, `title`, `description`,
`_ui` and `additionalProperties`. Their `$schema` is
`http://json-schema.org/draft-04/schema#`. Use the following members in addition
to those common keys.

| Definition | Additional members |
| --- | --- |
| Template or element | `@context`, `properties` and `required`. Each child sits under its own key in `properties`. |
| Literal field | `@context`, `properties` and `_valueConstraints`. Use `required` for the value keys. A bound field also carries `_valueConstraintRef`. |
| IRI field | `@context`, `properties` and `_valueConstraints`. The answer may be empty, so the writer omits `required`. |
| Static field | The meta-schema allows `@context` and `properties`. The field collects no answer. |
| Attribute-value field | `@context`. The group lists names. Its parent defines the answer shape. |
| Standalone value constraint | `@context` and `_valueConstraints`. It has no JSON Schema wrapper or `_ui`. |

Definitions may also carry `schema:identifier`, `bibo:status`, `pav:version`,
`pav:previousVersion`, `pav:derivedFrom` and `_annotations`. Elements, fields and
standalone constraints can have `skos:prefLabel` and `skos:altLabel`. See
[versions and provenance](provenance.md) and the [field-specific rules](value-constraints.md).

A repeated child has a separate wrapper containing `type: "array"`, `minItems`,
optional `maxItems` and `items`. The child definition goes inside `items`.
The wrapper has no extra metadata of its own.

## Instance Members

The first nine names in the template's `required` array appear in this order,
followed by the keys of the ordinary fields and elements.

```json
[
  "@context", "@id", "schema:isBasedOn", "schema:name", "schema:description",
  "pav:createdOn", "pav:createdBy", "pav:lastUpdatedOn", "oslc:modifiedBy"
]
```

A template instance may also have `@type`, `pav:derivedFrom` and `_annotations`.
An element occurrence begins its required list with `@context` and `@id` and
adds its ordinary children. It may have `@type` and `_annotations`. The
[standalone element form](structure.md#standalone-element-instances) also carries
descriptive metadata. Neither kind of instance declares `$schema`.

An optional answer still has a slot. Use `{"@value": null}` for an unanswered
text field, `{}` for an unanswered link or controlled term, and an array for
a repeated child. Keep the required datatype on a typed placeholder. For populated
[values](structure.md#representing-template-fields), use `@value` for a literal
or `@id` for a resource. A field's own schema determines which other members
it accepts, including `@type`, `@language`, resource labels, notation and
[vocabulary provenance](structure.md#iri-values).

## Child and Attribute Names

Child keys are unique within their parent and cannot be blank, start with `$`
or contain a period. Both child keys and runtime attribute names must avoid
the [reserved names](../yaml-spec/templates-core.md#reserved-child-keys), including
names beginning with `@`, instance metadata keys and JavaScript object internals.
An attribute-value group's own key also avoids the [YAML metadata keys of its
parent](../yaml-spec/field-types/attribute-value-field.md#reserved-keys).

* Put every declared child in `_ui.order` exactly once. Only those keys can have
  entries in `_ui.propertyLabels` and `_ui.propertyDescriptions`.
* Include ordinary children in `required`. Exclude static fields and attribute-value groups.
* Close each container and its context with `additionalProperties: false`. Only a
  direct parent of an [attribute-value group](rendering.md#attribute-value-fields)
  uses the two dynamic schemas. Every attribute name belongs to one group, has a
  sibling value and, when populated, needs a property IRI.
* Use [annotations](semantics.md#annotations) for additional facts about an object.
  Each entry pairs an absolute predicate IRI with one string `@value` or one
  absolute `@id`. Map `_annotations` to the string `@nest` locally. A separate
  member named `@nest` is invalid.

## Instance Contexts

The [standard namespace bindings](semantics.md#namespace-prefixes) give the
meaning of the prefixes. A template requires `xsd`, `pav`, `schema` and `oslc`
at the root of an instance. The writer also supplies `rdfs` and `skos`.
Keep the prefix when using a prefixed term. These six prefixes have the same
meaning in every nested element, including those with attribute-value groups.
For example, changing `xsd` in one investigator's context would change the
datatype of that person's dates. A child named `xsd` can use only the standard
XML Schema namespace as its property IRI.

Each of the following term definitions contains only the indicated `@type`.

| Terms | Definition | Presence |
| --- | --- | --- |
| `schema:isBasedOn`, `pav:createdBy`, `oslc:modifiedBy` | `{"@type":"@id"}` | Required |
| `schema:name`, `schema:description` | `{"@type":"xsd:string"}` | Required |
| `pav:createdOn`, `pav:lastUpdatedOn` | `{"@type":"xsd:dateTime"}` | Required |
| `pav:derivedFrom` | `{"@type":"@id"}` | Required for a derivation link |
| `rdfs:label`, `skos:notation` | `{"@type":"xsd:string"}` | Supplied by the writer |

Child mappings bind names to property IRIs. Each populated answer must have a
mapping in scope, and each context must include its own required entries.
A local `@language` default is allowed only when the template declares it.
Use a language tag on an individual text answer to describe that answer.
A group can have its own property IRI if its parent schema declares the
mapping. The group IRI never replaces the individual attributes' IRIs.
Pass the template when [exporting mapped groups](../cedar-model/rdf-serialization.md#conversion-in-code).
The [YAML representation](../yaml-mapping.md) puts a declared child's mapping in
`configuration.propertyIri` and reconstructs the standard terms on conversion.

## Reading Older Documents

Readers can open some documents that the current save rules reject. For example,
an old template can omit both `required` and `additionalProperties` inside a
standard term declaration. The instance term still has to match the table.
A reader can also recover a child missing from display order. Review its position
before resaving. For occurrence annotations, first regenerate an old element that
lacks the optional annotation declarations. See also the
[YAML compatibility rules](../yaml-spec/core-structure.md#keys-outside-the-form).

## Downloadable Meta-Schemas

These files are the Draft 4 inputs to the validator at revision
[`b15456f`](https://github.com/metadatacenter/cedar-model-validation-library/tree/b15456f/src/main/resources).
The [manifest](schemas/b15456f/manifest.json) gives the full revision and SHA-256
digest of each file. The revision identifies these validation rules independently
of an artifact's `schema:schemaVersion`.

| Check | Meta-schema |
| --- | --- |
| Container | [Template](schemas/b15456f/template-meta-schema.json) or [element](schemas/b15456f/element-meta-schema.json) |
| Field | [Literal](schemas/b15456f/literal-field-meta-schema.json), [IRI](schemas/b15456f/iri-field-meta-schema.json) or [static](schemas/b15456f/static-field-meta-schema.json) |
| Repeated field, including an attribute-value group | [Multi-instance field](schemas/b15456f/multi-instance-field-meta-schema.json) |
| Reusable constraint | [Standalone value constraint](schemas/b15456f/value-constraint-meta-schema.json) |

To check an instance, use the actual template or element as its schema.
Enable format checks and apply the [model validation rules](../developer-guide/cedar-artifact-validation-architecture.md)
before relying on a save decision.
