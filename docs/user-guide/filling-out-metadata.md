# Filling Out Metadata

A template becomes a form you can fill out. The filled-out form is a **metadata instance**, or
just an instance. You create instances in the Metadata Editor, which opens when you start one
from a template.

## What an Instance Holds

An instance holds an answer for each field of its template. When an answer is a controlled
term, the instance stores the term's label alongside its identifier, so tools can show the
value without looking it up. Fields and elements that allow more than one entry store their
answers as a list.

An instance also records which template, and which version of it, the instance was created
from. It does not repeat the questions or their answer options. Anyone who needs those follows
the reference back to the template.

## Creating an Instance

CEDAR offers several ways to start a metadata form, ordered here from simplest to most
involved.

### From the Workspace

This is the most common way. Bring the template into view in the Workspace, navigating or
searching for it if needed. Then click the clipboard icon at the right of the template's row, or
open the template's menu (**⋮**) and choose **Populate**. The new instance is saved in the folder
you have open.

![](../img/userguide/resource-menu.png){:width="75%" class="centered"}

### Via a Web Link

A template can have a web link (an IRI) that creates an instance when opened in a browser or
clicked in a page. To make such a link, see
[Building Shareable Metadata Creation Links](cedar-identifiers-and-iris.md#building-shareable-metadata-creation-iris).

For example, the following link starts an instance of the Adaptive Immune Receptor Repertoire
community's minimum information model (MiAIRR). The string after `templates/` is the template's
identifier.

```
https://workspace.metadatacenter.org/instances/create/https://repo.metadatacenter.org/templates/ea716306-5263-4f7a-9155-b7958f566933
```

A logged-in user goes straight to the Metadata Editor with the new instance open. A user
without an account, or not logged in, is sent to sign in or register first, then returned to
the same editor with the instance open.

![](../img/userguide/miairr-instance-empty-20191119.png){:width="60%" class="centered"}

### From an Existing Instance

If you will create many instances that share the same values, prepare one instance as a
template of sorts, an instance profile, with the shared fields already filled in. For a Study
Object template, you might save a profile named "MyLab Study Object Metadata name date",
pre-filled with everything common to every instance.

Give everyone who will copy the profile the Viewer role on it or on its folder, which lets them
read it without changing it. To create a new instance, copy the profile and replace the
placeholder parts of the title, such as "name" and "date", with the author and date of the copy.
The copy carries all the profile's values and is filled out and saved normally. Copying needs
the Editor role on the destination folder, so the people who use the profile need that role
somewhere to save their copies. See [Sharing Resources](sharing-resources.md) for granting
it.

### From the API

The Template Instance API can create or update an instance:

* [PUT of an existing metadata instance](https://resource.metadatacenter.org/api/#/Template%20Instances/updateTemplateInstance)
* [POST of a new metadata instance](https://resource.metadatacenter.org/api/#/Template%20Instances/createTemplateInstance)

Each call includes the instance content. To copy an existing instance, GET it first, then POST
your copy as a new instance. See [Working With Artifacts](../developer-guide/cedar-rest-apis/working-with-artifacts.md#create-and-validate-metadata)
for authentication, validation, and ETag requirements.

## Filling Out the Form

The form opens with the instance's name at the top. CEDAR suggests one, which is the template's
name followed by "metadata". Change it to something that identifies this instance, then click in
any field to start entering metadata.

![](../img/userguide/metadata-empty-form.png){:width="80%" class="centered"}

An asterisk marks a required field, and the word "recommended" marks a field its template encourages
you to fill in. A question mark icon beside a field's name shows help text for it. To clear a field, click the **✕** inside it.

An element appears as a box around its fields. Click the arrow at the right of its header to
collapse or expand it. The two buttons above the form expand or collapse every element at once. A
long form can be split into pages, with page numbers above the first field.

Your metadata is not stored until you click **Save** at the upper right. Save often, so little is
lost if the browser window closes. See [Saving and Validating](#saving-and-validating) for details.

### Multiple Values

![](../img/userguide/multientry-text-field-20191124.png){:width="40%" class="right"}
The template creator can let a field accept more than one value. Beside such a field's name is the
number of values it accepts, where **∞** means there is no limit. The buttons at the right of its
name add and remove values.

![](../img/userguide/multientry-text-field-copying-20191124.png){:width="40%" class="right"}
The first button adds an empty entry after the one you are looking at. The second adds a copy of
that entry, which saves typing when two values are similar. The trash icon deletes the entry.

![](../img/userguide/multientry-text-field-two-20191124.png){:width="40%" class="right"}
The form shows one entry at a time. Once there are two or more, numbered circles appear. Click a
number to go to that entry.

![](../img/userguide/multientry-text-field-array-20191124.png){:width="40%" class="right"}
You cannot add more entries than the template allows. The buttons that add an entry are unavailable
when you reach the limit.

### Multiple Elements

An element can also accept multiple entries, letting you fill out a group of fields more than once.
Its header has the same buttons and numbered circles as a field's.

![](../img/userguide/entering-metadata-multiple-elements-20191126.png){:width="70%" class="centered"}

The Metadata Editor has no table view, and CEDAR does not import spreadsheets or CSV files directly.
To load many instances from a spreadsheet, convert its rows to the structure the template expects
and create the instances [through the API](#from-the-api).

### Tips for Specific Field Types

**Fields with several values.** Only the current entry is visible, so check the numbered circles to
see how many a field holds.

![](../img/userguide/entering-metadata-multiple-free-text-20191126.png){:width="70%" class="centered"}

**Fields that search for terms.** Some fields accept only terms from ontologies that the template
creator chose. There may be a handful of terms or hundreds of thousands.

![](../img/userguide/entering-metadata-dropdown-plain-20191126.png){:width="35%" class="right"}
Click the field to see some of the terms it accepts. To find another, start typing its name, or any
part of it.

![](../img/userguide/entering-metadata-dropdown-autocomplete-20191126.png){:width="35%" class="right"}
A list of matching terms appears when you pause. Click the one you want, or keep typing to refine
the search. The search also matches a term's other names, so you may find what you need even if the
ontology calls it something else. Text that is not one of the listed terms is cleared.

Fields for identifiers, such as ORCID and DOI, work the same way. Type a name or an identifier and
choose from the results.

**Attribute-value fields.** Some forms let you add your own attributes, capturing metadata the
template did not anticipate.

![](../img/userguide/entering-metadata-attribute-value-field-20191126.png){:width="70%" class="centered"}

In an attribute-value field you enter both the attribute's name and its value, which is always free
text. Each name can be used only once in an instance.

## Saving and Validating

### Saving

To save the instance, click **Save** at the upper right.

![](../img/userguide/metadata-filled-form.png){:width="75%" class="centered"}

The word beside the button says where your work stands. **Unmodified** means nothing has changed
since you opened the instance, **Modified** means you have unsaved changes, and **Saved** means your
last changes are stored. **Read only** means you cannot save changes to this instance.

If you try to leave with unsaved changes, CEDAR asks whether to discard them. There is no undo, so
save a copy before making significant or experimental changes. If you need an earlier state of the
instance, contact the CEDAR team, who may be able to restore it.

### Validation

CEDAR checks your answers against the template's rules as you type. A message appears under a field
whose answer breaks a rule, and a bar across the top of the form says how many problems there are.
Click the bar to list them, then click a problem to go to its field.

| Problem | Examples | Can You Save? |
| --- | --- | --- |
| Warning | A required field is empty. A number is outside the allowed range. A text is too long or too short. An email address or a phone number is not written correctly. | Yes |
| Error | A link is not a complete web address. A field for whole numbers holds a fraction. | No, until you fix it |

An instance with warnings is saved, so you can finish it later. CEDAR shows "Saved." once the
instance is stored.

## Downloading an Instance

The download button above the form saves the instance as a file on your computer. The formats are
JSON-LD, Turtle, N-Quads and YAML. You can also download the template, or a report on the quality of
the data. See
[Metadata in the Raw Artifact Views](viewing-resource-information.md#metadata-in-the-raw-artifact-views)
for how these formats differ.
