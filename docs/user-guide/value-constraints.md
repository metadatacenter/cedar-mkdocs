# Value Constraints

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
description, then choose one of the six constraint types on the **Constraint** tab:

- **Controlled term** — terms drawn from whole ontologies, ontology branches (with optional
  depth and scope operator), individual classes, or composed from other published value
  constraints.
- **Text** — minimum length, maximum length, and a regular-expression pattern (`xsd:string`).
  The pattern input preserves whitespace and line breaks and validates syntax and safety before
  allowing you to save.
- **Numeric** — datatype (`xsd:decimal`, `xsd:int`, `xsd:long`, `xsd:short`, `xsd:byte`,
  `xsd:float`, or `xsd:double`), minimum and maximum bounds, decimal places, and unit of
  measure.
- **Temporal** — datatype (`xsd:date`, `xsd:time`, or `xsd:dateTime`), **Granularity**
  (**Year** through **Fractional second**), and an optional **Show timezone** setting at clock
  precision.
- **Duration** — **Coarsest granularity** and **Finest granularity** (**Year** through
  **Fractional second**, or **Unrestricted**) and optional **Minimum duration** and **Maximum
  duration** bounds entered via structured unit inputs (years, months, days, hours, minutes,
  seconds, and optional negative sign).
- **Boolean** — native `True` / `False` (`xsd:boolean`) answers.

Switching to a different constraint type after entering rules prompts for confirmation before
discarding your current input.

The example below defines a reusable **Specimen Accession Code** text constraint requiring
uppercase accession codes between 5 and 16 characters matching `^SP-[A-Z0-9]+$`. Click **Save**
to store the draft in your current folder.

![](../img/userguide/vc-create-text.png){:width="80%" class="centered"}

## Authoring and Composing Controlled-Term Constraints

For a **Controlled term** value constraint, the **Constraint** tab embeds the CEDAR term picker
together with composition and exclusion controls:

- **Ontologies, branches, and individual terms** — narrow to one or more ontologies by name or
  acronym before searching, select whole ontologies, individual classes, or ontology branches,
  pin an entry to a specific vocabulary release from its release history (or leave it on
  `latest` to be pinned on publish), and expand any selected row to inspect its source system,
  release version, effective date, IRI, aliases, definition, parent terms, descendant count,
  and branch depth.
- **Branch scope operators and depth** — for each branch row, set an optional **Branch depth**
  (`0` means the entire branch) and choose a **Branch scope** operator: **Include root and
  descendants** (`is-a`), **Descendants only (exclude root)** (`descendant-of`), or **Leaf
  terms only** (`descendant-leaf`).
- **Include retired / obsolete terms** — toggle **Include retired / obsolete terms** to admit
  terms marked obsolete or retired by their source vocabulary. While inactive terms are
  excluded, CEDAR warns if an explicitly selected term is obsolete.
- **Reference value constraint…** — search published controlled-term value constraints and
  include every term admitted by an exact published revision (`{ id, version }`). Each
  reference row displays the referenced constraint’s name, version, publication status,
  description, and an open button to inspect it. If a viewer does not have read access to a
  referenced constraint, it displays as *Private value constraint* without exposing its name.
- **Add intersection group…** — add one or more **All of:** groups beneath the term picker. Use
  **Choose terms…** and **Reference value constraint…** inside a group to add at least two
  operands (terms, branches, ontologies, or published references); the group admits only terms
  admitted by **every** member. Use **Remove group** or the **×** button beside an operand to
  edit the group.

The example below shows a published **Vascular Anomaly Classification** constraint composed
from a published **Capillary Malformations** (`1.0.0`) reference, an intersection of two
overlapping ISSVA branches (*Simple vascular malformation* and *Vascular anomaly of major named
vessel*), and an **Excluding:** table that lists two excluded terms.

[![Published Vascular Anomaly Classification with two excluded ISSVA terms](../img/userguide/vc-coded-composed.png){:width="100%" class="centered"}](../img/userguide/vc-coded-composed.png "Open the full-size published example"){:target="_blank" rel="noopener"}

### Excluding Terms and Value Constraints

In a draft **Controlled term** value constraint, the collapsible **Exclude terms or value
constraints…** section sits below the **Reference value constraint…** and **Add intersection
group…** buttons. It stays collapsed while empty and opens automatically as **Excluded terms
and value constraints** once any exclusion is present.

- **Choose excluded terms…** — opens the **Choose excluded terms** term-picker dialog so you
  can exclude individual terms, ontology branches (with a chosen scope operator and depth), or
  whole ontologies.
- **Exclude value constraint…** — opens the **Exclude a published value constraint** picker so
  you can exclude every term admitted by an exact published revision of another controlled-term
  value constraint. Only published controlled-term revisions can be selected, and a constraint
  cannot exclude itself.
- **Source and release** — check the vocabulary, source system, and release beside each
  excluded term. Expand the row to see the stored identifiers and, for a pinned release,
  the full content hash and any recorded effective date.
- **Removing exclusions** — click the trash icon beside a term, branch, or ontology.
  Use **×** to remove a referenced value constraint or an entire intersection group.
  You can add excluded intersection groups in YAML or JSON.

[![Draft exclusion table showing Nevus simplex and Sporadic arteriovenous fistula from the latest ISSVA release](../img/userguide/vc-exclude-draft.png){:width="100%" class="centered"}](../img/userguide/vc-exclude-draft.png "Open the full-size draft example"){:target="_blank" rel="noopener"}

Exclusions are subtracted from the entire combined admitted set, removing matching terms even
when they are admitted by more than one branch, class, intersection group, or referenced value
constraint. Excluding an individual class removes only that term and leaves its descendants
eligible; excluding a branch removes the branch according to its scope operator and depth.
Open the **Preview** tab after updating exclusions to verify the exact terms that remain. Once
the constraint is published, its exclusions appear read-only under **Excluding:** on the
**Constraint** tab and under **Excluded terms** in OpenView.

Standalone value constraints use this unified top-level exclusion section rather than
per-ontology exclusion lists (any legacy per-ontology exclusions loaded into a standalone
value constraint are moved here automatically). By contrast, an inline controlled-term field
authored directly on a template — rather than bound to a reusable value constraint — excludes
terms using the term picker’s result-exclusion mode or per-ontology **Excluded terms** IRI
list.

## Annotations, Metadata, and Validation

In addition to **Constraint**, the Value Constraint Designer organizes artifact details and
checks across its remaining tabs:

- **Annotations** — add, edit, or remove custom **Literal text** or **IRI reference**
  key-value annotations on the value constraint artifact.
- **Metadata** — view the artifact’s **Identifier** IRI, **Value constraint type**, and
  **Created on** / **Last updated on** timestamps, and set an optional **Schema identifier**
  and BCP 47 **Language** tag (such as `en`).
- **Version** — view the current version, publication status, `Derived from` source (if
  copied), `Previous version` link, and semantic revision comparison for coded constraints.
- **Validation feedback** — validation errors highlight the affected control, mark its tab, and
  appear in the summary bar at the top of the designer. Selecting an error in the summary jumps
  directly to its tab and focuses the control. Saving stays disabled while errors exist or
  while a regular-expression check is still running; warnings are summarized separately and do
  not block saving.

## Previewing and Exporting Admitted Terms

Controlled-term value constraints include a **Preview** tab alongside **Constraint**,
**Annotations**, **Metadata**, and **Version**. Open **Preview** to expand the constraint’s
rules into a paginated table of admitted terms showing **Display label**, **Code**, **System /
Source**, and **IRI**.

You can narrow the preview with **Filter terms** (matching labels, codes, or IRIs), toggle
**Active terms only** when inactive terms are included, click **Refresh** if you edit rules
after loading the preview, and export the expanded list with **Download CSV** or **Download
JSON**.

![](../img/userguide/vc-preview-terms.png){:width="80%" class="centered"}

## Managing, Versioning, and Comparing in the Workspace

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

In the Workspace, you can filter listings by **Value constraint**, click the preview icon
(eyeball) on any row to inspect a value constraint read-only without leaving your folder, and
copy, move, share, or delete constraints from the action menu (**⋮**). Selecting a row opens
the **Details** panel showing its **Value constraint type** summary, identifier, editable
description, and **Used by** list with links to every template, field, or other value
constraint that references it. CEDAR refuses deletion while any field or other value constraint
still references that revision.

![](../img/userguide/vc-workspace-listing.png){:width="80%" class="centered"}

### Comparing Saved Revisions

For controlled-term value constraints with multiple saved revisions, CEDAR computes a semantic
diff showing term counts alongside expandable **Added**, **Removed**, **Newly obsolete**, and
**Labels changed** tables:

- In the **Value Constraint Designer**, open the **Version** tab and click **Compare with
  previous version** to compare the open revision against its immediate predecessor.
- In the **Workspace**, open the constraint’s **Version** tab in the information panel and
  click **Compare versions…** to compare any two saved revisions in its history.

![](../img/userguide/vc-compare-versions.png){:width="80%" class="centered"}

## Binding a Field to a Published Value Constraint

Only **published** value constraints can be bound to fields. To bind a field inside a template
or standalone field definition:

1. Open the template or field in the Template Designer, select a compatible field (**Text**,
   **Number**, **Date**, **Time**, **Duration**, **Boolean**, or **Controlled Terms** — **Date**
   accepts `xsd:date` and `xsd:dateTime` constraints while **Time** accepts `xsd:time`), and
   switch to its **Constraint** tab.
2. Click **Use published value constraint…** above the inline rules. The **Choose a published
   value constraint** picker searches published value constraints filtered automatically to
   datatypes compatible with that field.

![](../img/userguide/vc-designer-bind-picker.png){:width="80%" class="centered"}

3. Click **Bind** on the revision you want to use.

Once bound, the field displays a value-constraint card showing the constraint’s name, version,
**Published** status, description, an open button to inspect the constraint in a new tab,
**Change version…**, and **Detach**. The shared rules are shown read-only and locked against
accidental inline edits, while you can still edit the field’s own name, description,
requiredness, repetition, and compatible **Default value**.

- **Change version…** — upgrade or switch the bound field to another published revision of the
  same value constraint. When binding a controlled-term field (or changing its bound version)
  that already has a default term, CEDAR checks whether the target constraint admits that
  default and asks you to clear it if it is no longer compatible.
- **Detach** — opens a confirmation dialog (**Detach binding**), removes the reference, and
  copies the effective rules back into editable inline rules on that field alone (you can
  reverse a bind or detach with **Undo** before saving).

![](../img/userguide/vc-designer-bound-field.png){:width="80%" class="centered"}

## Filling Out Templates With Bound Fields

When an author populates a template in the Metadata Editor, bound fields behave seamlessly like
any other field while enforcing the shared value constraint’s rules in real time. Text,
numeric, temporal, duration, and Boolean constraints validate entered answers against the
pinned definition; controlled-term fields restrict search and autocomplete to the constraint’s
admitted set (including branch operators, inactive-term settings, intersections, references,
and exclusions) and record the selected term’s vocabulary source and resolved release
provenance on the saved metadata instance.

![](../img/userguide/vc-metadata-editor.png){:width="80%" class="centered"}

## Sharing and OpenView

Value constraints use the same permissions and sharing dialogs as templates, elements, and
fields. Enabling **OpenView** on a published value constraint publishes a public read-only
detail page where anyone with the link can inspect its datatype, description, **Constraint
rules**, **Excluded terms**, expanded controlled-term preview (with filtering and CSV/JSON
export), metadata, and annotations, or download its definition as **JSON** or **YAML**. When a
shared or public composed constraint references a private value constraint, viewers can still
evaluate and preview the combined terms without the private constraint’s name or identity
being disclosed.

![](../img/userguide/vc-openview.png){:width="80%" class="centered"}

For technical specifications of standalone value constraints and field bindings, see
[Reusable Value Constraints (YAML)](../yaml-spec/value-constraints.md) and
[Standalone Value Constraint Artifacts (JSON Schema)](../json-schema-spec/value-constraints.md#standalone-value-constraint-artifacts).
For embedding the standalone designer in your own web application, see the
[CEDAR Embeddable Value Constraint Designer documentation](../cedar-embeddable-value-constraint-designer/index.md).
