# Viewing Resource Information

CEDAR resources can be viewed within the user interfaces you use to work with them,
but also in their raw format, as well as on the web when shared in OpenView.

## Viewing Resources Overview

### Introduction to the Resources

There are six types of resources in the CEDAR Workspace: folders, metadata templates, metadata
elements, metadata fields, value constraints, and metadata instances. In this section we will drop
the term 'metadata' from these names and refer to each resource by its shorter form.

CEDAR folders are used to organize CEDAR content and the sharing settings for that content. To view folder resources you navigate into the folders.

The rest of this section emphasizes CEDAR artifacts:
templates, elements, fields, value constraints, and instances.

### Viewing Resource Content

We use the phrase 'viewing resource content' to mean looking at the resource in human-friendly form, either in the CEDAR application or on the web using OpenView.

#### Natively in CEDAR

To open an artifact for viewing in the CEDAR Workspace,
either double-click on the artifact,
or select the artifact and use its resource menu (**⋮**) to choose **Open**.
Both techniques work whether you are browsing a folder or viewing search results.

You will be shown a viewing window that lets you navigate throughout the artifact,
open and close sections of metadata instances, and if you hold the Editor role,
make changes to the document. 

This is also the view from which you can inspect or download the artifact content.

For more details about this viewing mode, visit [Viewing Resource Content](#viewing-resource-content-in-cedar).

#### On the Web with OpenView

If you click on the resource menu (*⋮*) and find the OpenView section, 
you will be able to see whether OpenView is enabled for this artifact.
(The View in OpenView command must be selectable.) 

By selecting View in OpenView, you will be directed in a new browser tab
to the web page for this artifact that supports navigation and viewing features.
(Modifications are not available in OpenView mode.) 

You can also see artifact metadata and raw artifact content from the OpenView format.

For more details about this viewing mode, visit [Viewing Resource Content on the Web](#viewing-resource-content-on-the-web). 

### Viewing Resources in Raw Formats

All three CEDAR templating artifacts—templates, elements, and fields—are maintained
as JSON Schema documents, an ASCII format following the JSON specification. 
CEDAR metadata instances are maintained in JSON-LD (for JSON-Linked Data), 
which also follows the JSON specification. 
JSON-LD is expressly designed for interoperability with RDF, 
so the CEDAR metadata instances can be expressed as JSON-LD or RDF.

Whichever format applies, you can download the raw representation from the editor, from an
artifact's OpenView page (when OpenView is enabled), or through the
[CEDAR REST APIs](../developer-guide/cedar-rest-apis/working-with-artifacts.md#retrieve-an-artifact)
(which also supports CEDAR YAML).

For more details about this viewing mode, visit [Viewing Resource as Raw JSON](#viewing-resource-as-raw-json).

### Viewing Resource Metadata

Within CEDAR, metadata for an artifact or a folder is viewed in the Workspace.
Once a resource is selected, if the details panel is not visible on the right
side of the Workspace, click the panel toggle icon in the top-right corner to open it.

Another metadata summary is available on the artifact's OpenView page for public readers.

For more details about viewing resource metadata, visit [Viewing Resource Metadata](#viewing-resource-metadata).

## Viewing Resource Content in CEDAR

We use the phrase 'viewing resource content' to mean looking at the resource in human-friendly form, in this case within the CEDAR application.

When you want to open an artifact listed in the Workspace,
either double-click on the artifact,
or select the artifact and use the resource menu (**⋮**) to choose **Open**.
Both techniques work whether you are browsing a folder or viewing search results.

The artifact opens in the appropriate editor: the Template Designer for templates, elements, and fields, the Value Constraint Designer for value constraints, and the Metadata Editor for metadata instances.

Changes are saved only when you click **Save**; unsaved edits are not stored automatically if you navigate away or close the browser tab, and CEDAR warns you before discarding them.

### All Artifact Editors

When the artifact opens, you will see a formatted view of its content.
You can navigate throughout the artifact,
expand and collapse sections of the document,
and if you hold the Editor role on a draft artifact (or an instance), make changes to it.

#### Artifact Headers

At the top of each editor is a navigation bar showing **← Workspace** on the left, followed by the
editor title (**Template Designer** or **Metadata Editor**). Clicking **← Workspace** returns to
your Workspace (warning you first if there are unsaved changes).

![](../img/userguide/metadata-editor-title-icon-2019117.png){:width="44%" class="right"}
![](../img/userguide/template-designer-title-icon-2019117.png){:width="40%"}

![](../img/userguide/artifact-editor-artifact-status-good-2019117.png){:width="22%" class="right"}
In the upper right of the editor bar are the save-state indicator (**Unmodified** or **Modified**)
and the **Save** button. Inside the document header, you can view and edit the artifact's name and
description (and version or read-only status when published or when you have Viewer access).

#### Downloading Raw Formats

From the Metadata Editor toolbar or an OpenView page, use the download action to inspect or save
the artifact's raw JSON-LD representation. See [Viewing Resource as Raw JSON](#viewing-resource-as-raw-json) for more information.

### Template Designer View

For templating artifacts, the Template Designer
will show the elements and fields of the template,
with visual indentation to show the organization of the elements within the template.

![](../img/userguide/template-designer-example-2019117.png){:width="75%" class="centered"}

There is also an identifier field, which can be used to provide an external identifier for the template. (This is not the same as the artifact's identifier, which is always a CEDAR-generated IRI.) The external identifier does not have to be an IRI, and does not have to be unique across different artifacts, though both are highly recommended.

More information about using the Template Designer can be found in the CEDAR Templates chapter, starting with [Description of a Template](description-of-a-template.md).

### Metadata Editor View

For metadata instances, the Metadata Editor
will show the metadata as a form to be filled out,
again with visual indentation to show the organization of the elements within the form.

![](../img/userguide/metadata-editor-example-2019117.png){:width="75%" class="centered"}

If there is an arrow to the left of a given line, 
clicking on the arrow will expand or collapse the content under that entity.

Information about using the Metadata Editor can be found in the Filling Out (Creating) Metadata chapter, starting with [Filling Out Metadata](filling-out-metadata.md#filling-out-metadata).

## Viewing Resource Content on the Web

We use the phrase 'viewing resource content' to mean looking at the resource in human-friendly form, in this case viewing it on the web using CEDAR OpenView.

OpenView is a CEDAR feature that allows you to publish CEDAR artifacts to the web, where anyone with the IRI can view them. [OpenView](openview.md) describes publishing a resource, how to reach a published page, what a reader sees there, and what stays hidden.

An OpenView page also lets public visitors inspect or download the artifact's raw representation
using the download control in the form toolbar.

For example, the screenshot below shows a [demonstration template in CEDAR OpenView](https://openview.metadatacenter.org/templates/https:%2F%2Frepo.metadatacenter.org%2Ftemplates%2F4595e3d3-b0c5-467b-a967-fec870801624), displaying the template title, version, status, and structure.

![](../img/userguide/openview-template-header-metadata-2019117.png){:width="90%" class="centered"}

## Viewing Resource as Raw JSON

As noted in the [Viewing Resources Overview](#viewing-resources-overview), 
all CEDAR artifacts are maintained internally in JSON.

The three CEDAR templating artifacts—templates, elements, and fields—are maintained
as JSON Schema documents, an ASCII format following the JSON specification. 
(They are validated using a higher-level JSON Schema specification.)

CEDAR metadata instances are maintained in JSON-LD (for JSON-Linked Data), 
which also follows the JSON specification. 
JSON-LD is expressly designed for interoperability with RDF, 
so the CEDAR metadata instances can be expressed as JSON-LD or RDF.
The JSON-LD instances are validated using the JSON Schema of the CEDAR templates.

Whichever format applies to your artifact, you can download its raw JSON representation from the
Metadata Editor or an OpenView page using the download control in the toolbar, or retrieve it in
JSON-LD, simplified JSON, CEDAR YAML, or RDF N-Quads (for instances) through the
[CEDAR REST APIs](../developer-guide/cedar-rest-apis/working-with-artifacts.md#retrieve-an-artifact).

## Viewing Resource Metadata

There are 3 ways you can view metadata about a CEDAR resource: within your CEDAR Workspace view; in the OpenView of any artifact that has OpenView enabled; and by looking at the raw content. Each of these is described below.

As a reminder, the term 'resource' refers to any CEDAR artifact or folder; while 'artifact' refers to templates, elements, fields, value constraints, and metadata instances.

### In the CEDAR Workspace

By selecting any resource in the main listing in your CEDAR Workspace (shown below), you can view
its details panel on the right side of the display. Click the right-panel toggle icon in the
top-right corner if the panel is hidden.

If no resource is selected, the panel presents metadata about the current folder.

The panel displays metadata across tabs: **Details** (type, location, owner, timestamps, your
access, repository identifier, OpenView link, and editable description), **Version** (for versioned
artifacts such as templates, elements, fields, and value constraints, not instances), and
**Categories** (for artifacts, not folders).

For metadata templates, the **Details** tab also lists the **Instances** that are visible to you
together with the count of accessible instances; selecting one opens it.

![](../img/userguide/cedar-workspace-annotated-20190911.png){:width="75%" class="centered"}

### Metadata in an Artifact's OpenView

If an artifact has OpenView enabled, you can navigate to it directly by its OpenView URL (copied
from the **Details** panel) or by opening the artifact's menu (**⋮**) in the Workspace and
choosing **Open in OpenView**. The header shows the artifact's title, version, and publication
status, as shown in [Viewing Resource Content on the Web](#viewing-resource-content-on-the-web).

### Metadata in the raw artifact views

By looking in any [raw artifact view](#viewing-resource-as-raw-json),
you can see the metadata that CEDAR maintains as part of that artifact.

For an overview, see [Description of a Template](description-of-a-template.md).
The [JSON Schema Specification](../json-schema-spec/index.md) explains how to read
the properties in the raw JSON and JSON-LD views.
