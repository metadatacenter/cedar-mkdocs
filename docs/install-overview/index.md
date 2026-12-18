# Overview

Choose a local installation by the work you plan to do. The examples use
[CEDAR 3.0.6](../developer-guide/cedarcli/release.md#cedar-3x-release-example)
as the release baseline.

| Installation | When to Use It | What Runs Locally |
| --- | --- | --- |
| [Docker](../install-docker/overview/index.md) | Try the full application or work with a verified set of images. | Docker runs the infrastructure, microservices and frontends. |
| [Native development](../install-developer/overview/index.md) | Build and change CEDAR from source on macOS. | The Mac runs all services and frontends. Check the [server versions](../install-developer/infrastructure-services.md#check-the-locked-service-versions) first. |
| [Hybrid development](../developer-guide/cedarcli/hybrid.md) | Work on frontends without installing database servers on the Mac. | Docker runs the backend and nginx. Local development servers run the frontends. |

These guides use local hostnames and development credentials. Production deployments
require their own configuration. Use one mode at a time on a given host.

## Embed CEDAR in an Existing Application

The embeddable components are available as npm packages. Each provides a Web
Component that a host can load into an existing page, independently of a full
CEDAR installation. The host controls its own authentication, storage, and
workflow; lookup features use configured CEDAR services.

The npm releases have their own versions. The first integration examples use
the packages selected for CEDAR 3.0.6. You can install them independently of
the platform.

| Component | When to Use It | First Integration |
|---|---|---|
| [CEDAR Embeddable Editor (CEE)](../cedar-embeddable-editor/index.md) | You have a template and want users to fill in metadata or review existing records in a form. | [Your First Embedded Editor](../cedar-embeddable-editor/first-editor.md) |
| [CEDAR Embeddable Designer (CED)](../cedar-embeddable-designer/index.md) | Your users need to create or maintain the templates, reusable elements, and field definitions that describe what metadata to collect. | [Your First Embedded Designer](../cedar-embeddable-designer/first-designer.md) |
| [CEDAR Embeddable Value Constraint Designer (CEVCD)](../cedar-embeddable-value-constraint-designer/index.md) | Your users need to author standalone value-constraint artifacts, choose a field's allowed vocabularies or default terms, or select ontology properties. Search requires a compatible CEDAR terminology service. | [Your First Embedded Value Constraint Designer](../cedar-embeddable-value-constraint-designer/first-designer.md) |

The components can work together: an author designs a template in CED and uses
`<cedar-embeddable-term-picker>` from CEVCD to choose controlled vocabularies
and default terms. The host
stores the template and passes a selected version to CEE. Users complete the
form, and the host stores the resulting metadata instances separately from
the template definition.

Use CEE on its own when you already have templates: its controlled-term fields
perform their own lookup through the configured terminology service. Add CED
when users need to author templates, or embed CEVCD independently when they need
value-constraint authoring or vocabulary selection. CED also uses CEE for form previews and individual field
controls. Each component is a separate package; the host loads the bundles and
configures the services needed for its chosen workflow.
