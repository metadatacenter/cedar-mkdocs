# Viewing Resource Information

You can look at a CEDAR resource in several ways. Its editor shows the content of an artifact. The
Workspace shows information about any resource, such as its owner and its version. OpenView shows
public resources to people without an account. You can also download the document that CEDAR stores.

## Viewing Resource Content in CEDAR

### Previewing an Artifact

Click the eye icon beside an artifact in the Workspace to see its content without leaving the folder.
A template appears as an empty form, and an instance as a form with its answers. You cannot change
anything in a preview.

### Opening an Artifact

Double-click an artifact to open it, or choose **Open** from its menu (**⋮**). This works in a folder
and in search results. Templates, elements, and fields open in the Template Designer, value constraints
in the Value Constraint Designer, and metadata instances in the Metadata Editor.

The Template Designer shows the fields and elements in order, with the fields of an element grouped
under it.

![A template in the Template Designer](../img/userguide/template-designer-example-2019117.png){:width="75%" class="centered"}

A template can also carry an external identifier, which you enter on the **Metadata** tab of its
settings. It records a name that the template has outside CEDAR and does not replace the identifier that
CEDAR assigns. [Description of a Template](description-of-a-template.md) introduces the parts of a
template, and [Building Basic Templates](building-basic-templates.md) explains how to change them.

The Metadata Editor shows an instance as a form. Click the arrow at the right of an element's heading to
expand or collapse it. [Filling Out Metadata](filling-out-metadata.md) explains how to complete a form.

![An instance in the Metadata Editor](../img/userguide/metadata-editor-example-2019117.png){:width="75%" class="centered"}

### The Editor Header

Every editor has the same bar at the top. **Workspace**, on the left, takes you back to the folder you
came from. The name of the editor is beside it, and **Save** is on the right.

![The left of the Template Designer's header](../img/userguide/template-designer-title-icon-2019117.png){:width="45%"}
![The left of the Metadata Editor's header](../img/userguide/metadata-editor-title-icon-2019117.png){:width="45%"}

The word beside **Save** says whether you have changes that are not saved. It reads **Unmodified**
until you change something, then **Modified**, and **Saved** once your changes are stored. It reads
**Read only** when you cannot change the artifact, either because it is published or because you have
only the Viewer role.

![The word Unmodified beside the Save button](../img/userguide/artifact-editor-artifact-status-good-2019117.png){:width="30%" class="centered"}

CEDAR saves your changes only when you click **Save**. If you leave with unsaved changes, it asks
whether to discard them.

## Viewing Resource Content on the Web

[OpenView](openview.md) shows a public resource to anyone who has its address. To see whether a resource
is public, look at its menu (**⋮**) in the Workspace. **Open in OpenView** is available only when the
resource itself or a folder above it has been made public. It opens the public page in a new browser
tab.

The [NCBI BioSample demonstration template](https://openview.metadatacenter.org/templates/https:%2F%2Frepo.metadatacenter.org%2Ftemplates%2F4595e3d3-b0c5-467b-a967-fec870801624)
is an example of a public page. It shows the title, version, and status of the template, and its fields.

![A template in OpenView](../img/userguide/openview-template-header-metadata-2019117.png){:width="90%" class="centered"}

## Viewing a Resource as Raw JSON

CEDAR stores every artifact as a JSON document. Templates, elements, and fields are stored as JSON
Schema, and value constraints as JSON. Metadata instances are stored as JSON-LD, a form of JSON that can
also be read as RDF.

To download any artifact you can read, open its menu (**⋮**) in the Workspace, choose **Download**, and
click a format:

| Artifact | Formats |
|---|---|
| Template, element, or field | YAML, compact YAML, JSON Schema |
| Metadata instance | YAML, compact YAML, JSON-LD, N-Quads |
| Value constraint | YAML, compact YAML, JSON |

You can also download an artifact while you look at it. In the Metadata Editor, the download button above
the form saves the instance or its template, and it offers the instance as Turtle too. In OpenView, the
public page of every artifact has a download button, so readers need no account.

YAML is the easiest to read. [CEDAR YAML](../yaml-spec/index.md) describes the same artifact as the JSON
document does, without the parts that only programs need.

Programs can retrieve any artifact through the
[CEDAR REST APIs](../developer-guide/cedar-rest-apis/working-with-artifacts.md#retrieve-an-artifact).

## Viewing Resource Metadata

CEDAR keeps information about each resource, such as who created it and when. You can see it in the
Workspace, on the resource's public page, and in the stored document.

### In the CEDAR Workspace

Select a resource to see its information in the panel on the right. The button at the far right of the
header opens and closes the panel.

![The information panel of a template](../img/userguide/cedar-workspace-annotated-20190911.png){:width="75%" class="centered"}

The **Details** tab gives the resource's type, location, owner, dates, and identifier, and your access to
it. You can edit the description there if you have the Editor role. A public resource also has an
**OpenView** row with its public address. A template lists its instances, and clicking one opens it. The
list holds only the instances you can view.

Templates, elements, fields, and value constraints also have a **Version** tab, which lists their
versions. [Artifact Versioning](artifact-versioning.md) explains them.

### Metadata in an Artifact's OpenView

The public page of an artifact shows its title, version, and publication status. It does not show the
owner or the location.

### Metadata in the Raw Artifact Views

The stored document holds the artifact's name and description, the dates it was created and last
changed, and the identifiers of the users who did so. Templates, elements, fields, and value
constraints also record their version. The
[JSON Schema Specification](../json-schema-spec/index.md) explains how to read these properties.
