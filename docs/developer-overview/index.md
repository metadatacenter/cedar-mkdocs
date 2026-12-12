# Developer Guide

CEDAR development has two sides. Some developers work on CEDAR itself: they change one or more
repositories, rebuild the affected software, and run a native, hybrid, or Docker deployment. Other
developers build applications that use CEDAR through its model, libraries, and REST APIs. This
guide covers both.

## CEDAR 3.x

The examples use [CEDAR 3.0.6](https://github.com/metadatacenter/cedar-development/tree/release-3.0.6)
as the release baseline. The platform version, the artifact model version (`1.6.0`),
and the public npm package versions advance independently. Use the
[release guide](../developer-guide/cedarcli/release.md) for the component versions
that went into that release.

## Developing and Integrating With CEDAR

[CEDAR Artifact Validation Architecture](../developer-guide/cedar-artifact-validation-architecture.md)
explains how the artifact model connects designers, editors, libraries, and
services, and how they preserve values and apply consistent validation and save
policies.

The [cedarcli Manual](../developer-guide/cedarcli/index.md) explains the first workflow. It starts with the
Git repository estate, follows Java and frontend code through local builds and immutable build
trains, and then shows how the same software is run in each supported deployment mode.

The remaining chapters cover programmatic use. They build on the
[CEDAR model](../yaml-spec/cedar-model.md), which defines templates, elements, fields, and metadata
instances. The [Java](../developer-guide/cedar-artifact-library.md) and
[TypeScript](../developer-guide/cedar-model-typescript-library.md) examples build and
serialize the same kinds of artifacts. The [REST APIs](../developer-guide/cedar-rest-apis/index.md)
store, validate, search, and retrieve them from a running CEDAR system.

The [YAML Specification](../yaml-spec/index.md) and the
[JSON Schema Specification](../json-schema-spec/index.md) describe the two representations
of these artifacts. Use the [key mapping](../json-schema-spec/yaml-mapping.md) when converting between them.
