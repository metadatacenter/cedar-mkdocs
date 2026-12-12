# Creating Artifacts with the CEDAR Artifact Library

The [CEDAR Artifact Library](https://github.com/metadatacenter/cedar-artifact-library) is a Java library for building CEDAR artifacts in code and serializing them for upload. It provides a fluent builder for each kind of artifact, so you describe the artifact you want and the library produces the underlying representation. The artifacts it builds follow the [CEDAR model](../yaml-spec/cedar-model.md): a field defines an input or static content, an element groups related fields, a template is the top-level form, and an instance holds the values entered against a template.

This page gives a feel for the API through a few small examples. The library's [test suite](https://github.com/metadatacenter/cedar-artifact-library/tree/main/src/test/java) exercises every artifact type and is the most complete reference.

## Adding the Library

The library requires Java 17 and is built with Maven. Follow the repository's build instructions to install it into your local Maven repository, then depend on it:

```xml
<dependency>
  <groupId>org.metadatacenter</groupId>
  <artifactId>cedar-artifact-library</artifactId>
  <version>${cedar-artifact-library.version}</version>
</dependency>
```

For CEDAR 3.0.6, set `cedar-artifact-library.version` to `3.0.6`. For a local
development build use the version in the library checkout. The examples below
can run in one method with these imports.

```java
import java.net.URI;
import java.util.LinkedHashMap;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.metadatacenter.artifacts.model.core.*;
import org.metadatacenter.artifacts.model.core.fields.XsdNumericDatatype;
import org.metadatacenter.artifacts.model.renderer.JsonArtifactRenderer;
import org.metadatacenter.artifacts.model.renderer.YamlArtifactRenderer;
```

## Creating Fields

Fields are the atomic building blocks, and each field type has its own builder. A text field sets a name, a description, and optional length limits:

```java
TextField studyId = TextField.builder()
    .withName("Study ID")
    .withDescription("The identifier of a study")
    .withMinLength(2)
    .withMaxLength(10)
    .build();
```

A numeric field constrains its value to a number type and an optional range and default:

```java
NumericField completed = NumericField.builder()
    .withName("Treatment Completed %")
    .withNumericType(XsdNumericDatatype.INT)
    .withMinValue(0)
    .withMaxValue(100)
    .withDefaultValue(0)
    .build();
```

A controlled-term field binds its value to terms drawn from an ontology, a branch, a class, or a value set. This one draws from the Human Disease Ontology:

```java
ControlledTermField disease = ControlledTermField.builder()
    .withName("Disease")
    .withOntologyValueConstraint(
        URI.create("https://data.bioontology.org/ontologies/DOID"), "DOID", "Human Disease Ontology")
    .build();
```

The library provides builders in the same style for temporal, text-area, radio, checkbox, list, link, phone-number, email, image, YouTube, rich-text, section-break, page-break, and attribute-value fields. There are also
[external authority fields](../yaml-spec/field-types/external-authority-fields.md)
for identifiers such as ORCIDs and DOIs.

## Creating an Element

An element groups related fields so they can be reused across templates. Build it the same way, adding the fields it contains:

```java
ElementSchemaArtifact address = ElementSchemaArtifact.builder()
    .withName("Address")
    .withDescription("A postal address")
    .withFieldSchema(TextField.builder().withName("City").build())
    .withFieldSchema(TextField.builder().withName("Country").build())
    .build();
```

## Creating a Template

A template is the top-level form. These builder overloads use each child's
name as its key. The example uses a fixed template IRI so the instance can
reference it. When creating a template with a server-assigned IRI, omit
`withJsonLdId` and use the identifier returned by the server.

```java
TemplateSchemaArtifact study = TemplateSchemaArtifact.builder()
    .withJsonLdId(URI.create("https://repo.metadatacenter.org/templates/123"))
    .withName("Study")
    .withDescription("A template describing a study")
    .withFieldSchema(studyId)
    .withFieldSchema(disease)
    .withElementSchema(address)
    .build();
```

## Creating an Instance

An instance holds the values entered against a template. Build the field values, then assemble the instance, recording the template it is based on:

```java
FieldInstanceArtifact studyIdValue = TextFieldInstance.builder().withValue("SDY232").build();

TemplateInstanceArtifact instance = TemplateInstanceArtifact.builder()
    .withName("SDY232")
    .withIsBasedOn(URI.create("https://repo.metadatacenter.org/templates/123"))
    .withSingleInstanceFieldInstance("Study ID", studyIdValue)
    .build();
```

## Serializing for Upload

An artifact becomes useful once serialized. There are two serializations, JSON and YAML, and the library renders any artifact as either. In JSON, schema artifacts — templates, elements, and fields — take the form of JSON Schema, and instances the form of JSON-LD, as described in the [JSON Schema Specification](../json-schema-spec/index.md). YAML is a single, more readable form that covers every artifact type, defined by the [CEDAR Model YAML Specification](../yaml-spec/index.md).

`JsonArtifactRenderer` produces the JSON form, returning a Jackson `ObjectNode`. A schema artifact renders as JSON Schema:

```java
JsonArtifactRenderer jsonRenderer = new JsonArtifactRenderer();
ObjectNode templateJsonSchema = jsonRenderer.renderTemplateSchemaArtifact(study);
```

The example instance supplies only the study ID. Use the overload that takes
the template to restore the empty Disease and Address entries and their property
mappings where defined. Rendering the sparse instance alone leaves out keys
required by the template.

```java
ObjectNode instanceJsonLd = jsonRenderer.renderTemplateInstanceArtifact(study, instance);
```

`YamlArtifactRenderer` produces the YAML form for either kind of artifact. Its constructor takes a flag selecting the full (`false`) or compact (`true`) form, and it returns a map you can write out with Jackson's `YAMLFactory`:

```java
YamlArtifactRenderer yamlRenderer = new YamlArtifactRenderer(false);
LinkedHashMap<String, Object> templateYaml = yamlRenderer.renderTemplateSchemaArtifact(study);
LinkedHashMap<String, Object> instanceYaml = yamlRenderer.renderTemplateInstanceArtifact(instance);
```

Use full YAML for writes. Compact YAML omits repository metadata and nested
identifiers. In either form unanswered fields can be absent. Use the stored
template and its actual IRI in place of the example when preparing an upload.

CEDAR's REST APIs accept either serialization. Send JSON Schema or JSON-LD with
`Content-Type: application/json`, or send the YAML form with `Content-Type: application/yaml`.
Use the corresponding `Accept` header when the response should use the same representation; JSON is
the default. See the [CEDAR REST APIs](cedar-rest-apis/index.md) for the routes and negotiation rules.
