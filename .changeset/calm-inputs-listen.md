---
"vorlyn": patch
---

Fix eight issues in the `input` component. `aria-describedby` is now added to the description and the error instead of replacing them, and `aria-invalid={undefined}` no longer hides the error state. Image icons no longer repeat the label for screen readers. Icons without their own size are now 16px instead of 24px, so they no longer touch the text. Clicking an icon focuses the input; buttons and links inside an icon keep working. The label is dimmed when the input is disabled. When there is an error, the label, the icons and the typed text turn red, as they already do inside `FormProvider`. The date and time icons are now visible in dark mode.

Icons and spacing now follow the text direction, so they are on the correct side in RTL. If you override the position or padding in RTL layouts, use `start-*`, `end-*`, `ps-*` and `pe-*` instead of `left-*`, `right-*`, `pl-*` and `pr-*`. The old classes still work in left-to-right layouts, but in RTL they can put an icon on the wrong side. `px-*` in `className` no longer removes the space for the icon.
