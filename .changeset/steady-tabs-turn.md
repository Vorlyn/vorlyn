---
"vorlyn": patch
---

Fix six issues in the `tabs` component. Uncontrolled tabs now show their panel, both with `defaultValue` and with neither `value` nor `defaultValue`; before, the content stayed hidden. Vertical tabs now work with the up and down arrow keys and are announced as vertical, and the tab list no longer squeezes the content beside it. Image icons no longer repeat the label for screen readers, and they are now 16px, the same as SVG icons. The active underline of `variant="line"` is no longer partly cut off; horizontal `line` tabs are 1px taller because of this.
