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
adds `skos` (with `bibo` optional on standalone value constraints). Static fields use `schema`,
`pav`, `bibo`, and `oslc`. An optional `@language` in the schema artifact's context gives its
language.

The template requires the instance context to declare `xsd`, `pav`, `schema`, and `oslc`,
along with definitions for the seven required metadata properties below. The writer
also supplies `rdfs`, `skos`, and definitions for `rdfs:label`, `skos:notation`, and
`pav:derivedFrom`.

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

For example, `"@type": "@id"` tells a JSON-LD processor to treat the string in
`schema:isBasedOn` as an IRI. The JSON Schema for the same property specifies a
string with `"format": "uri"`.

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

Each child mapping uses a single-entry `enum` with an absolute property IRI. The writer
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
contain one or more IRIs that provide type information for the associated instance.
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

## Additional Artifact Metadata

In some cases, users need to attach additional metadata to their artifacts. Examples
include the identifier used to refer to the artifact in an external system and the
identifier of the organization responsible for the artifact.

### Annotations

Use the optional `_annotations` object on a template, element, field, standalone
[value constraint](value-constraints.md#standalone-value-constraint-artifacts), or template
instance. Each nonempty property name, usually an IRI, maps to one object containing
a string `@value` or an absolute `@id`.

```json
{
  "_annotations": {
    "https://example.org/protocolId": { "@value": "0904" },
    "https://example.org/organization": { "@id": "https://example.org/organizations/7" }
  }
}
```

An annotation describes its containing artifact. It creates no form field and has no
entry in `_ui.order`. In a template, `properties._annotations` separately describes
the annotations allowed on an instance. That generated instance schema admits numbers,
booleans, and null as literal values too. The CEDAR validator and the Java reader both
require a string for a literal annotation's `@value`.

The template permits an instance context entry `"_annotations": "@nest"`. When this
alias is present, a JSON-LD 1.1 processor treats the nested properties as properties of
the containing object. The annotation data goes under `_annotations`. The writer does
not automatically add the alias to the standard instance context.

### Schema Extensions

For structured metadata specific to an application, declare an additional prefix in the
schema artifact's own `@context` and use it on properties at the same level as `schema:name`.
For example, a protocol catalog may associate several identifiers with one template.

```json
{
  "@context": { "catalog": "https://example.org/catalog/" },
  "catalog:protocolIds": ["0904", "0912"]
}
```

The Java reader preserves namespace-bound extension properties, including objects and
arrays. Use an absolute namespace IRI and a prefix matching `[A-Za-z_][A-Za-z0-9_-]*`.
The standard prefixes above and `_annotations` are reserved. An extension does not add
an instance property to the template. Standalone value constraints permit custom namespace
prefixes in `@context` but no custom top-level extension properties (`additionalProperties: false`).
Compare the [YAML extensions block](../yaml-spec/core-structure.md#schema-extensions).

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

Notice that `sourceSystem`, `sourceIri`, and `version` are deliberately absent from `@context`:
JSON-LD processors drop unmapped terms when expanding to RDF, so the resulting RDF graph
contains clean domain triples referencing the term IRI directly.

## Representing Instances as RDF

CEDAR's JSON-LD instance representation can be automatically converted to an RDF
representation. Here, for example, is a Turtle excerpt for the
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
