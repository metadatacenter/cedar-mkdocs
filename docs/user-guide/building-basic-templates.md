# Building Basic Templates

You build a template in the Template Designer, composing it from fields and elements. The
fields and elements you create can be shared, published on the Web, and reused in other
templates and elements. The finished template generates the form that metadata authors fill
out.

## First Steps

A new template needs a name. A description of what the template represents, such as
"Injury-related treatments", helps other people find it and decide whether to use it.

Click **New** at the upper left of the Workspace and choose **Template** from the menu. This
opens the Template Designer. The card at the top of the page is the template itself. Click
**Name** or **Description** on the card to type into it. The card also shows the template's
version number and whether that version is a draft or published.

![](../img/userguide/template-designer.png){:width="80%" class="centered"}

The template's fields and elements appear in order beneath its card. The **Overview** on the
left lists them by name, and clicking one takes you to it.

You can [save and close a template](#saving-and-closing) at any time and return to it later.
To reopen it, or any template you have access to, double-click it in the Workspace.

### Naming and Describing a Template

CEDAR searches match on an artifact's Name, Identifier, Description, and Version, so choose
words that will help the template be found.

**Name.** Keep the name short enough to fit the Workspace listing, around 40 to 50 characters.
CEDAR names instances by appending "metadata" to the template name, so think of the Name as
the title of the form. You need not add "Template" or "Form" to the end, since the context
already makes that clear.

**Description.** The description can be any length. A sentence or short paragraph is common.
Describe what the template documents. "Metadata describing …" often makes a useful opening.
Because it is a longer field, the description is a good place for keywords you want to search
on.

**Identifier.** A template can also carry an *external* identifier for something it
corresponds to, which is separate from the identifier CEDAR assigns. Most authors leave it
blank. It suits those who want to tie the template to an outside entity that already has a
stable identifier. To set one, click the arrow at the bottom of the template's card and enter
the **Identifier** on the **Metadata** tab. The identifier belongs to the template, not to the
instances filled out from it.

## Adding Fields

A field asks for one piece of metadata. You can define a field directly inside a template or
element, or import a stand-alone Field artifact created separately. Throughout this guide, a
stand-alone Field artifact is written with a capital "F", and a field defined inside a template
or element with a lower-case "f".

### Defining a Field in Place

Click **Add field** below the last item in the template, then choose the type of field you
want. Most types collect an answer from the metadata author. The last few, from **Image** to
**Page Break**, collect nothing and shape how the form is presented. The
[Field Type Reference](#field-type-reference) describes each type. If a type is missing from the
list, open the user menu, choose **Preferences** and check that the type is selected.

![](../img/userguide/field-palette.png){:width="80%" class="centered"}

The new field appears at the end of the template with the cursor in its name. Type the name as
the metadata author should see it. To add a field inside an element, click the element and use
the **Add field** button within it.

To change the order, drag a field by the handle (six dots) at its lower right, or by the
handle beside its name in the Overview. You can also drag a field into an element or out of
one. A line shows where it will land. The up and down arrows in the Overview move an item one
place at a time. The trash icon on a field's card deletes the field, after asking you to
confirm.

### Configuring a Field

Click the arrow at the bottom of a field's card to open its settings, which are grouped into
tabs. The **Configuration** tab holds the settings that decide how the field behaves in this
template.

**Display name and description.** The label and help text shown on the form in this template.
They start out the same as the field's own name and description, which are on the
**Presentation** tab.

**Optional, Recommended or Required.** A required field is marked with an asterisk on the form,
and the Metadata Editor warns the author while it is empty. The author can still save.
A recommended field shows the word "recommended" after its name, to encourage an answer. The author
gets no warning while it is empty.

**Hidden.** Keeps the field out of the form while leaving it in the template.

**Allow multiple.** Lets the author give more than one answer. **Minimum** and **Maximum** set
how many. The Metadata Editor starts with the minimum number of entries, though they need not
be filled, and stops the author from adding more than the maximum.

**Key.** The name that identifies the field's answer in the stored metadata. CEDAR fills it in
from the field's name.

**Property IRI.** The relationship between a field's parent, which is its template or element,
and the field's value. With the property "has study characteristic" from the Ontology of
Clinical Research (`http://purl.org/net/OCRe/OCRe.owl#OCRE406000`), the metadata reads as
`<parent> has_study_characteristic <value>`. CEDAR assigns a property of its own to every new
field. To use one from an ontology, click **Replace** and search for it, or click **Enter IRI
manually** if you already have its IRI.

The remaining tabs hold the field's own definition. The **Presentation** tab sets its name,
description and language, along with any alternate ways of asking the same question. The
**Constraint** tab controls which answers the field accepts. The **Metadata** and
**Version** tabs show its identifier, dates and history.

The **Annotations** tab records facts about the field itself. Each
[annotation key](../yaml-spec/annotations.md) must be a
[standalone absolute IRI](../yaml-spec/core-structure.md#standalone-absolute-iris). For example, use `https://example.org/review` as the key and
`Checked` as the text value. To link to a protocol, use `https://example.org/protocol`
as the key and the protocol's own IRI as the value.

### Constraining the Answers

What the **Constraint** tab offers depends on the type of field. A text field can have a minimum
length, a maximum length and a regular expression that answers should match. A number field can
have a datatype, a lowest and highest value, a number of decimal places and a unit of measure.
Nearly every type also takes a default value, which the form fills in for the author.

A Multiple Choice, Checkboxes or List field takes its options from a list you type on this tab.
Press Enter to start the next option, or paste a list to add one option for each line. Such
lists suit short sets of answers that only your template needs. When the answers are concepts
that other people also use, choose a **Controlled Terms** field instead. Its answers come from
ontologies, so each one carries an identifier as well as a label.

![](../img/userguide/field-values-tab.png){:width="80%" class="centered"}

Click **Select** to search for the terms, branches and ontologies that the field should accept.
For guidance on finding good ones, see
[Choosing Controlled Terms](more-fair-templates.md#choosing-controlled-terms).

![](../img/userguide/controlled-term-picker.png){:width="80%" class="centered"}

Some rules are worth sharing between templates. **Use published value constraint…** applies a
set of rules that someone has already defined and published, as described in
[Value Constraints](value-constraints.md).

### Checking the Form

The button at the far right of the Template Designer's toolbar opens a preview of the form next
to the template. The preview starts out read-only. Choose **Editable** to try filling the form
in. Nothing you enter in the preview is saved.

### Creating a Stand-Alone Field

A stand-alone Field can be reused in many templates and elements. A Field artifact holds
exactly one field, and that field must be one that collects an answer.

Click **New** in the Workspace and choose **Field**. The Field Designer asks which type of
field you want, then shows the field with its settings. Enter its name, set its constraints and
save it. There is no **Configuration** tab, because those settings belong to each template that
uses the Field.

![](../img/userguide/field-designer.png){:width="80%" class="centered"}

Once the Field is saved, you can manage it from the Workspace, as described in
[Managing Resources](managing-resources.md), and
[import it](#importing-fields-and-elements) into templates and elements.

## Adding Elements

An element groups fields that belong together, such as the parts of an address. It can also
contain other elements, though never itself. An author fills the group out as a unit, and an
element that allows multiple entries lets them fill it out more than once.

To make an element for one template, click **Add element** in the Template Designer. Name the
element, then add fields to it with the buttons inside it. An element's settings are opened with
the arrow at the bottom of its card. Its **Configuration** tab has the same display name, key,
property and **Allow multiple** settings as a field's.

### Creating a Reusable Element

An element that several templates should share is created on its own. Click **New** in the
Workspace and choose **Element**. This opens the Element Designer, which works like the
Template Designer.

![](../img/userguide/element-designer.png){:width="80%" class="centered"}

If you have already built the element inside a template, you do not need to build it again. Open
the element's **Version** tab and click **Save as reusable draft** or **Publish as reusable**.
Either one saves it as an artifact of its own. A published version cannot be changed, so CEDAR
asks you to confirm before it publishes.

### Importing Fields and Elements

Click **Import fields and elements** in the Template Designer or Element Designer to add
artifacts that already exist.

![](../img/userguide/import-window.png){:width="80%" class="centered"}

Type part of a name and click **Search**. The results include the fields and elements you have
permission to read, each with its version number and status. In the example, a search for
"Address" finds both an element and a field.

![](../img/userguide/import-window-search.png){:width="80%" class="centered"}

Click each result you want. It joins the **Selected items** list, where you can remove it or
change the order. Click **Done** to add the selected items to the end of your template or
element.

What you can change afterwards depends on whether the imported version is published:

| Imported version | How it is added | What you can change |
| --- | --- | --- |
| Published | A link to that version | Its configuration in this template, such as its display name and whether it allows multiple entries. |
| Draft | A copy | Everything. Your changes do not affect the original. |

A published version cannot change, so everyone who imports it has the same content. To change
that content for your template alone, open the item's **Version** tab and click **Detach to
edit**, which replaces the link with a copy. When a newer version is published, the same tab
offers to upgrade to it. See
[Updating Imported Elements](artifact-versioning.md#updating-imported-elements).

## Saving and Closing

Click **Save** at the upper right to save a template, element or field. The word beside the
button says where your work stands:

| Status | Meaning |
| --- | --- |
| Unmodified | Nothing has changed since you opened it. |
| Modified | There are changes you have not saved. |
| Saved | Your last changes are saved. |
| Read only | You cannot save changes to it. |

A published version is always read only, as is an artifact on which you hold only the Viewer
role. To change a published version, create a new draft from it, as described in
[Artifact Versioning](artifact-versioning.md). To change an artifact you can only view, copy it
in the Workspace and edit the copy.

### Fixing Errors

CEDAR checks the artifact as you work. If something is missing or inconsistent, such as a field
without a name, a list without options or a minimum above its maximum, a bar across the top
says how many errors to fix before saving. Click the bar to list them. The Overview marks the
item that has the error, and its card says what is wrong. **Save** is unavailable until the
errors are fixed.

If your session ends while you are working, click **Sign in again**. A window opens for you to
sign in, and your unsaved changes stay in the designer.

### Changing a Template Already in Use

Metadata may already have been created from a template you are editing. If your changes would
affect that metadata, CEDAR asks before it saves. **Create new draft** publishes the existing
version and saves your changes as a new draft, and the existing metadata stays with the version
it was created from. **Keep editing** returns you to the template without saving.

### Leaving the Designer

**Workspace**, at the upper left, returns you to where you opened the artifact. If you have
unsaved changes, CEDAR asks whether to discard them or keep editing. Your browser asks a similar
question if you close the window or leave the page another way.

There is no undo, so save a copy before making large or experimental changes. If you need to
recover an earlier state of your work, contact the CEDAR team, who may be able to restore it.

## Field Type Reference

The following types collect an answer. All of them can be required or recommended except
Attribute Value. All of them can allow multiple entries except Multiple Choice, Checkboxes,
Multi-select List and Attribute Value, whose own design settles how many answers an author can
give.

| Field Type | What the Author Enters | Constraints |
| --- | --- | --- |
| Text | A short line of text | Minimum and maximum length, regular expression, published value constraint |
| Paragraph | Text of any length | Minimum and maximum length |
| Multiple Choice | One option, chosen from buttons | The list of options |
| Checkboxes | Any number of options, chosen from checkboxes | The list of options |
| List | One option, chosen from a drop-down list | The list of options |
| Multi-select List | Any number of options, chosen from a drop-down list | The list of options |
| Temporal | A date, a time, or a date with a time | Which of the three, the granularity, the 12-hour or 24-hour format, whether to show a time zone, published value constraint |
| Boolean | True or false | Published value constraint |
| Duration | A length of time, such as 2 hours 30 minutes | Coarsest and finest unit, minimum and maximum, published value constraint |
| Email | An email address | |
| Link | A web address | |
| Phone | A telephone number | |
| Number | A number | Datatype, minimum and maximum value, decimal places, unit of measure, published value constraint |
| Controlled Terms | A term from an ontology | The terms, branches and ontologies allowed, or a published value constraint |
| Attribute Value | An attribute's name and its value, both chosen by the author | |

Seven more types hold an identifier from an established registry. The author searches the
registry by name or enters the identifier.

| Field Type | What the Identifier Refers To |
| --- | --- |
| ORCID | A researcher |
| ROR | A research organization |
| PFAS | A PFAS chemical |
| RRID | A research resource, such as an antibody or a software tool |
| PubMed | A publication in PubMed |
| NIH Grant ID | A grant from the National Institutes of Health |
| DOI | A publication, dataset or other item with a Digital Object Identifier |

The remaining types collect nothing. They change how the form is presented to the author.

| Field Type | What It Adds to the Form |
| --- | --- |
| Image | An image, given by its web address |
| Rich Text | Formatted text |
| YouTube | A YouTube video, given by its video ID |
| Section Break | A heading that separates one part of the form from the next |
| Page Break | The start of a new page. Only templates can have page breaks. |
