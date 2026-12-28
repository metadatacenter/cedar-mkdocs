# CEDAR Documentation

Welcome to the documentation for CEDAR, the Center for Expanded Data Annotation and Retrieval.

These manuals bring together everything you need to use, install, develop, and operate CEDAR:

* [**CEDAR User Guide**](user-overview/index.md) - describing the purpose of CEDAR, the usage of the UI and also how to interact with our REST API
* [**Install Guides**](install-overview/index.md) - describing how to install CEDAR or add its components to an existing application.
* [**Developer Guide**](developer-overview/index.md) - developing CEDAR and using its libraries and REST APIs
* [**CEDAR Model**](cedar-model/index.md) - how templates, elements, fields, and value constraints describe metadata instances
    * [YAML Specification](yaml-spec/index.md)
    * [JSON Schema Specification](json-schema-spec/index.md)
    * [YAML and JSON Schema Mapping](yaml-mapping.md)
    * [RDF Serialization](cedar-model/rdf-serialization.md)
* [**Operations and Management**](operations-and-management.md) - presenting an overview of our processes

## Embed CEDAR in Your Application

Add template authoring, vocabulary selection, and metadata entry to your own
web application with CEDAR's embeddable Web Components. They are available as
separate npm packages, and your application controls authentication and storage.

| Component and Guide | What It Does |
|---|---|
| [CEDAR Embeddable Editor (CEE)](cedar-embeddable-editor/index.md) | Turns templates into forms for entering metadata or reviewing existing records. |
| [CEDAR Embeddable Designer (CED)](cedar-embeddable-designer/index.md) | Lets authors visually create and edit templates, reusable elements, and field definitions. |
| [CEDAR Embeddable Value Constraint Designer (CEVCD)](cedar-embeddable-value-constraint-designer/index.md) | Authors standalone value constraints and provides `<cedar-embeddable-term-picker>` for controlled-term and ontology-property selection. |

Use CED and CEVCD to define a template, then supply it to CEE to collect metadata.
If you already have templates, CEE can render them on its own. CEVCD can also be
used independently for value-constraint authoring and vocabulary selection. Lookup features use configured
CEDAR services.

The [install overview](install-overview/index.md#embed-cedar-in-an-existing-application)
explains when to use each component and links to the getting-started guides.
