# Working with CDEs

A common data element (CDE) is a standard question with a defined set of answers. When studies ask
a question with the same CDE, their answers can be compared and combined. CEDAR holds about 60,000
CDEs from the caDSR, the National Cancer Institute's registry of CDEs. Each one is a published field
that you can add to your own templates and elements.

[CEDAR for caDSR Users](cedar-for-cadsr.md) covers building templates and elements from CDEs.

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

Keep the quotation marks around several words. Without them, a search returns every artifact that
contains any one of the words.

A short public ID such as `5` also occurs in many other names and descriptions. Search for the long
name and the public ID together instead.

The colon after the question text makes CEDAR search the labels of fields, as
[Finding Resources](finding-resources.md#finding-templates-elements-and-fields-by-field-name)
explains. A search does not look at a CDE's alternate labels or at its permitted answers.

CEDAR also holds CDEs from other collections, and they can appear in the same results. The name of a
caDSR CDE ends with a number in parentheses.

### Browsing by Category

caDSR groups its CDEs by context and classification. CEDAR keeps these groups as categories. In the
left column of the workspace, open **CATEGORIES**, then **CDE**, then **NCI caDSR**. The arrow beside
a category opens the level below it. Click the name of a category to list its CDEs, including those
in all the levels below it.

![The CDEs of a category in the CEDAR Workbench](../img/userguide/cadsr/category-leaf-node.png){:width="90%" class="centered"}

The [new CEDAR Workspace](../tutorials/cedar3/index.md) does not list artifacts by category.

To see which categories a CDE belongs to, select it, open the information panel with the **i** icon,
and choose the **Category** tab.

### Opening the CDE Folder

All the caDSR CDEs are in one folder, **caDSR CDE Fields**, which every CEDAR user can view. Click
**Shared with Everyone** to find it, or search for `"caDSR CDE Fields"`. The folder is too large to
read through, so a search or a category is usually quicker. The value constraints are in a second
folder, **caDSR Value Constraints**.

### Finding CDEs With the Same Answers

CDEs that share a value constraint accept the same answers. To list them, open the new CEDAR
Workspace and search for the public ID of the value domain, such as `2015151`. Select the value
constraint in the results. The **Used by** section of its details lists the fields that use that
version.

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
