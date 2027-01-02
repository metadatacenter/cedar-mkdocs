# Provenance

Full YAML can record who created an artifact, who last changed it and when.
These facts belong to each schema definition, template instance or standalone
element instance. A nested element occurrence shares its record's history.
Compact YAML omits these keys.

```yaml
type: template
name: "Study"
status: draft
version: 0.0.1
modelVersion: 1.6.0
createdOn: "2022-11-30T13:12:40-08:00"
createdBy: "https://metadatacenter.org/users/6d21a88"
modifiedOn: "2022-12-01T14:25:30-08:00"
modifiedBy: "https://metadatacenter.org/users/6d21a88"
```

## Creation and Modification

Four keys record who created and last modified the artifact, and when. Datetimes are ISO-8601
with offset, and the `*By` keys are IRIs identifying the acting user. Write an absolute IRI for a
user. CEDAR refuses text that is not a well-formed IRI, such as `Ada Smith`, but it does not check
that the IRI is absolute or that it identifies a user.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `createdOn` | datetime | optional | When the artifact was created. |
| `createdBy` | IRI | optional | Who created it. |
| `modifiedOn` | datetime | optional | When it was last modified. |
| `modifiedBy` | IRI | optional | Who last modified it. |

## Derivation

When an artifact is copied within CEDAR, the copy records the artifact it was made from in
`derivedFrom`. It captures lineage inside the system, showing that one artifact began as a
duplicate of another, such as a template cloned to serve as the starting point for a new one.
Unlike `previousVersion`, which links successive releases of the same artifact, `derivedFrom`
points to a different artifact that served as the source.

| Key | Value | Presence | Meaning |
|-----|-------|----------|---------|
| `derivedFrom` | absolute IRI | optional | The source of a copied schema artifact or template instance. |

For example, an author can base a new template on a published study
template and record the original's identifier. Element instances do
not carry `derivedFrom`.

```yaml
type: template
name: "Follow-up study"
status: draft
version: 0.0.1
modelVersion: 1.6.0
derivedFrom: "https://repo.metadatacenter.org/templates/7b8977e"
```
