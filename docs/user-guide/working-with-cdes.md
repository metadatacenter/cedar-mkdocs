# Working with caDSR CDEs

A common data element (CDE) is a standard question with a defined set of answers. When studies ask
a question with the same CDE, their answers can be compared and combined. CEDAR holds about 60,000
CDEs from the caDSR, the National Cancer Institute's registry of CDEs. Each one is a published field
that you can add to your own templates and elements.

If you build forms from CDEs in caDSR, you can build the same kind of form in the {{ page.cedarw }}.
CEDAR calls it a template. CEDAR does not import forms from the {{ page.fb }}. To recreate a form,
note the public ID of each of its CDEs and add those CDEs to a template. You need a CEDAR account
to build a template. See [Accounts and Logging In](accounts-and-logging-in.md).

## How caDSR Maps to CEDAR

The two systems use different names for similar parts.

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

## What a CDE Contains

A CDE keeps its caDSR wording and numbering in CEDAR. The table shows CDE 5 as an example.

| CEDAR | caDSR | Example |
| --- | --- | --- |
| Name | Long name, then the public ID in parentheses | Patient Vital Status (5) |
| Identifier | Public ID | 5 |
| Version | Version | 5.0.0 |
| Preferred label | Question text | Vital Status |
| Alternate labels | Alternate question texts | Living Status, Patient Status |
| Help text | Definition | the survival state of the person registered on the protocol. |

caDSR calls the rules for a CDE's answers a value domain. The rules can be a list of permitted
answers, a number range with a unit, or a limit on the length of a text. CEDAR stores each value
domain as a [value constraint](value-constraints.md), a published artifact that many fields can
share. CDEs with the same value domain share one constraint. Its name ends with the public ID and
version of the value domain, as in *Vital Status (2015151v4.1)*.

A CDE uses one specific version of its value constraint. Its answers stay the same when a newer
version of the constraint is published.

## Finding CDEs

You can find a CDE by its name, its public ID, its question text, or its category. The same searches
work in the workspace and in the search window of the Template Designer.

### Searching by Name or Public ID

The public ID is the most direct way to a CDE. If you know something else about it, use one of the
other searches in the table.

| What you know | What to type |
| --- | --- |
| Public ID | `2003301` |
| Long name | `"Patient Vital Status"` |
| Long name and public ID | `"Patient Vital Status (5)"` |
| Words from the definition | `"the survival state of the person"` |
| Question text | `"Vital Status":` |
| A permitted answer | `[pv]="Not Reported"` |

Keep the quotation marks around several words. Without them, a search returns every artifact that
contains any one of the words.

A short public ID such as `5` also occurs in many other names and descriptions. Search for the long
name and the public ID together instead.

The colon after the question text makes CEDAR search the labels of fields, as
[Finding Resources](finding-resources.md#finding-templates-elements-and-fields-by-field-name)
explains. `[pv]` before an answer makes CEDAR search the
[answers that CDEs and value constraints list](finding-resources.md#advanced-searching-listed-answers).
A search does not look at a CDE's alternate labels.

CEDAR also holds CDEs from other collections, and they can appear in the same results. The name of a
caDSR CDE ends with a number in parentheses.

### Browsing by Category

caDSR groups its CDEs by context and classification. CEDAR keeps these groups as categories. Open
the actions menu (**⋮**) at the top right of the Workspace and choose **Categories**, then expand
**CDE** and **NCI caDSR** to explore the hierarchy.

![The NCI caDSR category hierarchy in the CEDAR Workspace](../img/userguide/cadsr/category-leaf-node.png){:width="90%" class="centered"}

To see which categories a CDE belongs to, select it, open the information panel, and choose the
**Categories** tab.

### Opening the CDE Folder

All the caDSR CDEs are in one folder, **caDSR CDE Fields**, which every CEDAR user can view. Click
**Shared with Everyone** to find it, or search for `"caDSR CDE Fields"`. The folder is too large to
read through, so a search or a category is usually quicker. The value constraints are in a second
folder, **caDSR Value Constraints**.

### Finding CDEs With the Same Answers

CDEs that share a value constraint accept the same answers. To list them, open the CEDAR
Workspace and search for the public ID of the value domain, such as `2015151`. Select the value
constraint in the results. The **Used by** section of its details lists the fields that use that
version.

## Building a Template From CDEs

1. In your workspace, click **New** and choose **Template**. Enter a name and a description, and
   leave the identifier empty.

2. Click the magnifying glass in the toolbar on the right. A search window opens.

3. Type the public ID of a CDE and press Enter. Click the CDE in the results to read its description,
   then click **Select**. [Finding CDEs](#finding-cdes) lists other ways to find a CDE.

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
CDE's [value constraint](value-constraints.md). To change them, open the copy and detach the
constraint, as
[Using a Value Constraint in a Template](value-constraints.md#using-a-value-constraint-in-a-template)
describes.

If everyone who uses the CDE needs the change, ask the caDSR Registration Authority at
[caDSR.RA@mail.nih.gov](mailto:caDSR.RA@mail.nih.gov) to make it in caDSR. A later import then brings
the new version of the CDE to CEDAR.

## How CDEs Reach CEDAR

The CEDAR team imports CDEs from a caDSR export. Imports do not follow a fixed schedule, so a recent
change in caDSR may not have reached CEDAR yet. Only released CDEs are imported. A small number of
released CDEs are missing because CEDAR cannot represent their answer rules exactly.

When a CDE changes in caDSR, the import publishes a new version of its field. Templates that use the
earlier version do not change. The categories are updated separately.

CEDAR keeps the parts of a CDE that define the question and its answers. The full record, which
follows the ISO/IEC 11179 standard, remains in [caDSR](https://cadsr.cancer.gov/onedata/Home.jsp){:target="_blank"}.

## References

* [CEDAR Announcement of CDE Support](https://metadatacenter.org/happenings/news/cedar-announces-cde-support/),
  a blog post describing CEDAR's support for CDEs
* [Unleashing the Value of Common Data Elements Through the CEDAR Workbench](https://pmc.ncbi.nlm.nih.gov/articles/PMC7153094/),
  published in the [Proceedings of the AMIA 2019 Annual Symposium](https://knowledge.amia.org/69862-amia-1.4570936), 681–690
