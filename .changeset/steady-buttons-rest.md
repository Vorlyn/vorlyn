---
"vorlyn": patch
---

Fix four issues in the `button` component. `type={undefined}` no longer turns the button into a submit button. Disabled links and buttons with `focusableWhenDisabled` now look disabled. `endSlot={0}` is now wrapped in its span, so `endSlotClassName` applies. `className` now accepts only a string, so TypeScript reports the function form, which was ignored before.
