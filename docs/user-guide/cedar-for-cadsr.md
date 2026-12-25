# CEDAR for caDSR Users

If you build forms from common data elements (CDEs) in caDSR, you can build the same kind of form in
the {{ page.cedarw }}. CEDAR calls it a template. The two systems use different names for similar
parts.

| caDSR | CEDAR |
| --- | --- |
| Form | Template |
| Module | Element |
| Question, CDE | Field |
| Question text | Preferred label |
| Alternate question text | Alternate label |
| Definition | Help text |
| Permissible values | Values |
| Context, classification scheme, classification scheme item | Category |

A question on a caDSR form belongs to a module. In CEDAR, a field can sit directly in a template or
inside an element.

CEDAR does not import forms from the {{ page.fb }}. To recreate a form, note the public ID of each of
its CDEs and add those CDEs to a template.

You need a CEDAR account to build a template. See
[Accounts and Logging In](accounts-and-logging-in.md).

## Building a Template From CDEs

1. In your workspace, click **New** and choose **Template**. Enter a name and a description, and
   leave the identifier empty.

2. Click the magnifying glass in the toolbar on the right. A search window opens.

3. Type the public ID of a CDE and press Enter. Click the CDE in the results to read its description,
   then click **Select**. [Working with CDEs](working-with-cdes.md#finding-cdes) lists other ways to
   find a CDE.

    ![A search for a CDE by its public ID](../img/userguide/cadsr/element-search-dialog.png){:width="90%" class="centered"}

4. The CDE appears at the end of the template. Its header shows its version and public ID. Repeat the
   search for each CDE you need.

    ![A CDE in a template](../img/userguide/cadsr/add-cde-to-template.png){:width="90%" class="centered"}

5. Drag a CDE by its header to move it, or click the **✖** in its header to remove it.

6. Click **Save Template**.

A template can also hold fields that are not CDEs. [Building Basic Templates](building-basic-templates.md)
describes the other field types.

To see the form, return to the workspace and click **Populate** beside the template. The form shows
the preferred label of each CDE and offers its permitted answers.

![A form with two CDEs](../img/userguide/cadsr/metadata-editor-view.png){:width="80%" class="centered"}

[Filling Out Metadata](filling-out-metadata.md) explains how to complete a form, and
[Sharing Resources](sharing-resources.md) explains how to give other people access to a template.

## Setting Options on a CDE

A CDE is published, so its name, help text, and answer rules cannot be changed. You can still choose
how your template uses it. Click the header of a CDE to open it.

### Preferred Label

The preferred label is the question text that people see on the form. Click it to choose one of the
CDE's alternate labels. If the CDE has no alternate labels, you can type your own text.

The **Options** tab shows all the alternate labels. It also shows the limits on the answer, such as
the maximum length of a text or the unit of a number. They cannot be changed here.

![The Options tab of a CDE](../img/userguide/cadsr/cde-options.png){:width="70%" class="centered"}

### Values

A CDE with a list of permitted answers has a **Values** tab.

![The Values tab of a CDE](../img/userguide/cadsr/cde-values-link.png){:width="70%" class="centered"}

Keep the whole list. CEDAR refuses to save a template if a value has been deleted from one of its
CDEs. To offer different answers, [change a copy of the CDE](#changing-a-cde).

You can choose one of the values as the default answer in the **Options** tab.

### Required, Multiple, and Hidden

- **Required** marks the question as one that must be answered. A red asterisk appears in the header.
- **Multiple** lets people give more than one answer. Choose the minimum and maximum number.
- **Hidden** leaves the question out of the form. Numeric CDEs do not have this tab.

![The Multiple tab of a required CDE](../img/userguide/cadsr/cde-options-multi.png){:width="70%" class="centered"}

## Grouping CDEs in an Element

An element holds a group of fields that you can add to many templates in one step, as you would reuse
a module in caDSR. To create one, click **New** and choose **Element**. Add CDEs and set their options
as you would in a template, then click **Save Element**.

![An element with five CDEs](../img/userguide/cadsr/element-with-cdes.png){:width="80%" class="centered"}

To add the element to a template, search for it by name in the Template Designer's search window. Set
the options of its CDEs before you add it, because they cannot be changed inside a template.
[Updating Imported Elements](artifact-versioning.md#updating-imported-elements) explains how a later
change to an element reaches the templates that use it.

## Changing a CDE

To use different wording or different answers, change a copy of the CDE. Open the CDE's menu (**⋮**) in
the workspace, choose **Copy to…**, and select a folder of your own. The copy is a draft that you can
edit. It has no public ID, because it is no longer the caDSR CDE.

You can change the name, preferred label, and help text of the copy. Its answers still come from the
CDE's [value constraint](value-constraints.md). To change them, open the copy in the
[new CEDAR Workspace](../tutorials/cedar3/index.md) and detach the constraint, as
[Using a Value Constraint in a Template](value-constraints.md#using-a-value-constraint-in-a-template)
describes.

If everyone who uses the CDE needs the change, ask the caDSR Registration Authority at
[caDSR.RA@mail.nih.gov](mailto:caDSR.RA@mail.nih.gov) to make it in caDSR. A later import then brings
the new version of the CDE to CEDAR.
