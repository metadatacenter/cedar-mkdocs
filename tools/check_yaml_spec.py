"""Check the YAML specification's index and worked examples, optionally against sibling sources."""

import argparse
import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
SPEC = ROOT / "docs/yaml-spec"
INDEX = SPEC / "appendices/key-index.md"
# Preserved for old artifacts, outside the current authoring vocabulary.
LEGACY = {"to", "valueRecommendation"}
# Both libraries share these names with their JSON constraint codecs. Authored YAML
# nests the corresponding acronym, name, system and IRI under vocabulary.
JSON_ONLY = {"sourceAcronym", "sourceName", "sourceSystem", "sourceIri"}
ARTIFACTS = {"template", "element", "instance", "element-instance", "value-constraint"}
OPERANDS = {"ontology", "branch", "term", "reference", "intersection"}
FIELD = re.compile(r"(?:static-[a-z-]+|[a-z-]+-field)$")
ENTRY_HEADERS = {
    "term": ["type", "termIri", "termLabel"],
    "branch": ["type", "termBaseIri", "termBaseLabel"],
}


def check(label, expected, actual):
    if expected != actual:
        raise SystemExit(
            f"{label}: missing {sorted(expected - actual)}, unexpected {sorted(actual - expected)}"
        )


def model_vocabulary(keys, fields):
    """Compare declarations, without building or importing either library."""
    home = ROOT.parent
    ts = home / "cedar-model-typescript-library/src/org/metadatacenter/model/cedar"
    java = home / "cedar-artifact-library/src/main/java/org/metadatacenter/artifacts/model"
    model = home / "cedar-model-library/src/main/java/org/metadatacenter/model/ModelNodeNames.java"
    ts_keys = set(re.findall(r"static \w+(?:: string)? = '([^']+)';",
                             (ts / "constants/YamlKeys.ts").read_text()))
    ts_types = set(re.findall(r"^\s*\w+: '([^']+)',",
                              (ts / "types/wrapped-types/YamlArtifactType.ts").read_text(), re.M))
    # resolved belongs to a materialized reference snapshot, never to authored YAML.
    check("TypeScript keys vs index", ts_keys - LEGACY - JSON_ONLY - {"resolved"}, keys)
    check("TypeScript artifact types", ts_types, ARTIFACTS | fields)

    constants = dict(re.findall(r'public static final String (\w+) = "([^"]+)";',
                                (java / "yaml/YamlConstants.java").read_text()))
    java_fields = {v for v in constants.values() if FIELD.fullmatch(v)}
    check("Java field types", java_fields, fields)
    # IRI doubles as a datatype and the vocabulary.iri key.
    tokens = {"TEMPLATE", "ELEMENT", "INSTANCE", "ELEMENT_INSTANCE", "DRAFT_STATUS",
              "PUBLISHED_STATUS", "DEFAULT_LIST_SOURCE", "ONTOLOGY", "TERM", "BRANCH", "REFERENCE",
              "INTERSECTION", "DELETE_ACTION", "MOVE_ACTION"}
    java_keys = {v for k, v in constants.items() if k not in tokens} - java_fields
    java_keys.update(re.findall(r'VALUE_CONSTRAINTS_(?:EXCLUDE|OF) = "([^"]+)";', model.read_text()))
    check("Java keys vs index", java_keys - LEGACY - JSON_ONLY, keys)


def check_entry(entries, kind):
    """Keep examples in writer order. The YAML readers accept other key orders."""
    header = ENTRY_HEADERS.get(kind)
    if header and list(entries)[:len(header)] != header:
        raise ValueError(f"Start each {kind} example with {', '.join(header)}")
    binding = entries.get("vocabulary")
    if binding is None and kind not in {"ontology", "branch"}:
        return
    if "source" in entries:
        raise ValueError("An entry cannot combine source and vocabulary")
    if not isinstance(binding, yaml.MappingNode):
        raise ValueError(f"Expected a vocabulary mapping for {kind}")
    fields = {key.value: value for key, value in binding.value}
    required = ["system", "acronym"]
    if kind in {"ontology", "branch"}:
        required.append("name")
    for key in required:
        value = fields.get(key)
        if not isinstance(value, yaml.ScalarNode) or not value.value.strip():
            raise ValueError(f"Expected a nonblank vocabulary.{key}")


def collect(node, keys, types, bindings, visited):
    # Use syntax nodes only. PyYAML's scalar coercions differ from CEDAR's YAML 1.2 readers.
    if node in visited:
        return
    visited.add(node)
    if isinstance(node, yaml.MappingNode):
        entries = {}
        for key, value in node.value:
            if not isinstance(key, yaml.ScalarNode) or key.value in entries:
                raise ValueError(f"Expected a unique scalar key at {key.start_mark}")
            entries[key.value] = value
            collect(value, keys, types, bindings, visited)
        keys.update(entries)
        kind = entries.get("type")
        if isinstance(kind, yaml.ScalarNode):
            types.add(kind.value)
            if kind.value in {"ontology", "branch", "term"}:
                check_entry(entries, kind.value)
            if "constraint" in entries:
                bindings.add(kind.value)
        elif isinstance(entries.get("action"), yaml.ScalarNode):
            check_entry(entries, "action")
    elif isinstance(node, yaml.SequenceNode):
        for item in node.value:
            collect(item, keys, types, bindings, visited)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--models", action="store_true", help="compare with sibling CEDAR libraries")
    args = parser.parse_args()
    index = INDEX.read_text()
    rows = re.findall(r"^\| `(\w+)` \| (.+) \|$", index, re.M)
    keys = {key for key, _ in rows}
    if not keys or len(rows) != len(keys) or len(rows) != len(re.findall(r"^\| `", index, re.M)):
        raise SystemExit("Expected one index row per key, with a single key in the first column")
    for key, row in rows:
        pages = re.findall(r"\]\(([^)#]+\.md)(?:#[^)]+)?\)", row)
        if not pages:
            raise SystemExit(f"{key}: no linked definition")
        for page in pages:
            # Definitions can use a dotted key or an inline example such as `selected: true`.
            if not re.search(rf"`(?:\w+\.)?{key}(?:: [^`\n]+)?`", (INDEX.parent / page).read_text()):
                raise SystemExit(f"{key}: linked page {page} does not mention the key")

    fields = {v for v in re.findall(r"^\| `([a-z-]+)` \|", (SPEC / "core-structure.md").read_text(), re.M)
              if FIELD.fullmatch(v)}
    if args.models:
        model_vocabulary(keys, fields)
    bindable = set(re.findall(r"^\| `([a-z-]+-field)` \|",
                              (SPEC / "value-constraints.md").read_text(), re.M))
    used, types, bindings = set(), set(), set()
    count = 0
    for page in [*sorted(SPEC.rglob("*.md")), ROOT / "docs/yaml-mapping.md"]:
        text = page.read_text()
        for block in re.finditer(r"^```ya?ml\n(.*?)^```", text, re.M | re.S):
            try:
                collect(yaml.compose(block[1], Loader=yaml.BaseLoader), used, types, bindings, set())
            except (ValueError, yaml.YAMLError) as error:
                line = text.count("\n", 0, block.start(1)) + 1
                raise SystemExit(f"{page}:{line}: {error}") from error
            count += 1
    # Examples also contain author-chosen child names, attributes and annotation IRIs.
    check("Indexed keys in examples", keys, keys & used)
    check("Discriminators in examples", ARTIFACTS | fields | OPERANDS, types)
    check("Bound fields in examples", bindable, bindings)
    print(f"Checked {count} YAML examples, {len(keys)} indexed keys, {len(fields)} field types, "
          f"{len(bindings)} binding types and {len(OPERANDS)} operand kinds.")


if __name__ == "__main__":
    main()
