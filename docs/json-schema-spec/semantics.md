# Artifact Semantics

JSON Schema is useful for defining structural restrictions on JSON documents. It can also be
used to specify basic type restrictions on field values. To describe what the properties and
values mean, CEDAR uses [JSON-LD](https://www.w3.org/TR/json-ld11/) to add semantic markup
to the templates and instances.

The `@context` field is used to define prefixes for controlled vocabularies and to map JSON
properties to controlled vocabularies. The `@type` field indicates the semantic type of a
JSON object. The `@id` field gives a unique identifier to a JSON object instance.

## Schema and Instance Contexts

The [Study template](examples/study.json) contains two different uses of `@context`.
The first describes the template itself. The second is a JSON Schema specification for
the context that must appear in the [Study instance](examples/study-instance.json).

| Location | Purpose | Example |
| --- | --- | --- |
| Template `@context` | Interpret the template's own metadata | `"schema:name": {"@type": "xsd:string"}` |
| Template `properties` → `@context` → `properties` | Constrain the mappings an instance can state | `"studyTitle": {"enum": ["http://purl.org/dc/terms/title"]}` |
| Instance `@context` | Map the instance's property names to IRIs | `"studyTitle": "http://purl.org/dc/terms/title"` |

### Namespace Prefixes

The following prefixes have fixed meanings in the generated contexts. Use the namespace
IRIs exactly as written, including the scheme and final slash or hash.

| Prefix | Namespace IRI | Used for |
| --- | --- | --- |
| `schema` | `http://schema.org/` | Names, descriptions, model version, and template reference |
| `xsd` | `http://www.w3.org/2001/XMLSchema#` | Datatypes |
| `pav` | `http://purl.org/pav/` | Provenance and versions |
| `oslc` | `http://open-services.net/ns/core#` | Last modifier |
| `bibo` | `http://purl.org/ontology/bibo/` | Publication status |
| `rdfs` | `http://www.w3.org/2000/01/rdf-schema#` | Value labels |
| `skos` | `http://www.w3.org/2004/02/skos/core#` | Preferred and alternate labels, notation |

The writer includes `xsd`, `pav`, `bibo`, `oslc`, and `schema` for templates and elements.
An ordinary field or standalone [value constraint](value-constraints.md#standalone-value-constraint-artifacts)
adds `skos`. Static fields use `schema`, `pav`, `bibo`, and `oslc`. An optional `@language` in
the schema artifact's context gives its language.

A schema artifact's context must state each of these prefixes with its fixed IRI. Every context
except a static field's must also define `schema:name`, `schema:description`, `pav:createdOn`,
`pav:createdBy`, `pav:lastUpdatedOn`, and `oslc:modifiedBy`. An ordinary field and a value
constraint also define `skos:prefLabel` and `skos:altLabel`. Each definition has exactly one
member, `@type`. The context can hold no other entry except `@language` and, where the artifact
has annotations, `_annotations`. Two omissions are valid. A field or a value constraint can leave
out `bibo`, and a static field can leave out its whole `@context`. The validator and the strict
JSON readers refuse an artifact that breaks these rules.

The template requires the instance context to declare `xsd`, `pav`, `schema`, and `oslc`,
along with definitions for the seven required metadata properties below. The writer
also supplies `rdfs`, `skos`, and definitions for `rdfs:label`, `skos:notation`, and
`pav:derivedFrom`. Each of these ten definitions has exactly one member, `@type`.
For example, `{"@type": "@id"}` makes the template link an IRI. An empty definition
can turn the link into text and an added `@id` can change the predicate. Both forms
are invalid.
See the [complete list](members.md#instance-contexts).

```json
{
  "schema:isBasedOn": { "@type": "@id" },
  "schema:name": { "@type": "xsd:string" },
  "schema:description": { "@type": "xsd:string" },
  "pav:createdOn": { "@type": "xsd:dateTime" },
  "pav:createdBy": { "@type": "@id" },
  "pav:lastUpdatedOn": { "@type": "xsd:dateTime" },
  "oslc:modifiedBy": { "@type": "@id" }
}
```

The JSON Schema for `schema:isBasedOn` checks that the value is a string with
`"format": "uri"`. Its context definition tells an RDF processor how to interpret
that string.

## Property Mappings

Nested elements and fields can have additional context specifications to ensure property
assignments are made. For example, if a template contains a `studyTitle` field and we
would like to map that name to the Dublin Core title property, we can add it to the
template's instance context definition. The following excerpt also maps `pi` to the
property relating a study to its principal investigators.

```json
{
  "properties": {
    "@context": {
      "type": "object",
      "properties": {
        "studyTitle": { "enum": ["http://purl.org/dc/terms/title"] },
        "pi": { "enum": ["https://example.org/hasPI"] }
      }
    }
  }
}
```

Each child mapping uses a single-entry `enum` whose property IRI is a
[standalone absolute IRI](../yaml-spec/core-structure.md#standalone-absolute-iris). The writer
adds the mapped ordinary child keys to the context's own `required` array. The instance
therefore contains the following assignments alongside the standard context entries.

```json
{
  "@context": {
    "studyTitle": "http://purl.org/dc/terms/title",
    "pi": "https://example.org/hasPI"
  }
}
```

An element has a local context for its own children. In the Study example each investigator
maps `fullName` to `https://schema.org/name`. If a child has no assigned property IRI, the
writer leaves its mapping out. The repository can assign one when the schema is uploaded.
Deriving an IRI from the display label would change the meaning of the data whenever the
label changed.

## Instance Types

Template and element instances can also contain an optional `@type` field, which can
contain one or more [standalone absolute IRIs](../yaml-spec/core-structure.md#standalone-absolute-iris) that provide type information for the associated instance.
For example, the Study template has type `https://schema.metadatacenter.org/core/Template`.
Its instances can have type `https://example.org/Study`.

The template's `properties` → `@type` uses `oneOf` to accept a single IRI or a nonempty
array of distinct IRIs. To restrict the types, the writer places the same allowed IRIs in
the single-value `enum` and the array's `items.enum`. The reader takes the list from the
first alternative. Without a restriction both enumerations are omitted.

```json
{
  "oneOf": [
    { "type": "string", "format": "uri", "enum": ["https://example.org/Study"] },
    {
      "type": "array",
      "minItems": 1,
      "items": { "type": "string", "format": "uri", "enum": ["https://example.org/Study"] },
      "uniqueItems": true
    }
  ]
}
```

A restriction on the permitted types applies when `@type` is present. The writer requires
`@context` and `@id` on an occurrence and leaves `@type` optional.

### Answer Types

A field schema can restrict the `@type` of its answers in the same way, which lets a field say
what kind of thing each answer is. Its `properties` → `@type` takes the `oneOf` form shown for a
template, with the permitted IRIs in both enumerations. The
[YAML form](../yaml-spec/fields-core.md#answer-type) writes the list as the field's `instanceType`.

The meaning of the IRI follows from the answer. On an [IRI value](structure.md#iri-values) it is
the class of the resource that `@id` identifies.

```json
{
  "@id": "https://example.org/people/1",
  "rdfs:label": "Ada Smith",
  "@type": "https://schema.org/Person"
}
```

On a [literal](structure.md#literal-values), JSON-LD reads `@type` as the datatype, so the class
stands where a datatype such as `xsd:string` would.

```json
{ "@value": "liver", "@type": "http://purl.obolibrary.org/obo/UBERON_0000479" }
```

The restriction applies when `@type` is present, and an answer can leave `@type` out. An editor
can also write the field's class on an answer slot that nobody has filled. An IRI field then
holds `{"@type": "https://schema.org/Person"}`, and a literal field holds `"@value": null` beside
the class. Numeric, temporal, duration and Boolean fields require their XSD datatype in `@type`,
so their schemas take no such restriction.

## Additional Artifact Metadata

In some cases, users need to attach additional metadata to their artifacts. Examples
include the identifier used to refer to the artifact in an external system and the
identifier of the organization responsible for the artifact.

### Annotations

An annotation records a fact about the object that carries it. A template, element,
field, standalone [value constraint](value-constraints.md#standalone-value-constraint-artifacts),
template instance, or element instance can carry an `_annotations` object.
Each annotation key must be a [standalone absolute IRI](../yaml-spec/core-structure.md#standalone-absolute-iris).
It identifies the property in full, independently of the prefixes in `@context`.

The following excerpt records a protocol number as text and links to the
organization that issued it. The [YAML example](../yaml-spec/annotations.md)
uses the same two property IRIs.

```json
{
  "@context": {"_annotations": "@nest"},
  "_annotations": {
    "https://example.org/protocolId": {
      "@value": "0904"
    },
    "https://example.org/organization": {
      "@id": "https://example.org/org/7"
    }
  }
}
```

The value of each property is an object with exactly one member. Use `@value`
for a string such as `"0904"` or `@id` for an absolute IRI such as
`https://example.org/org/7`.

Each object with one or more annotations must map `_annotations` to `@nest` in
its own `@context`, including a nested element with annotations. This tells
JSON-LD to read the properties as facts about that object. An empty
`_annotations` object needs no mapping.

In a template, `properties._annotations` describes the structure of annotations
on an instance. CEDAR also checks each property IRI and value when it validates
the instance. An element definition declares the same optional pair of
instance properties as a template. Each occurrence can supply its own annotations,
including in a list. The template's own annotations sit at the top level, outside
`properties` and the form's `_ui.order`. See
[Annotations on a Record](../cedar-model/rdf-serialization.md#annotations-on-a-record)
for the corresponding RDF and the separate treatment of annotations on definitions.

## A Complete Template Instance

Here is a JSON-LD template instance representing a study. Compare the two identifiers.
The top-level `@id` identifies the record, while `schema:isBasedOn` identifies the
[template](examples/study.json) that defines the record. The investigator has a separate
identifier and a local mapping for `fullName`.

```json
{
  "@id": "https://repo.metadatacenter.org/template-instances/6677",
  "@type": "https://example.org/Study",
  "schema:name": "Study metadata",
  "schema:description": "",
  "studyTitle": {"@value": "A study of sleep"},
  "pi": [
    {
      "@id": "https://example.org/people/1",
      "fullName": {"@value": "Ada Smith"},
      "@context": {"fullName": "https://schema.org/name"}
    }
  ],
  "@context": {
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "pav": "http://purl.org/pav/",
    "schema": "http://schema.org/",
    "oslc": "http://open-services.net/ns/core#",
    "skos": "http://www.w3.org/2004/02/skos/core#",
    "rdfs:label": {"@type": "xsd:string"},
    "schema:isBasedOn": {"@type": "@id"},
    "schema:name": {"@type": "xsd:string"},
    "schema:description": {"@type": "xsd:string"},
    "pav:derivedFrom": {"@type": "@id"},
    "pav:createdOn": {"@type": "xsd:dateTime"},
    "pav:createdBy": {"@type": "@id"},
    "pav:lastUpdatedOn": {"@type": "xsd:dateTime"},
    "oslc:modifiedBy": {"@type": "@id"},
    "skos:notation": {"@type": "xsd:string"},
    "studyTitle": "http://purl.org/dc/terms/title",
    "pi": "https://example.org/hasPI"
  },
  "schema:isBasedOn": "https://repo.metadatacenter.org/templates/4353",
  "pav:createdOn": null,
  "pav:createdBy": null,
  "pav:lastUpdatedOn": null,
  "oslc:modifiedBy": null
}
```

### Controlled-Term Provenance in JSON-LD

When a template instance records controlled-term or external-authority answers, each IRI value
can carry `sourceSystem`, `sourceIri`, and (for versioned vocabularies) `version` (`id`,
`effectiveDate`, and `declaredVersion`) directly beside `@id`, `rdfs:label`, and
`skos:notation`. Compare the
[same instance in YAML](../yaml-spec/instances-core.md#vocabulary-provenance):

```json
{
  "@id": "https://repo.metadatacenter.org/template-instances/8d2c4f7a-5e1b-4a93-9c60-3f7b1e8a2d45",
  "schema:name": "Clinical specimen 042",
  "schema:description": "",
  "disease": {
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
  },
  "investigator": {
    "@id": "https://orcid.org/0000-0003-3325-793X",
    "rdfs:label": "Mark Musen",
    "sourceSystem": "orcid",
    "sourceIri": "https://orcid.org/"
  },
  "visits": [
    {
      "@id": "https://repo.metadatacenter.org/template-element-instances/6f1e9a3b-2c7d-4b58-8e04-1a9d3c7b5e62",
      "species": {
        "@id": "http://purl.obolibrary.org/obo/NCBITaxon_9606",
        "rdfs:label": "Homo sapiens",
        "skos:notation": "NCBITaxon:9606",
        "sourceSystem": "bioportal",
        "sourceIri": "http://purl.obolibrary.org/obo/ncbitaxon",
        "version": {
          "id": "b7c1d2e3f4a5968778695a4b3c2d1e0f9a8b7c6d5e4f30211203f4e5d6c7b8a9",
          "effectiveDate": "2025-12-05",
          "declaredVersion": "1.40"
        }
      },
      "@context": {
        "species": "https://schema.metadatacenter.org/properties/species"
      }
    }
  ],
  "@context": {
    "rdfs": "http://www.w3.org/2000/01/rdf-schema#",
    "xsd": "http://www.w3.org/2001/XMLSchema#",
    "pav": "http://purl.org/pav/",
    "schema": "http://schema.org/",
    "oslc": "http://open-services.net/ns/core#",
    "skos": "http://www.w3.org/2004/02/skos/core#",
    "rdfs:label": { "@type": "xsd:string" },
    "schema:isBasedOn": { "@type": "@id" },
    "schema:name": { "@type": "xsd:string" },
    "schema:description": { "@type": "xsd:string" },
    "pav:derivedFrom": { "@type": "@id" },
    "pav:createdOn": { "@type": "xsd:dateTime" },
    "pav:createdBy": { "@type": "@id" },
    "pav:lastUpdatedOn": { "@type": "xsd:dateTime" },
    "oslc:modifiedBy": { "@type": "@id" },
    "skos:notation": { "@type": "xsd:string" },
    "disease": "https://schema.metadatacenter.org/properties/disease",
    "investigator": "https://schema.metadatacenter.org/properties/investigator",
    "visits": "https://schema.metadatacenter.org/properties/visits"
  },
  "schema:isBasedOn": "https://repo.metadatacenter.org/templates/5d3a6b0e-91f4-4c2a-b7d8-2e6f0a1c9b54",
  "pav:createdOn": "2026-11-16T12:30:00-08:00",
  "pav:createdBy": "https://metadatacenter.org/users/c7dcc3ca-55fe-4ca8-b448-ab110bfe4c95",
  "pav:lastUpdatedOn": "2026-11-16T12:30:00-08:00",
  "oslc:modifiedBy": "https://metadatacenter.org/users/c7dcc3ca-55fe-4ca8-b448-ab110bfe4c95"
}
```

The context omits `sourceSystem`, `sourceIri`, and `version`. CEDAR sets aside this
vocabulary provenance before RDF conversion. Each populated field still needs a
property IRI, including those inside an element.

## Representing Instances as RDF

To export a completed instance, keep its JSON-LD context and identifiers. Every
populated answer needs an absolute property IRI in scope. Resource identifiers and
datatypes must resolve to absolute IRIs. Supply the template if an attribute group
itself has a mapping, so its list of names stays out of the graph. Grouping, display
order and vocabulary provenance remain in the [source document](../cedar-model/rdf-serialization.md#limits-of-the-rdf-representation).

Here is a Turtle excerpt for the
[Study instance](examples/study-instance.json). The array key `pi` becomes the predicate
`ex:hasPI`. The investigator's `@id` is both the object of that relationship and the
subject of the name statement.

```turtle
@prefix ex: <https://example.org/> .
@prefix dct: <http://purl.org/dc/terms/> .

<https://repo.metadatacenter.org/template-instances/6677>
    a ex:Study ;
    dct:title "A study of sleep" ;
    ex:hasPI <https://example.org/people/1> .

<https://example.org/people/1> <https://schema.org/name> "Ada Smith" .
```

Additional investigators produce additional `ex:hasPI` statements. An IRI-valued field
likewise contributes a resource as the object of a statement; any `sourceSystem`, `sourceIri`,
and `version` keys on the value have no `@context` mapping and are omitted from the RDF graph.
A literal field contributes its value and, where supplied, its datatype or language.
See [RDF Serialization](../cedar-model/rdf-serialization.md) for complete examples
of expansion, the statements produced by each kind of answer, and the export options.
