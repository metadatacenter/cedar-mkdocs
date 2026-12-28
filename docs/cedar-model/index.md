# CEDAR Model

Before reusing a study's data, researchers need to know what was measured,
how it was measured, and under what conditions. The
[CEDAR model](../yaml-spec/cedar-model.md) gives research communities a common
way to specify and collect this information as metadata.

A community expresses its requirements in a template that guides researchers
as they describe a study. Filling out the template produces a metadata record,
or *instance*, that software can check against those requirements.

<a id="following-one-answer-through-the-model"></a>
<a id="property-mappings"></a>
When communities ask the same questions, they can reuse parts of one another's
templates and draw on shared vocabularies for the answers. This helps people
and software recognize the same concepts across studies, making related
datasets easier to find and compare.

<a id="choosing-a-representation"></a>

## Representations of the Model

The [YAML](../yaml-spec/index.md) and [JSON Schema](../json-schema-spec/index.md)
specifications describe two ways to represent the same templates and metadata
records. The [mapping between the formats](../yaml-mapping.md) explains how
to convert from one to the other. [RDF Serialization](rdf-serialization.md)
shows how to share metadata as linked data.
