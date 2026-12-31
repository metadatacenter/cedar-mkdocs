# Glossary

**Artifact** — a CEDAR template, element, field, standalone value constraint, or instance.

**[Annotation](../annotations.md)** — an extra fact about an artifact. Each annotation
key must be a standalone absolute IRI accepted by CEDAR. The value is text or an absolute IRI.

**Schema artifact** — an artifact that describes the shape or allowed values of metadata: a
template, element, field, or standalone value constraint.

**Instance artifact** — an artifact that holds metadata: a template instance or element
instance.

**Template** — a complete metadata specification, built from elements and fields.

**Element** — a reusable, nestable group of elements and fields.

**Field** — an atomic unit that collects one value or a list of values.

**Instance** — filled-in metadata conforming to a template.

**[Controlled term](../field-types/controlled-term-field.md#individual-terms)** — an answer
identified by an IRI. A list can admit the answer directly, or a vocabulary can verify it.

**Value constraint** — a rule set defining the values a field accepts (text, numeric, temporal,
duration, Boolean, or controlled terms), either declared inline on a field or stored as a
standalone versioned `value-constraint` artifact that compatible fields bind to.

**Attribute-value field** — a field whose instance author supplies both the attribute names
and their values.

**Provenance** — the record of who created and modified an artifact, and when.

**Key** — for a nested child, the name identifying it within its parent and binding its
value in an instance.
