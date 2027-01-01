# Multi-Select List Field

A multi-select list field collects any number of options from a fixed list, presented as a
dropdown. It suits a longer list from which the author may pick several. In YAML its `type`
is `multi-select-list-field`.

The [options and defaults](index.md#literal-choices-and-defaults) use `values`.
Each option has a unique `label`, and any number may have `selected: true`.
A multi-select list field is multi-valued by nature and does not
take `multiple` in its `configuration`.

```yaml
- key: "methods"
  type: multi-select-list-field
  name: "Methods"
  values:
    - label: "PCR"
    - label: "Sequencing"
    - label: "Microscopy"
```
