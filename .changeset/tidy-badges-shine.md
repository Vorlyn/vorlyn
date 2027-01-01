---
"vorlyn": patch
---

Fix three issues in the `badge` component. Image icons no longer repeat the label for screen readers, so a link badge is read as "Docs" instead of "Docs Docs". Image icons are now 12px, the same as SVG icons, so they are no longer cut off. A badge whose `label` is missing at runtime now renders nothing instead of crashing the page.
