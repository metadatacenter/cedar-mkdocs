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
ARTIFACTS = {"template", "element", "instance", "element-instance", "value-constraint"}
OPERANDS = {"ontology", "branch", "term", "reference", "intersection"}
FIELD = re.compile(r"(?:static-[a-z-]+|[a-z-]+-field)$")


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
    check("TypeScript keys vs index", ts_keys - LEGACY - {"resolved"}, keys)
    check("TypeScript artifact types", ts_types, ARTIFACTS | fields)

    constants = dict(re.findall(r'public static final String (\w+) = "([^"]+)";',
                                (java / "yaml/YamlConstants.java").read_text()))
    java_fields = {v for v in constants.values() if FIELD.fullmatch(v)}
    check("Java field types", java_fields, fields)
    # YamlConstants also includes discriminator values, statuses and action names.
    tokens = {"TEMPLATE", "ELEMENT", "INSTANCE", "ELEMENT_INSTANCE", "DRAFT_STATUS",
              "PUBLISHED_STATUS", "IRI", "ONTOLOGY", "TERM", "BRANCH", "REFERENCE",
              "INTERSECTION", "DELETE_ACTION", "MOVE_ACTION"}
    java_keys = {v for k, v in constants.items() if k not in tokens} - java_fields
    java_keys.update(re.findall(r'VALUE_CONSTRAINTS_(?:EXCLUDE|OF) = "([^"]+)";', model.read_text()))
    check("Java keys vs index", java_keys - LEGACY, keys)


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
            if "constraint" in entries:
                bindings.add(kind.value)
    elif isinstance(node, yaml.SequenceNode):
        for item in node.value:
            collect(item, keys, types, bindings, visited)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--models", action="store_true", help="compare with sibling CEDAR libraries")
    args = parser.parse_args()
    rows = re.findall(r"^\| `(\w+)` \| (.+) \|$", INDEX.read_text(), re.M)
    keys = {key for key, _ in rows}
    if not keys or len(rows) != len(keys):
        raise SystemExit("Expected one index row per key")
    for key, row in rows:
        pages = re.findall(r"\]\(([^)#]+\.md)(?:#[^)]+)?\)", row)
        if not pages:
            raise SystemExit(f"{key}: no linked definition")
        for page in pages:
            if not re.search(rf"`(?:\w+\.)?{key}`", (INDEX.parent / page).read_text()):
                raise SystemExit(f"{key}: linked page {page} does not mention the key")

    fields = {v for v in re.findall(r"^\| `([a-z-]+)` \|", (SPEC / "core-structure.md").read_text(), re.M)
              if FIELD.fullmatch(v)}
    if args.models:
        model_vocabulary(keys, fields)
    bindable = set(re.findall(r"^\| `([a-z-]+-field)` \|",
                              (SPEC / "value-constraints.md").read_text(), re.M))
    used, types, bindings = set(), set(), set()
    count = 0
    for page in sorted(SPEC.rglob("*.md")):
        for block in re.finditer(r"^```ya?ml\n(.*?)^```", page.read_text(), re.M | re.S):
            try:
                collect(yaml.compose(block[1], Loader=yaml.BaseLoader), used, types, bindings, set())
            except (ValueError, yaml.YAMLError) as error:
                raise SystemExit(f"{page}: {error}") from error
            count += 1
    # Examples also contain author-chosen child names, attributes and annotation IRIs.
    check("Indexed keys in examples", keys, keys & used)
    check("Discriminators in examples", ARTIFACTS | fields | OPERANDS, types)
    check("Bound fields in examples", bindable, bindings)
    print(f"Checked {count} YAML examples, {len(keys)} indexed keys, {len(fields)} field types, "
          f"{len(bindings)} binding types and {len(OPERANDS)} operand kinds.")


if __name__ == "__main__":
    main()
