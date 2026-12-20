# CEDAR Value Constraints

A **value constraint** defines the rules that govern which answers a metadata field accepts —
such as a text length and pattern, a numeric range and unit, a date or duration precision, a
Boolean choice, or a set of controlled ontology terms. Instead of duplicating the same rules
by hand across every template that needs them, CEDAR lets you create value constraints as
standalone, versioned, shareable artifacts and bind fields to an exact published revision.

Each bound field inherits the shared datatype and validation rules while keeping its own
name, description, help text, requiredness, repetition, and compatible default value. Updating
a value constraint creates a new revision and leaves existing templates pinned to the revision
they reference until an author chooses to upgrade them.

## Creating a Value Constraint

To create a new value constraint, open the **New** menu in the CEDAR Workspace and select
**Value constraint**.

![](../img/userguide/vc-new-menu.png){:width="80%" class="centered"}

CEDAR opens the Value Constraint Designer with a new `0.0.1` draft. Enter a name and
description, then choose one of the six constraint types:

- **Text** — minimum and maximum length and a regular-expression pattern (`xsd:string`).
- **Numeric** — datatype (`xsd:decimal`, `xsd:int`, etc.), unit of measure, minimum and maximum bounds, and decimal places.
- **Temporal** — date, time, or date-time datatype, precision granularity, and optional timezone support.
- **Duration** — `xsd:duration` bounds together with coarsest and finest allowed time units.
- **Boolean** — native `True` / `False` (`xsd:boolean`) answers.
- **Controlled term** — terms drawn from ontologies, ontology branches, individual classes, or composed from other published value constraints.

The example below defines a reusable **Specimen Accession Code** text constraint requiring
uppercase accession codes between 5 and 16 characters matching `^SP-[A-Z0-9]+$`. Click **Save**
to store the draft in your current folder.

![](../img/userguide/vc-create-text.png){:width="80%" class="centered"}

## Composing Controlled-Term Constraints

Controlled-term value constraints go beyond a single ontology or branch. In addition to
selecting whole ontologies, individual classes, and ontology branches — where each branch can
choose a scope operator (**is-a** for the root and descendants, **descendant-of** to omit the
root, or **descendant-leaf** for leaf descendants only) and an optional depth — you can
compose rules across sources:

- **Reference value constraint…** — include every term admitted by an exact published revision
  of another controlled-term value constraint.
- **Add intersection group…** — combine two or more operands (terms, branches, ontologies, or
  published references) so that only terms admitted by **every** member of the group are
  accepted.
- **Exclude** — remove specific terms, branches, ontologies, references, or intersection groups
  from the combined set.
- **Include inactive terms** — optionally admit terms marked obsolete or retired by their
  source vocabulary. While inactive terms are excluded, CEDAR warns if an explicitly selected
  term is obsolete.

The example below composes a **Vascular Anomaly Classification** constraint from a published
**Capillary Malformations** (`1.0.0`) reference, an intersection of two overlapping ISSVA
branches (*Simple vascular malformation* and *Vascular anomaly of major named vessel*), and an
**Exclude** section that removes two specific terms.

![](../img/userguide/vc-coded-composed.png){:width="80%" class="centered"}

## Previewing and Exporting Admitted Terms

Controlled-term value constraints include a **Preview** tab alongside **Constraint**,
**Annotations**, **Metadata**, and **Version**. Open **Preview** to expand the constraint’s
rules into the exact list of admitted terms, inspect results page by page, filter by text (or
restrict to active terms when inactive terms are enabled), and export the expanded list as
**CSV** or **JSON**.

![](../img/userguide/vc-preview-terms.png){:width="80%" class="centered"}

## Publishing, Versioning, and Comparing Revisions

Value constraints follow the same draft and publication lifecycle described in
[Artifact Versioning](artifact-versioning.md):

1. Save a draft (`0.0.1`) while refining its rules.
2. From the resource menu (**⋮**) in the Workspace, choose **Publish version…** and pick a
   `major.minor.patch` version. Publishing freezes the constraint’s rules and pins any unpinned
   terminology entries to the active snapshot served by CEDAR’s terminology store so the
   admitted terms remain reproducible.
3. To revise a published constraint, choose **Create Draft** from its Workspace action menu
   (or **Create new version** from the read-only designer). Existing templates and referencing
   constraints remain pinned to the earlier published version.

In the Workspace, you can filter by **Value constraint**, inspect its datatype, version, and
usage in the **Details** panel, and open its **Version** history. CEDAR prevents deleting a
published value constraint while any field or other value constraint still references it.

![](../img/userguide/vc-workspace-listing.png){:width="80%" class="centered"}

For controlled-term value constraints with multiple saved revisions, open the **Version** tab
in the Value Constraint Designer and click **Compare with previous version** (or open the
**Version** tab in the Workspace information panel and click **Compare versions…**) to review a
semantic diff showing **Added**, **Removed**, **Newly obsolete**, and **Labels changed**
between revisions.

![](../img/userguide/vc-compare-versions.png){:width="80%" class="centered"}

## Binding a Field to a Published Value Constraint

Only **published** value constraints can be bound to fields. To bind a field inside a template
or standalone field definition:

1. Open the template or field in the Template Designer, select the field, and switch to its
   **Constraint** tab.
2. Click **Use published value constraint…** above the inline rules. The picker lists published
   value constraints compatible with the field’s type.

![](../img/userguide/vc-designer-bind-picker.png){:width="80%" class="centered"}

3. Click **Bind** on the revision you want to use.

Once bound, the field displays the value constraint’s name, version, publication status, and
read-only rules, and locks those shared rules against accidental inline edits. You can still
edit the field’s own name, description, requiredness, repetition, and compatible default value.
Use **Change version…** to adopt a newer published revision, or **Detach** to copy the rules
back into editable inline rules on that field alone.

![](../img/userguide/vc-designer-bound-field.png){:width="80%" class="centered"}

## Filling Out Templates With Bound Fields

When an author populates a template in the Metadata Editor, bound fields behave seamlessly like
any other field while enforcing the shared value constraint’s rules. Text, numeric, temporal,
duration, and Boolean constraints validate entered answers against the pinned definition;
controlled-term fields restrict search and autocomplete to the constraint’s admitted set
(including branch operators, inactive-term settings, intersections, and exclusions) and record
the selected term’s vocabulary source and release provenance on the saved metadata instance.

![](../img/userguide/vc-metadata-editor.png){:width="80%" class="centered"}

## Sharing and OpenView

Value constraints use the same permissions and sharing dialogs as templates, elements, and
fields. Enabling **OpenView** on a published value constraint publishes a public read-only
detail page where anyone with the link can inspect its datatype, rules, and expanded
controlled-term preview, or download its definition as **JSON** or **YAML**.

![](../img/userguide/vc-openview.png){:width="80%" class="centered"}

For technical specifications of standalone value constraints and field bindings, see
[Reusable Value Constraints (YAML)](../yaml-spec/value-constraints.md) and
[Standalone Value Constraint Artifacts (JSON Schema)](../json-schema-spec/value-constraints.md#standalone-value-constraint-artifacts).
For embedding the standalone designer in your own web application, see the
[CEDAR Embeddable Value Constraint Designer documentation](../cedar-embeddable-value-constraint-designer/index.md).
