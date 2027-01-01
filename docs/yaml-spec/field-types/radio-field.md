# Radio Field

A radio field collects one option from a fixed list, presented as radio buttons. It suits a
short list where every option should stay visible at once. In YAML its `type` is
`radio-field`.

List the [options](index.md#literal-choices-and-defaults) under `values`. Each has
a unique `label`, and at most one may have `selected: true`. Radio buttons
cannot repeat. To collect repeated single choices, use a
[single-select list](single-select-list-field.md) with `configuration.multiple: true`.

```yaml
- key: "handedness"
  type: radio-field
  name: "Handedness"
  values:
    - label: "Left"
    - label: "Right"
      selected: true
```
