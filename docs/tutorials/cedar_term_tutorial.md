# CEDAR Controlled Term Tutorial

When you design a template field, you decide what its values are allowed to be,
and the most valuable thing you can do is tie those values to terms that already
exist in a shared vocabulary. This tutorial is a close look at how CEDAR lets you
do that. It assumes you have done the basic [CEDAR Tutorial](cedar_tutorial.md)
and can already create a folder, design a template, and add fields.

The weakest way to define a field is to leave it as free text. Two people then
write "kidney", "Kidney", and "renal", and no program can tell they mean the same
thing. CEDAR instead lets you constrain the field to terms drawn from an ontology
repository, so every value someone enters is a real, resolvable identifier that
means the same thing to everyone and to every program. CEDAR draws terms from
[BioPortal](https://bioportal.bioontology.org), an open repository of biomedical
ontologies, and from other sources of controlled vocabularies.

You can select an ontology, a branch or individual terms directly on a field.
When several fields need the same answers, you can also define the rules once
and bind each field to a published [value constraint](../user-guide/value-constraints.md).

One thing this tutorial deliberately shows is that the right term rarely just
appears. BioPortal holds hundreds of ontologies, the same word names different
things in many of them, and the concept you want is often buried deep inside a
large ontology rather than sitting at the top. Finding it takes searching,
narrowing, and judgment.

You will build **Tissue Sample** with three kinds of ontology constraint.
An optional **PFAS Test** exercise shows how to reuse and combine published
constraints. You need a CEDAR account for the hands-on steps.

## Start the Template

Open [**workspace.metadatacenter.org**](https://workspace.metadatacenter.org) and sign in.
Create a folder to work in, open it, and choose **New → Template**. Name the
template `Tissue Sample` and give it a short description.

![The empty Tissue Sample template in the designer](term-img/01-template-designer.jpg)

Use **Add field → Text** to add two ordinary text fields, `Sample ID` and
`Lab ID`, with no constraints. Not every field needs a controlled vocabulary; a
local identifier is just a string, and forcing it into an ontology would help
no one. These two fields also give the template some context before the controlled
fields.

![The template with two plain text fields](term-img/02-plain-fields.jpg)

## Field 1: Cell Type, Bound to a Whole Ontology

The first controlled field is `Cell Type`. Every value it should ever hold is a
cell type, and there is a single ontology whose entire purpose is to name cell
types: the Cell Ontology. When an ontology's whole scope matches your field, the
simplest and most complete constraint is to bind the field to all of it.

Choose **Add field → Controlled Terms** and name the field `Cell Type`. Expand
its settings using the chevron, select **Constraint**, and click **Select** beside
**Choose a constraint**. The picker offers **Terms**, **Branches**
and **Ontologies**. For this field, choose a whole ontology.

![Choosing what to search for in the picker](term-img/03-picker-modes.jpg)

Results identify their source, such as BioPortal or OBO Foundry, alongside the
ontology acronym. They also show source releases, with an **of N** control for
the release history. Leave the vocabulary release unchanged for this exercise.

In **Find terms, branches, or ontologies**, enter `Cell Ontology` and choose the **Ontologies** tab.
Find **Cell Ontology (CL)** among the results. The counts beside the results
refer to terms matching your search, not to the total size of each ontology. This
is the first point where judgment matters, and it matters more than a single clean
result suggests. BioPortal holds well over a thousand ontologies, and they vary
enormously in quality. Some are community standards: broadly adopted, actively
maintained, and carefully governed. Others are partial, stale, or one-off uploads
that almost no one else uses. Often several ontologies cover the same subject,
differing in scope, granularity, and how actively they are kept up. Choosing well
means preferring the ontology that is well maintained and widely used for your
subject, so the terms you commit to are ones others rely on too and will keep
resolving. For cell types that ontology is the Cell Ontology, part of the OBO
Foundry and used across biomedicine, which is why this field binds to it rather
than to some other collection that merely mentions cells.

![The Cell Ontology, found in BioPortal](term-img/04-ontology-search.jpg)

Click the **Cell Ontology** result with the acronym **CL** to see its ontology IRI.
Click **Select** to add the whole ontology to the **Constraint** table, then
**Done** to apply the constraint to the field.

![The Cell Ontology opened, with the whole-ontology option](term-img/05-ontology-selected.jpg)

The **Constraint** tab now shows the field bound to the entire Cell Ontology
(source CL). Terms from that ontology are allowed values; terms outside it are
not.

![Cell Type constrained to the whole Cell Ontology](term-img/06-cell-type-constrained.jpg)

## Field 2: Organ, Bound to a Branch

Binding a whole ontology works when an ontology is about exactly your field.
Often none is. An organ is a piece of anatomy, and any ontology broad enough to
define organs also defines much more: tissues, cells, body regions, whole
organisms. A field that should hold an organ cannot be bound to such an ontology
whole, because that would let someone enter a tissue or a cell as well. What you
want is a *branch*: the single class *organ*, together with everything beneath
it. Which ontology that branch lives in you do not assume in advance; finding it
is part of the work.

This field is also where finding the term takes real work, so it is worth doing
carefully. Collapse the Cell Type settings, add a **Controlled Terms** field
named `Organ`, and open **Constraint → Select**. Search for `organ` on the
**Terms** tab. The result shows the problem with a bare term search: many
matches across many ontologies, with classes named variations of "organ".
Open the **Organ** result group to see the ontologies that use that label. The
same word means slightly different things in each, and you still need to choose
the right source.

![The organ result group expanded across many ontologies](term-img/07-organ-unscoped.jpg)

The way through is to recognize which of these ontologies is the one to trust for
anatomy and narrow the search to it. For anatomy that is Uberon, the Uber Anatomy
Ontology, an OBO Foundry standard used across biomedicine. Enter `Uber Anatomy Ontology` and choose the **Ontologies** tab.
Under **Narrow search to**, open **All ontologies**, check **UBERON Uber Anatomy Ontology**, and
click **Apply**. This keeps subsequent searches within Uberon.

![Narrowing the search to Uberon](term-img/08-organ-scope.jpg)

Change the search text back to `organ` and switch to **Branches**. The query
now returns only Uberon branches. The concept you want is `organ`, with the
identifier `UBERON:0000062`. Beneath it
sit compound organ, sense organ, and the rest of the anatomy you would expect a
sample's organ to be.

![The search narrowed to Uberon's organ classes](term-img/09-organ-scoped.jpg)

Open the **organ** result group and click its **UBERON · Uber Anatomy Ontology**
entry. Check that **organ** is the expanded node in the hierarchy. Click
**Select branch** and then **Done**.

![Selecting organ and choosing to take its branch](term-img/10-organ-branch.jpg)

The field is now constrained to the organ branch of Uberon. A value must be that
class or one of its descendants, so the field accepts any organ and nothing that
is not one.

![Organ constrained to the Uberon organ branch](term-img/11-organ-constrained.jpg)

## Field 3: Assay Type, Assembled from Individual Classes

The last field takes the most manual work. Sometimes no single ontology or branch
captures the values you want to allow, and the right answer is to assemble the
constraint yourself, choosing individual classes one at a time. This template
should accept only a few specific assays, so rather than reuse an existing
grouping you name the exact terms.

Collapse the Organ settings, add a **Controlled Terms** field named `Assay
Type`, and open **Constraint → Select**. Search for `histopathology assay` on
the **Terms** tab. Use **All ontologies** to narrow the search to **OBI Ontology for
Biomedical Investigations**. Open the matching result group and click its
**OBI** entry to inspect the term.

![Searching OBI for the first assay type](term-img/12-assay-search.jpg)

Click **Select term** and then **Done**. To add another term, click
**Select** on the field to reopen the picker.

![The field with its first assembled class](term-img/13-assay-one.jpg)

Repeat for `imaging assay` and then `microscopy assay`. Each search contributes
one class. The **Constraint** tab now lists all three, assembled by hand into
exactly the set of assays this template permits. The classes need not come from the same
ontology; you could draw each from wherever it is best defined and combine them
on one field.

![Assay Type constrained to three assembled classes](term-img/14-assay-classes.jpg)

## Save

The template now has three controlled fields, each constrained a different way: a
whole ontology, a branch, and a set of assembled classes.

![The finished Tissue Sample template](term-img/15-all-fields.jpg)

Click **Save**. When the status reads **Saved**, click **Workspace** to return
to your folder. The `Tissue Sample` template sits alongside anything else you
have built.

![The saved Tissue Sample template in the folder](term-img/16-saved.jpg)

## Fill an Instance

A template is a blueprint. The metadata you actually collect are *instances* of
it, one per sample, and it is when you fill an instance that the constraints you
set earn their place: each controlled field becomes a guided picker that offers
only its allowed values. Open the template's **⋮** menu and choose **Populate**
to create one.

![The blank instance form](term-img/17-instance-empty.jpg)

Sample ID and Lab ID are ordinary text, so you type them freely: enter
`TS-0001` and `LAB-0042`. The controlled fields behave differently. In Cell Type,
begin typing `hepat` and the field
offers *hepatocyte* and its neighbors from the Cell Ontology, and nothing from
outside it; choose *hepatocyte*. In Organ, type `liver` and the field offers
*liver* from the Uberon organ branch. Neither field will accept a value that is
not in the vocabulary you bound it to. Assay Type shows the constraint at its
tightest: you assembled it from exactly three classes, so it offers exactly those
three and nothing else.

![Two fields filled, the third offering its allowed values](term-img/18-instance-autocomplete.jpg)

Choose *histopathology assay* and the instance is complete.

![The finished instance](term-img/19-instance-filled.jpg)

Click **Save** and wait for **Saved**. The instance carries the values you chose
not as text but as the ontology terms behind them, each with a stable identifier,
ready for anyone or any program
to interpret without guesswork.

## Reuse Published Constraints for PFAS

EPA Methods 533 and 537.1 each target a specific list of PFAS chemicals.
Suppose your lab publishes a controlled-term constraint for each method.
Each constraint lists the chemicals by their CompTox identifiers, using
the EPA Substance Registry Services lists below to determine membership.
You can then build a form that records which chemical a lab measured.

This example has three optional fields:

| Field | Allowed Values | Distinct Chemicals |
| --- | --- | --- |
| PFAS Method 533 | [EPA Method 533 list](https://cdxapps.epa.gov/oms-substance-registry-services/substance-list-details/477) | 25 |
| PFAS Method 537.1 | [EPA Method 537.1 list](https://cdxapps.epa.gov/oms-substance-registry-services/substance-list-details/475) | 18 |
| PFAS Drinking Water | Both method lists together | 29 |

The lists overlap. A chemical in both lists counts once in the combined field.
The EPA's [comparison of Methods 533 and 537.1](https://www.epa.gov/sites/production/files/2019-12/documents/table_of_pfas_methods_533_and_537.1.pdf)
shows which chemicals the methods share.

### Combine the Two Methods

To try this exercise, you need access to published controlled-term constraints
for both methods. Check the terms in each published version against the EPA
lists before using it. If your workspace has no such constraints, you can
[create and publish them](../user-guide/value-constraints.md#building-controlled-term-constraints)
from the individual terms available in your terminology service.

1. In **Workspace**, choose **New → Value constraint**. Name it `PFAS Drinking Water`
   and select **Controlled term** on the **Constraint** tab.
2. Click **Reference value constraint…** and select the published version for
   Method 533. Repeat for Method 537.1. Keep the two references as separate
   entries so a chemical qualifies if either method includes it.
3. Save the draft and [preview its terms](../user-guide/value-constraints.md#checking-admitted-terms-with-preview).
   For the lists above, you should find 29 distinct chemicals. Check that
   perfluorooctanoic acid (PFOA) appears only once, then publish the constraint.

### Bind the Fields

Create a template named `PFAS Test` with the three optional **Controlled Terms**
fields in the table. For the second field, use `PFAS Method 537-1` as its key
and `PFAS Method 537.1` as its display name. Field keys cannot contain a period.

On each field's **Constraint** tab, click **Use published value constraint…**,
choose the corresponding published version and click **Bind**. Use the
combined constraint for **PFAS Drinking Water**. See
[Using a Value Constraint in a Template](../user-guide/value-constraints.md#using-a-value-constraint-in-a-template)
for an illustrated example.

Save the template and choose **Populate** from its Workspace menu. In the
combined field, select **Perfluorooctanoic acid** and save the instance.
The answer identifies the chemical. The field binding identifies which
published rules admitted it.

## Choosing a Constraint

Choose an ontology when its whole vocabulary fits the question. Use a branch
when only one part applies, or list individual terms when you need exact
control over the choices. Publish a reusable constraint when several fields
should share those choices or when you need to combine them with other lists.
