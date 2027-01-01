# Checkbox Field

A checkbox field collects any number of options from a fixed list, presented as checkboxes.
It suits a short list from which the author may pick several at once. In YAML its `type` is
`checkbox-field`.

The [options and defaults](index.md#literal-choices-and-defaults) use `values`.
Each option has a unique `label`, and any number may have `selected: true`.
A checkbox field is multi-valued by nature and does not take
`multiple` in its `configuration`.

```yaml
- key: "symptoms"
  type: checkbox-field
  name: "Symptoms"
  values:
    - label: "Fever"
    - label: "Cough"
      selected: true
    - label: "Fatigue"
```
