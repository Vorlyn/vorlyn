---
"vorlyn": patch
---

Fix five issues in the `alert` component. Image icons and icons wrapped in another element now sit beside the title at 16px, like SVG icons, instead of above it at 24px. Image icons no longer repeat the title for screen readers. A wide `action` no longer covers the text: it sits beside the text when there is room and moves below it in narrow alerts. An alert with only a title and a button is a few pixels taller because of this. `icon={0}` no longer prints a "0", and `action={0}` is shown in the action position instead of as loose text. `lucide-react` is no longer installed with `alert`, which never used it.
