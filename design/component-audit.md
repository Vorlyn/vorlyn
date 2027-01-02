# Component audit

Bugs found per component, and where each one gets fixed. The 0.11 plan is in [0.11-component-layout.md](./0.11-component-layout.md); items already listed there are only referenced here.

| Component | Audited | Patch PR | 0.11 items | Docs notes |
| --- | --- | --- | --- | --- |
| input | 2026-12-31 (0.10.9) | #101 | I8, I11 | – |
| badge | 2026-12-31 (0.10.9) | #103 | B4 | B6 |
| tabs | 2026-12-31 (0.10.9) | #104, #105 | T7, T8, T10 | T9 |
| alert | 2026-12-31 (0.10.9) | `fix/alert-audit` | A5, A6 | – |
| alert-dialog | 2026-12-31 (0.10.9) | – | D5 | D6, D7 |

Batch 1 (the five components above) was re-checked for light/dark mode and RTL on 2026-12-31.

**Classes**

- **PATCH**: fixable in 0.10.x without changing the public API or behaviour users rely on.
- **0.11**: needs an API change, a rename, a new default or the new layout.
- **DOCS**: not a bug, but the docs page must explain it.

**Evidence**

- **[reproduced]**: seen in the playground, in headless Chrome. Names, roles and descriptions come from Chrome's accessibility tree over the DevTools protocol, which is the data the DevTools Accessibility pane shows. No screen reader was used.
- **[from code only]**: read in the source, not run.
- Every component was rendered in light, dark and `dir="rtl"`. Text contrast was measured at rest, on hover, on focus, and in the invalid and loading states; disabled text is exempt from WCAG and is not flagged.
- Contrast was measured with the playground theme, whose colours are the same as the shipped `vorlyn-theme.css`. A different theme gives different numbers.

Short paths: `ui/…` and `shared/…` are under `packages/react/src/components/`.

## Shared

These touch more than one component.

| # | Finding | Components | Fix idea |
| --- | --- | --- | --- |
| S1 | String icons repeat the visible text as `alt`. | input (I3), badge (B1), tabs (T4), alert (A2), alert-dialog (D4) | Drop the `alt` prop. `RenderIcon` already defaults to `alt=""`. |
| S2 | String icons render at 24px, whatever size SVG icons get. | input (I4), badge (B2), tabs (T5), alert (A1) | Pass a size class for string icons only, as `shared/button/button.tsx` does. Do not add a default size to `RenderIcon`: alert-dialog needs 24px, tabs 16px and badge 12px. |
| S3 | `{...rest}` comes after computed `aria-*` props and overrides them. | input (I1, I2). `shared/textarea/textarea.tsx:46-50` has the same order [from code only]. | Destructure the `aria-*` props and merge them. |
| S4 | `text-destructive` on a `destructive` tint is below 4.5:1, mostly in light mode. | badge (B5), alert-dialog confirm button (D9), and every destructive `Button` | Change the colours once, in the theme or in both primitives, not per component. |
| S5 | The focus indicator is below the 3:1 minimum for non-text contrast (WCAG 1.4.11). | input, badge, tabs, alert-dialog buttons, and probably everything that uses `--ring` | 0.11: a darker `--ring` in light mode, and focus borders that `dark:border-*` classes do not override. Light: border 2.58:1, ring 1.54:1. Dark: the border is 4.18:1, but the dialog's Cancel button keeps its own (1.59:1), and the destructive confirm button gets 1.98:1. |

Outside this audit, all [from code only]:

- `Label` puts `ml-0.5` on the helper text, which should be `ms-0.5` for RTL (`shared/label/label.tsx:30`).
- `dropdown`, `navigation-menu`, `command-palette`, `breadcrumb` and `table` also call `RenderIcon` without a size, so S2 probably affects them.
- `FieldLabel` and `Label` put `aria-required` on a `<label>`, where it is not a supported attribute (`shared/label/field-label.tsx:16`, `shared/label/label.tsx:18`).

## input

| # | Finding | Severity | Class | Evidence |
| --- | --- | --- | --- | --- |
| I1 | Passing `aria-describedby` drops the description and the error from the accessible description. The merged value is built, then `{...rest}` overwrites it. | high | PATCH | [reproduced] With `description`, `error` and `aria-describedby="hint"`, the description is "hint". Without the prop it is "Your name Required". `shared/input/input.tsx:34,64,67` |
| I2 | `aria-invalid={undefined}` removes the invalid state while the error is shown. | medium | PATCH | [reproduced] The attribute is missing although `error` is set. `shared/input/input.tsx:63,67` |
| I3 | String icons use the label as `alt`, so "Email" is announced for the input and for each icon. | medium | PATCH | [reproduced] `image "Email"` beside `textbox "Email"`. `shared/input/input.tsx:54,76` |
| I4 | Icons without a size class, both SVG and string, are 24px. The icon ends exactly where the text starts. | medium | PATCH | [reproduced] Icon from 12px to 36px, input padding 36px. `shared/input/input.tsx:50,72` |
| I5 | Clicking a decorative icon does not focus the input. | low | PATCH | [reproduced] Focus stays on `body`. `shared/input/input.tsx:48-56,69-78` |
| I6 | The label does not react to `disabled` or `error`. `FieldLabel` and `Field` have styles for both, but `Input` never sets the data attributes. | low | PATCH | [reproduced] Label opacity 1 with the input at 0.5; label colour unchanged on error. `shared/input/input.tsx:37` |
| I7 | In RTL the icon stays on the wrong side: spacing uses `left`/`pl`, not logical properties. | low | PATCH | [reproduced] In `dir="rtl"` the "left" icon and its padding stay on the left, at the end of the text. `shared/input/input.tsx:50,66,72` |
| I8 | `required` sets only `aria-required`, not the native attribute, so browser validation never runs outside `FormProvider`. `input-group` passes both. | medium | 0.11 | [reproduced] `input.required` is `false` and an empty form submits. Fixing it would start blocking forms that submit today. `shared/input/input.tsx:25,65` |
| I9 | In dark mode the browser's own controls stay in their light style, so the date and time picker icons are black on a dark input. Nothing sets `color-scheme`. | medium | PATCH | [reproduced] The icons are almost invisible with `type="date"` and `type="time"`; with `color-scheme: dark` they turn white. `ui/input.tsx:12` |
| I10 | A `required` label is taller than a normal one, so inputs in one row do not line up. | low | PATCH, deferred to batch 2 | [reproduced] The input sits 4.75px lower. The `*` is 16px/24px beside a 14px label. `shared/label/field-label.tsx:23`, so every field that uses `FieldLabel` is affected. |
| I11 | A focused invalid input looks the same as an unfocused one: the invalid border and ring replace the focus styles. Only the text cursor shows the focus. | low | 0.11 | [reproduced] With focus forced, the border and ring are still `destructive`, in light and dark. `ui/input.tsx:12` |

**Fix ideas**

- I1: take `aria-describedby` out of `rest` and keep only the merged value.
- I2: use `aria-invalid={ariaInvalid ?? !!error}`. Keep the caller's value first: `FormFieldWrapper` passes `aria-invalid` this way.
- I3, I4: see S1 and S2. Also give the icon spans `[&_svg:not([class*='size-'])]:size-4`.
- I5: add `pointer-events-none` to the icon spans, and turn events back on for `button` and `a` inside. A password toggle in `rightIcon` works today and must keep working.
- I6: pass `data-disabled` and `data-invalid` to `Field`.
- I7: use `start-3`/`end-3` and `ps-9`/`pe-9`. Check callers that override `pl-*` or `pr-*` in `className`, because `tailwind-merge` does not merge those with `ps-*`/`pe-*`.
- I9: pass `dark:scheme-dark` from the wrapper. Setting `color-scheme: dark` under `.dark` in the theme would fix every native control, but existing users would have to update their CSS.
- I10 (batch 2, label/field): add `text-sm leading-snug` to the `*`.

Checked, no problem: label, value, placeholder, description and error text are all at least 4.74:1 in light and dark. Apart from I7, RTL is correct.

## badge

`label` → `children`, and the handling of non-string labels, are in the 0.11 note (§5).

| # | Finding | Severity | Class | Evidence |
| --- | --- | --- | --- | --- |
| B1 | String icons use the label as `alt`, so the text is read twice. | medium | PATCH | [reproduced] A link badge is named "Docs Docs". `shared/badge/badge.tsx:27,30` |
| B2 | String icons are 24px inside a 20px badge and get cut off. SVG icons are 12px. | medium | PATCH | [reproduced] Image box 24×24 in a badge 20px high with `overflow-hidden`. `shared/badge/badge.tsx:27,30` |
| B3 | A missing `label` from untyped data crashes the page, because `.trim()` runs on `undefined`. | low | PATCH | [from code only] The type requires a string, so this needs untyped data. `shared/badge/badge.tsx:16` |
| B4 | `render` is allowed by the type with `variant="link"` and silently replaces `renderLink`. | low | 0.11 | [reproduced] `renderLink={<a/>}` with `render={<em/>}` gives an `<em>`, not a link. `shared/badge/badge.types.ts:5-8`, `shared/badge/badge.tsx:19,22` |
| B5 | The `destructive` badge text has low contrast in light mode. | low | PATCH | [reproduced] 4.07:1, below the 4.5:1 WCAG AA minimum, and 3.48:1 when a link badge is hovered. Dark is 5.31:1. The destructive button uses the same colours, so change both together (S4). `ui/badge.tsx:14` |
| B6 | Long labels do not shrink or truncate. | low | DOCS | [reproduced] 238px badge in a 150px parent. Document `className="max-w-full"` or shorter labels. `ui/badge.tsx:8` |
| B7 | `ghost` badges, and `outline` badges that are links, lose contrast on hover in light mode. | low | PATCH | [reproduced] 4.35:1 on hover, 19.8:1 at rest. Dark is at least 5.86:1. `ui/badge.tsx:15,16` |

**Fix ideas**

- B1, B2: see S1 and S2, with `size-3`.
- B3: use `if (!label?.trim()) return null`.
- B7: use `hover:text-foreground`, as the ghost button does. This edits a primitive.

Checked, no problem: the loading spinner is announced as "Loading". Button hides its spinner because it sets `aria-busy`; Badge does not, so here the announcement is useful. `ref` works. RTL is correct, and the other variants pass contrast in light and dark.

## tabs

| # | Finding | Severity | Class | Evidence |
| --- | --- | --- | --- | --- |
| T1 | Uncontrolled tabs never show their panel. The panel gets `value={value}`, which is `undefined` unless the component is controlled. | high | PATCH | [reproduced] With `defaultValue="a"`, tab "One" is selected but the content is not rendered. The same happens with neither prop. `shared/tabs/tabs.tsx:60` |
| T2 | `orientation="vertical"` never reaches Base UI, so the arrow keys and `aria-orientation` stay horizontal. | high | PATCH | [reproduced] ArrowDown does nothing, ArrowRight moves. `aria-orientation` is missing. `ui/tabs.tsx:8-19` |
| T3 | Vertical tabs squeeze the panel, because the list wrapper is always `w-full`. | high | PATCH | [reproduced] In a 420px parent the wrapper takes 376px and the panel 36px. `shared/tabs/tabs.tsx:36` |
| T4 | String icons use the label as `alt`. | medium | PATCH | [reproduced] The tab and its panel are both named "One One". `shared/tabs/tabs.tsx:54` |
| T5 | String icons are 24px, SVG icons 16px. | medium | PATCH | [reproduced] A 24px image fills the 25px tab. `shared/tabs/tabs.tsx:54` |
| T6 | The active underline of `variant="line"` is partly cut off by the wrapper's `overflow-y-hidden`. | low | PATCH | [reproduced] By measurement 1.5px of the 2px line is inside the wrapper. On a 2x screen the line still looks complete, so this is barely visible. `shared/tabs/tabs.tsx:36`, `ui/tabs.tsx:62` |
| T7 | The tab list cannot be named: `Tabs` accepts no `aria-label` or other extra props. | medium | 0.11 | [reproduced] `tablist ""`. Needs a new prop. `shared/tabs/tabs.types.ts:3-20` |
| T8 | The prop `lisWrapperClassName` is misspelled. | low | 0.11 | [from code only] Add `listWrapperClassName` and deprecate the old name. `shared/tabs/tabs.types.ts:16` |
| T9 | In RTL the left and right arrow keys move the wrong way, unless the app is wrapped in `DirectionProvider`. `dir="rtl"` alone is not enough. | medium | DOCS | [reproduced] ArrowRight moves to the tab on the left. With `<DirectionProvider direction="rtl">` it is correct. The provider exists in `ui/direction.tsx`, but the docs do not mention it. |
| T10 | `Tabs` has one `children` shared by every tab, so in uncontrolled mode the caller cannot show different content per tab without tracking the value, which makes it controlled. | medium | 0.11 | [from code only] Needs an API change (per-option content or a render function). `shared/tabs/tabs.tsx` (`TabsContent`) |

**Fix ideas**

- T1: keep the current value in the wrapper (`value ?? internal`, starting from `defaultValue` or the first enabled option) and give it to both the root and the panel.
- T2: pass `orientation` to `TabsPrimitive.Root`. This edits a primitive, so add a line to §9 of the 0.11 note. Not checked against upstream shadcn.
- T3: use `w-full` only when horizontal; use `w-auto shrink-0` when vertical.
- T4, T5: see S1 and S2, with `size-4`.
- T6: add a little bottom padding to the wrapper for `line`. If T3 makes the vertical wrapper narrower, check that it does not cut the vertical line, which sits 1px outside the list.
- T9: add an RTL section to the docs. Other Base UI components with arrow keys probably need the same provider [not checked].

Checked, no problem: all tab text is at least 5.11:1 in light and dark, at rest and on hover, and the RTL layout is correct apart from T3.

## alert

| # | Finding | Severity | Class | Evidence |
| --- | --- | --- | --- | --- |
| A1 | A string icon breaks the layout: it is 24px and sits above the title. Icons wrapped in another element do the same. The grid only looks for a direct `svg`. | medium | PATCH | [reproduced] Title at x=21 below the image; with an SVG it is at x=45 beside it. `shared/alert/alert.tsx:20`, `ui/alert.tsx:7` |
| A2 | String icons use the title as `alt`, so the title is announced twice. | medium | PATCH | [reproduced] `image "Saved"` beside the text "Saved". `shared/alert/alert.tsx:20` |
| A3 | A wide `action` covers the title. The reserved space is always 72px. | medium | PATCH | [reproduced] A 139px button overlaps the title in a 300px alert. `ui/alert.tsx:7,70` |
| A4 | The `destructive` description has low contrast in light mode. | low | PATCH | [reproduced] 4.32:1 with `/90`; the title without it is 4.78:1. Dark is 5.26:1. `ui/alert.tsx:13` |
| A5 | Every alert has `role="alert"`, including static notes, and it cannot be changed. | medium | 0.11 | [reproduced] Live region is `assertive` for the default variant. Needs a prop or a new default. `ui/alert.tsx:30` |
| A6 | No extra props are accepted (`id`, `role`, `data-*`, `ref`). | low | 0.11 | [from code only] `shared/alert/alert.type.ts:3-10` |
| A7 | `icon={0}` and `action={0}` print a stray "0". | low | PATCH | [reproduced] Unlikely in practice. `shared/alert/alert.tsx:20,23` |
| A8 | The registry entry installs `lucide-react`, which alert does not use. | low | PATCH | [from code only] No import in either file. `packages/cli/scripts/registry-config.ts`, item `alert` |

**Fix ideas**

- A1: for string icons, pass `size-4` and add the `has-[>img]` versions of the grid classes in the wrapper. No primitive change is needed.
- A2: see S1.
- A3: put the action in the grid instead of positioning it absolutely, or let it wrap below on narrow alerts.
- A4: use `text-destructive` without `/90`. This edits a primitive. Change it in `shared/alert/alert.tsx` too: the description is no longer a direct child of the alert, so the wrapper sets the colour itself.
- A7: use the same check as `hasEndSlot` in `shared/button/button.tsx`.
- A8: remove the dependency from the entry.

Checked, no problem: the default variant passes contrast in light and dark, links included, and the RTL layout is correct.

## alert-dialog

The change of the `confirm` / `cancel` types to `Omit<ButtonProps, …>` is in the 0.11 note (§5).

| # | Finding | Severity | Class | Evidence |
| --- | --- | --- | --- | --- |
| D1 | `confirm` accepts all Button props but renders the primitive. `isLoading` does nothing, so the action can be clicked twice, and unknown props reach the DOM. | high | PATCH | [reproduced] Two clicks with `isLoading: true` ran `onClick` twice, with no spinner. React warns about `isLoading` and `leftIcon`, and the HTML has `lefticon="[object Object]"`. `confirm.className` is dropped too. `shared/alert-dialog/alert-dialog.tsx:47-53` |
| D2 | Every `cancel` prop except `label` is ignored. | high | PATCH | [reproduced] With `disabled: true` the button still closes the dialog. `onClick` does not run, and `className` is dropped. `shared/alert-dialog/alert-dialog.tsx:44-46` |
| D3 | A long description pushes the title and the buttons off the screen, with no way to scroll. | medium | PATCH | [reproduced] Dialog 2367px high in an 813px window, `overflow: visible`. `ui/alert-dialog.tsx:53` |
| D4 | String icons use the title as `alt`. | medium | PATCH | [reproduced] `image "Delete it?"` inside `alertdialog "Delete it?"`. The size is correct here: 24px for both kinds. `shared/alert-dialog/alert-dialog.tsx:35` |
| D5 | `open`, `onOpenChange` and `trigger` are required, so it cannot be uncontrolled or opened without a trigger. | low | 0.11 | [from code only] `shared/alert-dialog/alert-dialog.types.ts:5-7` |
| D6 | The confirm button does not close the dialog; the caller must do it. Without `confirm`, a "Proceed" button appears that does nothing. | medium | DOCS | [reproduced] The dialog is still open after "Proceed". `shared/alert-dialog/alert-dialog.tsx:47-53` |
| D7 | The dialog can be cancelled while the confirm action is loading. | low | DOCS | [reproduced] Cancel closes it with `confirm.isLoading`. After D2, `cancel: { disabled: true }` blocks the button, but not Escape. |
| D8 | With an icon and a short description there is a large gap between the icon and the text, because the free space is split between both columns. | medium | PATCH | [reproduced] 86px gap in the default size; 16px with a long description. Same in light, dark and RTL. `ui/alert-dialog.tsx:69` |
| D9 | The `destructive` confirm button has low contrast in the dialog footer. | low | PATCH | [reproduced] Light 3.88:1, 3.35:1 on hover. Dark 4.6:1, 3.78:1 on hover. Same cause as B5, see S4. `ui/alert-dialog.tsx:83`, `ui/button.tsx:17` |
| D10 | The overlay colour is hard-coded (`bg-black/10`) and hardly darkens a dark page. | low | PATCH, deferred to batch 3 | [reproduced] In dark mode mostly the blur separates the dialog from the page. `dialog`, `drawer` and `sheet` use the same class, so all four overlays are fixed together in batch 3. `ui/alert-dialog.tsx:31` |

**Fix ideas**

- D1: render the shared `Button` for confirm, as `shared/dialog/dialog.tsx` does, and merge `className`.
- D2: render the shared `Button` inside the close part and pass all of `cancel` to it. Callers whose `cancel.onClick` was ignored will now see it run, so say this in the changeset.
- D3: from the wrapper, pass a `max-h` with `overflow-y-auto` to `AlertDialogContent`.
- D4: see S1.
- D8: add `grid-cols-[auto_1fr]` to the header when it has an icon, in the default size from `sm` up. The wrapper can pass it to `AlertDialogHeader`.

Checked, no problem: the dialog is named by its title and described by its description, and focus starts on Cancel. In RTL the position, the icon and the button order are correct. Title, description and Cancel pass contrast in light and dark.
