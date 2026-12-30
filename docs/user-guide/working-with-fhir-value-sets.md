# Working with FHIR Value Sets

In HL7 FHIR, a value set defines the permitted codes for a clinical field, such as administrative
gender, observation status, or marital status. CEDAR holds more than 4,300 published HL7 FHIR
value sets drawn from eight public packages. Each one is stored as a standalone, published
[value constraint](value-constraints.md) that you can inspect, bind to fields in your templates, or
export back to FHIR.

You do not need to install or upload anything to use them. Every imported FHIR value set is open
and readable to all CEDAR users, and its underlying HL7 code systems live in CEDAR's local
terminology store so previews, autocomplete, and validation work out of the box.

## How FHIR Maps to CEDAR

CEDAR imports a FHIR `ValueSet` as a coded value constraint. Its YAML document uses
`type: value-constraint` and `datatype: iri`. Individual codes appear under `values` as
`type: term` entries. A field can bind to a published version of that constraint.

| HL7 FHIR | CEDAR |
| --- | --- |
| ValueSet | Published [value constraint](value-constraints.md) |
| CodeSystem | Vocabulary in CEDAR's terminology store |
| Canonical URL (`url`) | External identifier (`schema:identifier`) |
| Included and excluded rules | Included terms, branches, vocabularies, references, and exclusions |
| Concept display and code | Answer label and code |
| Package or implementation guide | Folder under **Community Folders / FHIR** and category under **FHIR** |

Many FHIR value sets pull in an entire code system, a hierarchy branch, or another FHIR value set
rather than listing codes one by one. CEDAR keeps those rules intact. When one FHIR value set
imports another, the CEDAR value constraint references the corresponding published value constraint.

Each imported value set is published at its own version. A field bound to one keeps the same rules
even when a newer FHIR package is imported later.

## What Is Included

The imported collection covers eight public CC0 HL7 FHIR packages, each in its own folder and
category.

| Folder and Category | Package | What It Covers |
| --- | --- | --- |
| HL7 Terminology (THO 7.5.0) | HL7 Terminology | Shared HL7 v2, v3, and FHIR value sets |
| FHIR R4 Core (4.0.1) | FHIR Release 4 | Core FHIR R4 value sets |
| FHIR R5 Core (5.0.0) | FHIR Release 5 | Core FHIR R5 value sets |
| FHIR Extensions Pack (5.4.1) | FHIR Extensions | Cross-version extension value sets |
| US Core (7.0.0) | US Core / USCDI | US clinical implementation guide value sets |
| International Patient Summary (IPS 2.0.0) | HL7 IPS | Cross-border clinical summary value sets |
| Genomics Reporting (3.0.0) | Clinical Genomics | Clinical genomics value sets (HPO, Sequence Ontology, LOINC, NCIt) |
| mCODE (4.0.0) | Minimal Common Oncology | Oncology data element value sets (NCIt, ICD-10-CM, LOINC) |

Value sets that depend on SNOMED CT, CPT, or other licensed terminologies not held in CEDAR's
local terminology store are left out rather than imported incomplete.

## Finding FHIR Value Sets

You can browse the collection by package, filter by category, or search by title, answer, or code.

### Browsing Community Folders and Categories

Click **Community Folders** in the left sidebar of the Workspace and open **FHIR** to browse the
eight source folders directly.

To filter across folders by package, open the actions menu (**⋮**) at the top right of the
Workspace, choose **Categories**, and expand **FHIR**. Each of the eight packages appears as a
child category beneath it.

### Searching by Name, Answer, or Code

Type a title in the Workspace search bar as usual, or use `[pv]` to find FHIR value sets by the
answers or codes they admit.

| What you know | What to type |
| --- | --- |
| Value set title | `"Observation Status"` |
| Several expected answers | `[pv]=final AND [pv]=preliminary AND [pv]=registered` |
| A complete four-value gender list | `[pv]=Male AND [pv]=Female AND [pv]=Other AND [pv]=Unknown` |
| A code or CURIE | `[pv]=missense_variant` or `[pv]=HP:0000006` |
| A LOINC or NCIt code | `[pv]=LP29684-5` or `[pv]=C80134` |

Set the **Type** filter to **Value constraint** when you want to see only standalone value
constraints rather than fields that bind to them.

Most imported FHIR value sets — over 92% of the collection — expand to 1,000 terms or fewer from
CEDAR's local terminology store, so answer and code searches find them even when the value set
names a whole code system, a branch, or another value set. Very large value sets above that limit,
or ones referencing external vocabularies not held locally, can still be found by title, category,
or branch root, and you can inspect their full term lists on the **Preview** tab.

See [Finding Resources](finding-resources.md#advanced-searching-listed-answers) for the full
answer-search syntax. If you use the REST API, you can also narrow results by exact answer count —
for example, `value_count=4` with the gender query above to find only four-value sets. See
[Find Value Constraints](../developer-guide/cedar-rest-apis/working-with-artifacts.md#find-value-constraints).

## Using a FHIR Value Set in a Template

An imported FHIR value set works in the Template Designer just like any other published
controlled-term value constraint.

1. Open a template in the Template Designer and add or select a **Controlled Terms** field.

2. Switch to the field's **Constraint** tab and click **Use published value constraint…**.

3. Search for the FHIR value set by name or by one of its answers, then click **Bind**.

4. Save the template. When someone fills out the form in the Metadata Editor, autocomplete and
   validation draw directly from the bound FHIR value set.

To inspect the exact terms a FHIR value set admits before binding it, open the constraint from the
Workspace and switch to its **Preview** tab. From there you can filter the expanded terms or
download them as CSV or JSON.

Because imported value sets are published, you cannot edit them in place. If your study needs a
subset of a FHIR value set — or wants to combine two of them and exclude a few codes — create a
new **Controlled term** value constraint of your own and reference the published FHIR value set, as
[Combining Constraints and Intersections](value-constraints.md#combining-constraints-and-intersections)
describes.

## Exporting a Value Constraint as a FHIR ValueSet

Any coded value constraint in CEDAR — whether it came from the FHIR collection or was authored from
scratch in the Value Constraint Designer — can be downloaded as a FHIR R4 or FHIR R5 ValueSet JSON
document through the REST API.

Use `format=fhir-r4` or `format=fhir-r5` on the value constraint download route:

```bash
curl "$CEDAR_API/value-constraints/<UUID>/download?format=fhir-r4" \
  -H "Authorization: apiKey $CEDAR_API_KEY" \
  -o value-set-r4.json
```

For open value constraints — including all of the imported FHIR value sets — the same `format`
parameter works without authentication on `GET /open/value-constraints/{id}/download`.

By default, the exported JSON includes FHIR extensions that record CEDAR's exact vocabulary release
pins so the exported rules remain reproducible. Pass `pin_extensions=false` if you need plain FHIR
JSON without those extensions. Non-coded value constraints, such as text patterns or numeric ranges,
have no FHIR ValueSet representation and return `406 Not Acceptable`.

See [Export as a FHIR ValueSet](../developer-guide/cedar-rest-apis/working-with-artifacts.md#export-as-a-fhir-valueset)
for the response headers and full API details.

## How FHIR Value Sets Reach CEDAR

The CEDAR team imports these value sets from pinned public CC0 HL7 FHIR packages alongside their
backing CodeSystems in CEDAR's local terminology store. Because each imported value set is
published and placed in **Community Folders / FHIR** with open read access, everyone in CEDAR can
browse, preview, bind, and export them without extra setup.

When a newer version of a package is imported later, existing templates and value constraints that
bind to an earlier published version remain unchanged until their authors choose to upgrade.
