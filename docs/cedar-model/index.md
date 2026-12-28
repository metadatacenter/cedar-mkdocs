# CEDAR Model

The [CEDAR model](../yaml-spec/cedar-model.md) defines the structure and meaning of
metadata. A template specifies the information to record about a resource, such as a
study, a dataset, or a specimen. An instance records the metadata for a particular
resource and identifies the template to which it conforms.

A template organizes fields and elements. Each field specifies a kind of value and
may constrain the values it accepts, either directly or by reference to a reusable
[value constraint](../yaml-spec/value-constraints.md). An element groups related
fields and elements. For example, a study can have several investigators, each with
a name, an affiliation, and an identifier. Repeating the Investigator element
preserves the association among those values for each person.

<a id="following-one-answer-through-the-model"></a>

## Property Mappings

A field has a key within its parent and a label for display. A property IRI
identifies the relationship the field expresses. In the
[Study template](../json-schema-spec/examples/study.json), the field labeled
*Study Title* has the key `studyTitle` and maps to the Dublin Core title property,
`http://purl.org/dc/terms/title`.

| Representation | Study Title |
| --- | --- |
| [YAML definition](../yaml-spec/rdf-mapping.md) | The field's `configuration.propertyIri` specifies the title property. |
| [JSON Schema](../json-schema-spec/semantics.md#property-mappings) | The template defines `properties.studyTitle` and constrains the mapping in the instance context. |
| [JSON-LD instance](../json-schema-spec/examples/study-instance.json) | The instance maps `studyTitle` to the property IRI in `@context` and records `{"@value": "A study of sleep"}`. |
| [RDF graph](rdf-serialization.md#the-instance-graph) | The title property relates the instance IRI to the literal `"A study of sleep"`. |

In the Resource Description Framework (RDF), a query for the Dublin Core title
property retrieves titles across instances of any template that uses this
mapping, regardless of the local key or display label.

<a id="choosing-a-representation"></a>

## Representations of the Model

YAML and JSON can represent both schema artifacts and instances. The RDF
specification describes the graph expressed by an instance and its serialization
for exchange with other systems.

| Specification | Scope |
| --- | --- |
| [YAML Specification](../yaml-spec/index.md) | Definitions and instances in a form suitable for reading and authoring by hand. |
| [JSON Schema Specification](../json-schema-spec/index.md) | The structure, semantics, and validation of CEDAR artifacts, including JSON-LD instances. |
| [YAML and JSON Schema Mapping](../yaml-mapping.md) | Correspondence between the two representations and the information required for conversion. |
| [RDF Serialization](rdf-serialization.md) | The graph expressed by an instance, its representation in Turtle and N-Quads, and the available export methods. |

The instance and the template identified by `schema:isBasedOn` together preserve the
information needed for editing and validation. Some of that information, including
field order and value constraints, has no counterpart in the instance graph.
