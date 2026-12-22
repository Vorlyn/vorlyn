---
"vorlyn": patch
---

Improve the `button` and `icon` components. `RenderIcon` now applies `className` to icon elements, such as lucide icons, so `leftIconClassName` and `rightIconClassName` work with them in `button`. While loading, `endSlot` stays visible, icon alt text stays part of the accessible name, and the spinner matches the icon size of the button.
