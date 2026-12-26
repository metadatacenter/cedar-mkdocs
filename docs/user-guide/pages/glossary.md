---
author: John Graybeal
---
# Glossary

<br />
**artifact**: a template, element, field, value constraint, or instance. The
[CEDAR model](../../yaml-spec/cedar-model.md) defines these kinds of artifact.
The [JSON Schema Specification](../../json-schema-spec/structure.md) describes their
structure in JSON.

---

**category**: a label that classifies artifacts by subject. Categories form a hierarchy, and an
artifact can have several. See [Categories](../categories.md).

---

**CEDAR Workbench**: suite of web-based tools and RESTful APIs that allow users 
to construct templates, populate templates with metadata, and to share and 
manage these resources.

---

**copy**: make a copy of an artifact to a given folder.

---

**draft**: a CEDAR artifact that has not been published and can still be edited. All new CEDAR
artifacts start in the draft status, numbered 0.0.1.

---

**element**: reusable artifact that may contain one or more fields and/or one 
or more nested elements.

*e.g.: address element with three fields: street, city, and ZIP code*

---

**element designer**: component of the CEDAR Workbench that allows users to 
construct elements.

---

**field**: reusable artifact used to capture an atomic piece of metadata.

*e.g.: title, description, start date*

---

**field designer**: component of the CEDAR Workbench that allows users to 
construct fields.

---

**folder**: storage space where CEDAR artifacts and other folders can be 
placed together.

---

**global, global open**: globally accessible without logging in, aka 
public, FAIR.

---

**group**: logical collection of CEDAR users.

---

**home folder**: folder that belongs to one user and holds the resources that user creates, unless
they choose another folder.

---

**import window**: window of the Template Designer where you search for existing fields and
elements to add to a template or element.

---

**information panel**: right-hand panel of the Workspace that shows the details and the version
history of the selected resource.

---

**instance**: set of metadata values resulting from a populated template.

*e.g.: title = "Study about CRC", start date = "03/07/2014", 
ZIP code = "94305", etc.*

---

**metadata editor**: component of the CEDAR Workbench that allows users to 
create metadata by populating templates with values.

---

**metadata repository**: centralized place where all CEDAR artifacts are 
stored. CEDAR's metadata repository stores templates, elements, fields, 
value constraints, and instances.

---

**move**: change the location of a resource (an artifact or a folder) to a selected folder.

---

**open** (an artifact): present an editing interface that allows a user to modify the artifact.

---

**populate**: create an instance from a template and add or edit metadata in the instance.

---

**publish**: specify that the status of an artifact is final, and have the user assign a version to it. 
Published artifacts cannot be modified.

---

**resource**: an artifact or a folder.

---

**share**: grant a user or group the Viewer, Editor, or Manager role on an artifact or
folder. A role granted on a folder applies to everything the folder contains, at every
level of nesting.

---

**side navigation panel**: left-hand panel of the Workspace, with the **New** button and links to
your home folder and to shared content.

---

**template**: group of fields and/or elements that specifies what metadata 
is to be collected for a specific purpose.

*e.g.: study template with three fields: title, description, start date, and 
one element: address*

---

**template designer**: component of the CEDAR Workbench that allows users to 
construct templates, also known as a form builder.

---

**user**: a person who has created an account on the CEDAR Workbench and who 
uses any of its tools.

---

**value constraint**: a reusable set of rules for the answers a field accepts. Several fields can
use the same one. See [Value Constraints](../value-constraints.md).

---

**version**: way to categorize the different states of an artifact by giving
it a sequence identifier. Publishing a version fixes its content under the number its author
assigned.

---

**Workspace**: component of the CEDAR Workbench where you search, browse, and manage your
resources.
