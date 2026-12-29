# Value Constraints

When you build metadata templates in CEDAR, the same answer rules often come up on more than one
form — an accession code format used across a lab, a valid measurement range and unit, or a curated
list of terms from an ontology. Rather than re-entering those rules on every field, you can save
them once as a **value constraint**: a standalone, versioned artifact that any template or field can
share.

A field bound to a value constraint takes its datatype and validation rules from a specific
published version of that constraint. It still keeps its own name, description, help text,
requiredness, repetition, and default value. When the rules later change, you publish a new version
of the value constraint without disturbing existing templates; template authors can see what changed
and upgrade when they are ready.

Value constraints follow the same draft-and-publish model as templates, elements, and fields. See
[Artifact Versioning](artifact-versioning.md) for the general versioning workflow.

## Creating a Value Constraint

To create a value constraint, open the **New** menu in the Workspace and choose **Value
constraint**.

![](../img/userguide/vc-new-menu.png){:width="80%" class="centered"}

CEDAR opens the Value Constraint Designer with a new `0.0.1` draft. Give the constraint a name and
description, then choose the kind of answer it governs on the **Constraint** tab:

- **Controlled term** — terms drawn from ontologies, ontology branches, individual classes, or
  other published value constraints.
- **Text** — text checked for minimum length, maximum length, or a regular-expression pattern.
- **Numeric** — whole or decimal numbers, with optional minimum and maximum bounds, decimal places,
  and a unit of measure.
- **Temporal** — dates, times, or timestamps at the precision you choose (from year down to
  fractional seconds), with an optional timezone for clock times.
- **Duration** — spans of time, optionally limited to a range of units (such as hours through
  minutes) and minimum or maximum lengths.
- **Boolean** — true or false answers.

Suppose your lab assigns every specimen an uppercase accession code starting with `SP-`, between 5
and 16 characters long. In the example below, **Specimen Accession Code** captures that rule once
as a **Text** constraint with a minimum length of 5, a maximum length of 16, and the pattern
`^SP-[A-Z0-9]+$`. Click **Save** to store the draft in your current folder.

![](../img/userguide/vc-create-text.png){:width="80%" class="centered"}

CEDAR checks your rules as you work. If an entry is incomplete or contradictory — such as a minimum
larger than a maximum or an invalid pattern — CEDAR marks the problem and disables **Save** until
you fix it. A summary bar at the top collects any errors; clicking one takes you straight to the
setting that needs attention. Warnings appear separately and do not block saving. If you switch to
a different constraint type after entering rules, CEDAR asks before clearing what you have entered.

The **Annotations** tab records facts about the constraint. Each annotation key must
be a standalone absolute IRI accepted by CEDAR. The value can be text or an absolute
IRI. For example, to say which protocol specifies the accession code format, use
`https://example.org/protocol` as the key and `https://example.org/protocols/SP`
as the value. The [YAML example](../yaml-spec/value-constraints.md) shows how CEDAR
records this link.

**Metadata** shows the constraint's identifier and timestamps and lets you add an
optional external schema identifier and language tag. **Version** tracks its revision history.

## Building Controlled-Term Constraints

Simple text or numeric rules take only a moment to define, but ontology vocabularies rarely fit a
metadata form out of the box. You might need an entire ontology, only the specific terms beneath a
branch, the overlap between two classifications, or a shared list with a few unwanted terms removed.
A **Controlled term** value constraint lets you shape that exact set of answers.

### Choosing Ontologies, Branches, and Terms

On the **Constraint** tab, the embedded term picker lets you search across vocabularies — or narrow
to specific ontologies by name or acronym first — and add whole ontologies, ontology branches, or
individual terms. Expanding any selected row shows its source vocabulary, release, IRI, definition,
and place in the hierarchy.

For a branch, you can limit how deep into the hierarchy to go (`0` includes the entire branch) and
choose which terms to admit: the root term and its descendants, descendants only without the root,
or only the leaf terms at the bottom. By default, retired and obsolete terms are left out, and CEDAR
warns you if you explicitly select an obsolete term. Turn on **Include retired / obsolete terms**
when your metadata needs to accept them.

Because ontologies change over time, you can pin an entry to a specific release from its release
history, or leave it on `latest`. When you publish the value constraint, CEDAR pins any unpinned
ontologies and branches to the release currently served by its terminology store so the published
list stays reproducible.

### Combining Constraints and Intersections

You do not have to rebuild a curated vocabulary from scratch every time a new template needs a
superset or subset of it. Click **Reference value constraint…** to include every term admitted by a
specific published version of another controlled-term value constraint. You can open any referenced
constraint directly from its row to inspect its rules; if someone later views your constraint
without read access to a referenced one, CEDAR displays it as *Private value constraint* without
exposing its name.

When you need only the terms that satisfy more than one classification at once, click **Add
intersection group…**. An **All of:** group takes two or more items — terms, branches, ontologies,
or referenced value constraints — and admits only the terms that belong to *every* member of the
group.

### Excluding Unwanted Terms

Often a branch or referenced constraint is almost right except for a few terms that do not belong in
your study. Open **Exclude terms or value constraints…** to remove individual terms, branches, whole
ontologies, or another published controlled-term value constraint (a constraint cannot exclude
itself).

Exclusions are subtracted from the entire constraint, removing matching terms even if they were
admitted by more than one branch, intersection, or referenced constraint. Excluding a single term
removes only that term and leaves its descendants eligible; excluding a branch removes the branch
according to its scope and depth.

The draft below puts all three pieces together for a **Vascular Anomaly Classification** constraint.
It pulls in the published **Capillary Malformations** (`1.0.0`) constraint, intersects two
overlapping branches of ISSVA (*Simple vascular malformation* and *Vascular anomaly of major named
vessel*), and excludes two individual terms (*Nevus simplex* and *Sporadic arteriovenous fistula*).

[![Draft Vascular Anomaly Classification showing a referenced constraint, an intersection group, and two excluded ISSVA terms](../img/userguide/vc-exclude-draft.png){:width="100%" class="centered"}](../img/userguide/vc-exclude-draft.png "Open the full-size draft example"){:target="_blank" rel="noopener"}

Standalone value constraints keep all exclusions together in this single section rather than listing
them per ontology, as inline controlled-term fields in a template do. If you open a constraint that
carries legacy per-ontology exclusions, CEDAR moves them here automatically.

## Publishing and Previewing a Value Constraint

You can edit and save a draft as often as you need, but fields can only bind to **published** value
constraints. When your rules are ready, open the constraint's menu (**⋮**) in the Workspace, choose
**Publish**, and enter a `major.minor.patch` version number.

Publishing freezes the rules so they can no longer be edited and pins any unpinned ontologies and
branches to the active release in CEDAR's terminology store. Below is **Vascular Anomaly
Classification** after publishing as version `1.0.0`. The designer opens it read-only, shows its
composed rules and **Excluding:** table in a compact summary, and offers **Create new version** when
you are ready to make changes.

[![Published Vascular Anomaly Classification with two excluded ISSVA terms](../img/userguide/vc-coded-composed.png){:width="100%" class="centered"}](../img/userguide/vc-coded-composed.png "Open the full-size published example"){:target="_blank" rel="noopener"}

### Checking Admitted Terms With Preview

When a controlled-term constraint combines branches, references, intersections, and exclusions, it
helps to check the exact list of terms those rules actually produce. Controlled-term constraints add
a **Preview** tab that works both while you are drafting and after you publish. Opening it expands
your rules through CEDAR's terminology server and lists every admitted term with its label, code,
source, and IRI.

Here, **Vascular Anomaly Classification** (`1.0.0`) resolves to 24 ISSVA terms, with *Nevus simplex*
and *Sporadic arteriovenous fistula* removed. You can search the table with **Filter terms**, narrow
to **Active terms only** when retired terms are included, click **Refresh** after editing a draft,
or export the expanded list with **Download CSV** or **Download JSON** to review it outside CEDAR.

![](../img/userguide/vc-preview-terms.png){:width="80%" class="centered"}

## Using a Value Constraint in a Template

Once a value constraint is published, you can bind compatible fields to it in any template or
standalone Field. In the Template Designer, **Text**, **Number**, **Date**, **Time**, **Duration**,
**Boolean**, and **Controlled Terms** fields all support bindings (**Date** accepts date and
date-time constraints, while **Time** accepts time constraints).

To bind a field, open the template in the Template Designer, select the field, and switch to its
**Constraint** tab. Click **Use published value constraint…** above the inline rules. CEDAR opens
**Choose a published value constraint**, filtered automatically to published constraints compatible
with that field type.

Here, a **Clinical Specimen** template has a **Specimen Code** text field, and the picker finds the
published **Specimen Accession Code** (`1.0.0`) constraint. Click **Bind** to attach it.

![](../img/userguide/vc-designer-bind-picker.png){:width="80%" class="centered"}

Once bound, the field displays a card naming the value constraint and its exact published version,
with an open button to inspect the constraint in a new tab. The shared rules appear read-only so
they cannot be edited by mistake, while the field's own name, description, help text, requiredness,
repetition, and **Default value** remain editable.

![](../img/userguide/vc-designer-bound-field.png){:width="80%" class="centered"}

Two actions on the card let you manage the binding later:

- **Change version…** upgrades or switches the field to another published version of the same value
  constraint. If a controlled-term field has a default value that the target version no longer
  admits, CEDAR asks you to clear it.
- **Detach** removes the link to the value constraint (after asking for confirmation) and copies its
  effective rules back into editable inline rules on that field alone, leaving other templates
  untouched. Before saving, **Undo** reverses either a bind or a detach.

## Filling Out Templates With Bound Fields

When someone fills out a template in the Metadata Editor, bound fields behave just like ordinary
inline fields while enforcing the pinned value constraint in real time.

In the **Clinical Specimen** form below, **Specimen Code** checks `SP-2026A` against **Specimen
Accession Code** (`1.0.0`), showing the 5-to-16 character limit as you type. **Vascular Anomaly** —
bound to **Capillary Malformations** (`1.0.0`) — restricts search and autocomplete to terms admitted
by that constraint, here offering *Nevus simplex*. When the metadata instance is saved, CEDAR also
records the selected term's vocabulary source and release provenance alongside the answer.

![](../img/userguide/vc-metadata-editor.png){:width="80%" class="centered"}

## Revising and Comparing Versions

When rules evolve, you do not edit a published value constraint in place. Instead, create a new
draft from the published version — choose **Create Draft** from its menu (**⋮**) in the Workspace,
or click **Create new version** in the read-only Value Constraint Designer. Every template and
value constraint that already points to the earlier version stays pinned to it until its author
decides to upgrade.

With controlled-term constraints, editing a rule or updating an ontology release can have ripple
effects that are hard to judge by eye. CEDAR compares the expanded term lists for you and groups
the changes into **Added**, **Removed**, **Newly obsolete**, and **Labels changed**.

Suppose you revise **Vascular Anomaly Classification** to `1.1.0` so that *Nevus simplex* is
admitted again and *Arteriovenous fistula* is excluded instead. On the **Version** tab in the Value
Constraint Designer, clicking **Compare with previous version** shows that both revisions admit 24
terms overall, with *Nevus simplex* added and *Arteriovenous fistula* removed.

![](../img/userguide/vc-compare-versions.png){:width="80%" class="centered"}

To compare any two saved revisions in a constraint's history — not just adjacent ones — open the
constraint's **Version** tab in the Workspace information panel and click **Compare versions…**.

## Managing Value Constraints in the Workspace

Value constraints live in your Workspace folders alongside templates, elements, and fields. You can
filter a folder or search results by **Value constraint**, click the preview icon (eyeball) on any
row to inspect a constraint read-only without leaving your folder, or open its menu (**⋮**) to
copy, move, share, publish, or delete it.

You can find a constraint by its title or description, or by an answer it lists. Searching for
`[pv]=Female` finds every constraint you can read that lists the answer *Female*.
[Finding Resources](finding-resources.md#advanced-searching-listed-answers) describes these searches.

Selecting a constraint opens its **Details** panel on the right, showing a summary of its rules
(**Value constraint type**), its identifier, and an editable description. Below that, the **Used
by** section lists every template, field, or other value constraint that references that version.
Here, **Specimen Accession Code** (`1.0.0`) shows that it is used by the **Clinical Specimen**
template. To protect templates from broken bindings, CEDAR refuses to delete a value constraint
while any field or other value constraint still references it.

![](../img/userguide/vc-workspace-listing.png){:width="80%" class="centered"}

## Sharing and OpenView

Value constraints use the same permissions and sharing controls as templates, elements, and fields;
see [Sharing Resources](sharing-resources.md).

To make a published value constraint readable to people without a CEDAR account, enable **OpenView**
from its menu (see [OpenView](openview.md)). Its public page shows the constraint's type,
description, rules, and excluded terms — including any pinned vocabulary releases, such as
`ISSVA · 1.1.3` below. Readers can inspect the metadata and annotations, search or export the
expanded list of admitted terms as CSV or JSON, or download the constraint definition itself as
**JSON** or **YAML**. When a shared or public constraint references a private value constraint,
viewers can still preview and evaluate the combined terms without the private constraint's name or
identity being disclosed.

![](../img/userguide/vc-openview.png){:width="80%" class="centered"}

CEDAR also includes a library of published HL7 FHIR value sets ready to bind to template fields,
and coded value constraints can be exported back to FHIR R4 or R5 ValueSet JSON. See
[Working with FHIR Value Sets](working-with-fhir-value-sets.md).

For the formal file formats behind standalone value constraints and bound fields, see
[Reusable Value Constraints (YAML)](../yaml-spec/value-constraints.md) and
[Standalone Value Constraint Artifacts (JSON Schema)](../json-schema-spec/value-constraints.md#standalone-value-constraint-artifacts).
To embed the Value Constraint Designer in your own web application, see the
[CEDAR Embeddable Value Constraint Designer](../cedar-embeddable-value-constraint-designer/index.md)
guide.
