# Creating Artifacts with the CEDAR Model TypeScript Library

The [CEDAR Model TypeScript Library](https://github.com/metadatacenter/cedar-model-typescript-library) reads, builds, and writes CEDAR templates, elements, fields, and instances in TypeScript. It supports the same [CEDAR model](../yaml-spec/cedar-model.md) and JSON and YAML representations as the Java [CEDAR Artifact Library](cedar-artifact-library.md).

This page introduces the main API through small examples. The library's [test suite](https://github.com/metadatacenter/cedar-model-typescript-library/tree/main/test) contains more examples.

## Adding the Library

The npm package has its own release cycle. For the public model library used
by the CEDAR 3.0.6 generation of embeddable components, install version 1.0.38.

```shell
npm install cedar-model-typescript-library@1.0.38
```

Import builders, readers, writers, model types, and value objects from the package entry point:

```typescript
import {
  CedarBuilders,
  CedarReaders,
  CedarWriters,
  ControlledTermOntologyBuilder,
  InstanceDataStringAtom,
  InstanceInflater,
  Iri,
  NumberType,
} from 'cedar-model-typescript-library';
```

## Creating Fields

`CedarBuilders` provides a builder for each field type. Supply a string for the
JSON Schema description with `withDescription` and the user-facing text with
`withSchemaDescription`. Use an empty string when there is no description.
The server expects a string even for nested fields.

A text field can define length and pattern constraints.

```typescript
const studyId = CedarBuilders.textFieldBuilder()
  .withTitle('Study ID')
  .withDescription('The identifier of a study')
  .withSchemaName('Study ID')
  .withSchemaDescription('The identifier of a study')
  .withMinLength(2)
  .withMaxLength(10)
  .build();
```

A numeric field can constrain the number type and range and supply a default value:

```typescript
const completed = CedarBuilders.numericFieldBuilder()
  .withTitle('Treatment Completed %')
  .withDescription('Percentage of treatment completed')
  .withSchemaName('Treatment Completed %')
  .withSchemaDescription('Percentage of treatment completed')
  .withNumberType(NumberType.INT)
  .withMinValue(0)
  .withMaxValue(100)
  .withDefaultValue(0)
  .build();
```

A controlled-term field can restrict values to an ontology, branch, class, or value set. This field draws from the Human Disease Ontology:

```typescript
const disease = CedarBuilders.controlledTermFieldBuilder()
  .withTitle('Disease')
  .withDescription('The disease under study')
  .withSchemaName('Disease')
  .withSchemaDescription('The disease under study')
  .addOntology(
    new ControlledTermOntologyBuilder()
      .withUri(new Iri('https://data.bioontology.org/ontologies/DOID'))
      .withAcronym('DOID')
      .withName('Human Disease Ontology')
      .build(),
  )
  .build();
```

The library also supplies builders for text areas, temporal values, phone numbers, email addresses, links, radio buttons, checkboxes, single- and multiple-choice lists, attribute-value fields, external identifiers, and static content.

## Creating an Element

An element groups related fields for reuse. A child is added together with deployment information that gives it a property key and controls its label, description, property IRI, cardinality, and display behavior:

```typescript
const city = CedarBuilders.textFieldBuilder()
  .withTitle('City')
  .withDescription('The city in the postal address')
  .withSchemaName('City')
  .withSchemaDescription('The city in the postal address')
  .build();

const country = CedarBuilders.textFieldBuilder()
  .withTitle('Country')
  .withDescription('The country in the postal address')
  .withSchemaName('Country')
  .withSchemaDescription('The country in the postal address')
  .build();

const cityDeployment = city.createDeploymentBuilder('city')
  .withLabel('City')
  .withIri('https://schema.metadatacenter.org/properties/city')
  .build();

const countryDeployment = country.createDeploymentBuilder('country')
  .withLabel('Country')
  .withIri('https://schema.metadatacenter.org/properties/country')
  .build();

const address = CedarBuilders.templateElementBuilder()
  .withTitle('Address')
  .withDescription('A postal address')
  .withSchemaName('Address')
  .withSchemaDescription('A postal address')
  .addChild(city, cityDeployment)
  .addChild(country, countryDeployment)
  .build();
```

Call `.withMultiInstance(true)` and optionally `.withMinItems(...)` and `.withMaxItems(...)` on a deployment builder when a field or element may repeat.

## Creating a Template

A template is the top-level form. Deploy each field or element under the property key that instances will use, then add it to the template:

```typescript
const studyIdDeployment = studyId.createDeploymentBuilder('study_id')
  .withLabel('Study ID')
  .withIri('https://schema.metadatacenter.org/properties/study-id')
  .withRequiredValue(true)
  .build();

const diseaseDeployment = disease.createDeploymentBuilder('disease')
  .withLabel('Disease')
  .withIri('https://schema.metadatacenter.org/properties/disease')
  .build();

const addressDeployment = address.createDeploymentBuilder('address')
  .withLabel('Address')
  .withIri('https://schema.metadatacenter.org/properties/address')
  .build();

const study = CedarBuilders.templateBuilder()
  .withAtId('https://repo.metadatacenter.org/templates/123')
  .withTitle('Study')
  .withDescription('A template describing a study')
  .withSchemaName('Study')
  .withSchemaDescription('A template describing a study')
  .addChild(studyId, studyIdDeployment)
  .addChild(disease, diseaseDeployment)
  .addChild(address, addressDeployment)
  .build();
```

## Creating an Instance

An instance records values under the same property keys used when the template's children were deployed. It also identifies the template on which it is based:

```typescript
const instance = CedarBuilders.templateInstanceBuilder()
  .withSchemaName('SDY232')
  .withSchemaIsBasedOn('https://repo.metadatacenter.org/templates/123')
  .withDataValue('study_id', new InstanceDataStringAtom('SDY232'))
  .withDataIri(
    'study_id',
    'https://schema.metadatacenter.org/properties/study-id',
  )
  .build();
```

The instance model also provides atoms for links, controlled terms, typed values, nested elements, repeated values, and empty values.

## Serializing Artifacts

Strict writers serialize schema artifacts as [JSON Schema](../json-schema-spec/index.md)
or CEDAR YAML. Instances become JSON-LD or CEDAR YAML. The example instance
contains just one answer. Complete it against the matching template before
writing JSON so that the document includes the other required child keys.
`InstanceInflater.inflated` returns a copy and supplies empty occurrences up to
the declared minimum. Use the actual stored template IRI in both builders.

```typescript
const jsonWriters = CedarWriters.json().getStrict();
const yamlWriters = CedarWriters.yaml().getStrict();

const templateJson = jsonWriters
  .getTemplateWriter()
  .getAsJsonString(study);

const templateYaml = yamlWriters
  .getTemplateWriter()
  .getAsYamlString(study);

const completeInstance = InstanceInflater.inflated(instance, study);
const instanceJson = jsonWriters
  .getTemplateInstanceWriter()
  .getAsJsonString(completeInstance);

const instanceYaml = yamlWriters
  .getTemplateInstanceWriter()
  .getAsYamlString(instance);
```

Pass `true` as the second argument to `getAsYamlString` to produce compact YAML:

```typescript
const compactTemplateYaml = yamlWriters
  .getTemplateWriter()
  .getAsYamlString(study, true);
```

Compact YAML is a read-only display form. It keeps the top-level artifact ID but omits nested
artifact IDs and repository metadata; semantic IDs such as controlled-term values and links remain.
Use full YAML for an edit that will be stored again.

CEDAR's REST APIs accept either serialization. Send JSON Schema or JSON-LD with `Content-Type: application/json`, or send YAML with `Content-Type: application/yaml`. Use the corresponding `Accept` header when the response should use the same representation; JSON is the default. See the [CEDAR REST APIs](cedar-rest-apis/index.md) for routes and content negotiation.

## Reading Artifacts

Strict readers parse JSON or YAML into the same TypeScript model. Reader results include the artifact and a parsing report:

```typescript
const jsonResult = CedarReaders.json()
  .getStrict()
  .getTemplateReader()
  .readFromString(templateJson);

const parsedTemplate = jsonResult.template;
const errorCount = jsonResult.parsingResult.getBlueprintComparisonErrorCount();
```

Use the corresponding YAML reader when the source is YAML:

```typescript
const yamlResult = CedarReaders.yaml()
  .getStrict()
  .getTemplateReader()
  .readFromString(templateYaml);
```

The reader facades also expose readers for fields, elements, and instances. Compact YAML is intentionally explicit: use `CedarReaders.yaml().getStrictForCompact()` when reading the compact form.

## Stored-Artifact Compatibility

Older schemas stored in a CEDAR repository can still pass validation even when they contain
minor structural quirks — such as open JSON-LD `@context` declarations or child fields omitted from
a parent's `required` array. The strict readers accept these valid stored schemas while recording
compatibility warnings in the parsing report. Treat those warnings as informational rather than a
prompt to overwrite stored artifacts automatically, because re-rendering a schema into canonical
form can tighten constraints that existing instances might not satisfy.

CEDAR maintainers can also compare how the Java and TypeScript libraries read, write, and validate
every artifact in an offline production snapshot using `cedar-development/ops/artifacts/cedar_snapshot_read_audit.py`.
Before running that script, build both the Java artifacts (`cedarcli build java`) and the
TypeScript library's own root bundle (`npm run build` inside `cedar-model-typescript-library`,
since `cedarcli build frontends` builds into isolated directories rather than updating the root
`dist/index.js`). Pass `--java-identity` and `--ts-identity` to record which revisions were tested,
and `--fail-on-disagreement` to stop on any difference between the two libraries. The audit runs
entirely offline and never modifies deployment data.
