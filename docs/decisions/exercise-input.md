# Exercise input control

## Problem

The exercise field used a native `datalist` for suggestions. Its suggestions are
not visible on iPhone, making the preset exercises difficult to discover.

## Options

1. **Dropdown with “Other…”** — choose one of the existing exercises from a
   native dropdown, or choose “Other…” to reveal a free-text field.
2. **Tappable buttons** — show each preset exercise as a button and provide a
   separate control for entering a custom name.

## Criteria

- Preset exercises must be visible and selectable on iPhone.
- The control should work with touch, keyboard, and assistive technology.
- Custom exercise names must remain supported.
- Keep the form compact on narrow screens and avoid external libraries.
- Preserve the existing validation messages and saved workout shape.

## Choice

Use the **dropdown with “Other…”**. A native select exposes the preset list
reliably on mobile. Selecting “Other…” shows a required free-text field. The
form passes either the selected preset or the custom text to the existing
validator as the same `exercise` string.

## Consequences

- Editing a workout whose exercise matches a preset selects that preset.
- Editing any other exercise selects “Other…” and fills the custom-name field.
- Custom names continue to be trimmed and validated by the existing validator;
  saved workouts still contain a single `exercise` string.
- The preset list remains explicit in the form markup and must be updated there
  when the available suggestions change.
- Compared with tappable buttons, the dropdown uses less screen space but
  requires opening the native menu to see the choices.
