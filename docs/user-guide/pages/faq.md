---
author: John Graybeal
---
# Frequently Asked Questions

Here are our Frequently Asked Questions for CEDAR.

**What is CEDAR good for?**

The CEDAR Workbench can make an existing metadata or data processing pipeline better,
help you submit metadata to an existing repository, or serve as a full-service metadata repository. It can be used to collect metadata following any metadata standard or
any other user-specified template (metadata form). It has also proven useful for capturing metadata models or structures, with the added benefit of quickly testing those models by
entering real data.

**How do I get an account on CEDAR?**

Detailed instructions are available in the
[Accounts and Logging In](../accounts-and-logging-in.md) chapter.

Go to [the CEDAR Workspace](https://workspace.metadatacenter.org), where you will see a login screen. You can register for an account using the Register link on that screen with your email address.

**I can't figure out what to do! How do I create a template or fill one out?**

**[Building Basic Templates](../building-basic-templates.md)** — To create a template that people can use, go to your Workspace home folder, click **New+** in the upper left, and choose **Template** (or any other resource you want to create).

**[Filling Out Metadata](../filling-out-metadata.md)** — To fill out metadata for a template, find the template in your Workspace (see [Finding Resources](../finding-resources.md)), then click its **Populate** action (or open its **⋮** menu and choose **Populate**) to open a new metadata form. If someone has shared a metadata creation link for a CEDAR template, opening that link takes you straight to the form once you sign in.

For step-by-step walkthroughs, see the [CEDAR User Guide](../../user-overview/index.md) and the [CEDAR Tutorials](../../tutorials/index.md).

**What makes CEDAR forms so special? Google Forms or SurveyMonkey surveys can do most of this.**

CEDAR has a number of features not available in general-purpose form tools: real-time semantics; metadata validation; a highly interoperable JSON-LD and YAML model for
templates, value constraints, and metadata; and REST APIs built for integration with external systems.

With CEDAR semantics, you control exactly which ontology terms or value sets can satisfy a field—including reusable, versioned [value constraints](../value-constraints.md) and pinned vocabulary releases. By connecting your questions and answers to controlled vocabularies and persistent IRIs, the resulting metadata stays unambiguous and machine-actionable.

CEDAR also helps users enter valid metadata with controlled-term autocomplete, field defaults, validation feedback, and reusable elements across templates.

CEDAR's [model](../../yaml-spec/cedar-model.md) supports the specification of
templates for diverse metadata models and interoperable metadata instances
containing the metadata that satisfies those templates.

CEDAR's [REST APIs](../../developer-guide/cedar-rest-apis/index.md) provide programmatic access to search, validate, retrieve, and manage resources across the CEDAR services.

**What format is the metadata saved in? How can I access it?**

Metadata instances are stored as JSON-LD (in MongoDB). You can view and download metadata through the CEDAR interface, through [OpenView](../openview.md) when a resource is public, or through the [CEDAR REST APIs](../../developer-guide/cedar-rest-apis/working-with-artifacts.md#retrieve-an-artifact). See [Viewing Resource Information](../viewing-resource-information.md) for details.

Via the REST API, every artifact can be retrieved as JSON-LD (`format=jsonld`), simplified JSON without JSON-LD keywords (`format=json`), or CEDAR YAML (`format=yaml`, with optional `compact=true`). Metadata instances can also be exported as RDF N-Quads (`format=rdf-nquad`).

The [JSON Schema Specification](../../json-schema-spec/index.md) describes how
templates define the structure of JSON-LD metadata and includes a
[complete example](../../json-schema-spec/semantics.md#a-complete-template-instance).
The [YAML Specification](../../yaml-spec/index.md) describes the same metadata in YAML.

**Is CEDAR open source, and if so, does it plan to continue to be open source?**

Yes, and yes. You can find CEDAR source code at [github.com/metadatacenter](https://github.com/metadatacenter), and the full user, developer, and installation documentation at [metadatacenter.readthedocs.io](https://metadatacenter.readthedocs.io) (see the [documentation home page](../../index.md)).

**Can you make it easier to work with templates and elements, e.g., nesting a template within a template?**

A template can include reusable elements and fields, and elements can be shared and reused across templates, but templates cannot be nested directly inside another template. See [Building Basic Templates](../building-basic-templates.md) for how to compose templates from reusable elements and fields.

**I have a system that already has a collection of metadata. Can I put that into CEDAR without retyping everything?**

Yes. The [CEDAR REST APIs](../../developer-guide/cedar-rest-apis/working-with-artifacts.md#create-and-validate-metadata) let you validate and post metadata instances programmatically in JSON-LD or YAML. A common approach is to create your template, populate one sample instance, and retrieve that instance through the API to see the exact structure your instances should follow.

You can also construct and validate CEDAR artifacts programmatically with the [CEDAR Artifact Library](../../developer-guide/cedar-artifact-library.md) (Java) or the [CEDAR Model TypeScript Library](../../developer-guide/cedar-model-typescript-library.md) (TypeScript).

**What is the 'link' field type for?**

The Link field type is for values that must be a URL or other IRI (the internationalized, generalized form of a URL). Unlike text fields, it validates that the entry is an IRI and produces an `@id` IRI value in the resulting JSON-LD and RDF metadata. See [Building Basic Templates](../building-basic-templates.md) and the [Link Field specification](../../yaml-spec/field-types/link-field.md) for details.

**What do you use for your identifiers?**

We mint UUID-based IRIs to identify all CEDAR resources (templates, elements, fields, value constraints, metadata instances, folders, categories, groups, and users). For example, a Template Designer URL such as:
```
https://designer.metadatacenter.org/templates/edit/https://repo.metadatacenter.org/templates/226d6778-5978-4d55-a284-d8e7ec522ca5?folderId=https:%2F%2Frepo.metadatacenter.org%2Ffolders%2F4036e319-5bb7-493f-8fe5-31a004f65a94
```
contains the template's repository identifier `https://repo.metadatacenter.org/templates/226d6778-5978-4d55-a284-d8e7ec522ca5`.

A repository identifier names the resource itself rather than opening an editor page directly; opening it in a browser requires an application URL (such as `https://designer.metadatacenter.org/templates/edit/...` or an OpenView link). See [CEDAR Identifiers and IRIs](../cedar-identifiers-and-iris.md) for the complete rules.

**How do I look up all instances of a template?**

If you have read access to the template, select it in the CEDAR Workspace and open the **Details** panel on the right to see the **Instances** section, which lists the instances you can read along with the total count. See [Viewing Resource Information](../viewing-resource-information.md#in-the-cedar-workspace).

You can also query instances programmatically with `GET /search` (setting `is_based_on` to the template's identifier) or `GET /templates/{id}/references`. See the [API search documentation](https://resource.metadatacenter.org/api/#/Search/search) and [Working With Artifacts](../../developer-guide/cedar-rest-apis/working-with-artifacts.md) for details.

**How do I enter diacritics and other special characters?**

You can enter them the same way you would in any other text entry on your computer—
use the character chooser, switch keyboard layouts,
or copy and paste the special characters from another document into CEDAR.
Please report an issue if any CEDAR field does not handle special characters properly.

**Can I deploy CEDAR in my own computing environment?**

Yes. See the [Install Guides](../../install-overview/index.md) for Docker, native, and hybrid deployment instructions as well as embeddable component integration guides.
