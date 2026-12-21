---
"vorlyn": patch
---

Fix two issues in the `button` component. Icons passed as an image URL now match the size of SVG icons in every button size. The accessible name now comes from the visible content, so `endSlot` text is read by screen readers, and image icons are decorative unless you set `leftIconAlt` or `rightIconAlt`.
