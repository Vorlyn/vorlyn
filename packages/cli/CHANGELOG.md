# vorlyn

## 0.10.10

### Patch Changes

- 6166e75: Fix eight issues in the `input` component. `aria-describedby` is now added to the description and the error instead of replacing them, and `aria-invalid={undefined}` no longer hides the error state. Image icons no longer repeat the label for screen readers. Icons without their own size are now 16px instead of 24px, so they no longer touch the text. Clicking an icon focuses the input; buttons and links inside an icon keep working. The label is dimmed when the input is disabled. When there is an error, the label, the icons and the typed text turn red, as they already do inside `FormProvider`. The date and time icons are now visible in dark mode.
  
  Icons and spacing now follow the text direction, so they are on the correct side in RTL. If you override the position or padding in RTL layouts, use `start-*`, `end-*`, `ps-*` and `pe-*` instead of `left-*`, `right-*`, `pl-*` and `pr-*`. The old classes still work in left-to-right layouts, but in RTL they can put an icon on the wrong side. `px-*` in `className` no longer removes the space for the icon.
- b23fc89: Fix five issues in the `alert` component. Image icons and icons wrapped in another element now sit beside the title at 16px, like SVG icons, instead of above it at 24px. Image icons no longer repeat the title for screen readers. A wide `action` no longer covers the text: it sits beside the text when there is room and moves below it in narrow alerts. An alert with only a title and a button is a few pixels taller because of this. `icon={0}` no longer prints a "0", and `action={0}` is shown in the action position instead of as loose text. `lucide-react` is no longer installed with `alert`, which never used it.
- 5771570: Fix six issues in the `tabs` component. Uncontrolled tabs now show their panel, both with `defaultValue` and with neither `value` nor `defaultValue`; before, the content stayed hidden. Vertical tabs now work with the up and down arrow keys and are announced as vertical, and the tab list no longer squeezes the content beside it. Image icons no longer repeat the label for screen readers, and they are now 16px, the same as SVG icons. The active underline of `variant="line"` is no longer partly cut off; horizontal `line` tabs are 1px taller because of this.
- 6d1d136: Fix three issues in the `badge` component. Image icons no longer repeat the label for screen readers, so a link badge is read as "Docs" instead of "Docs Docs". Image icons are now 12px, the same as SVG icons, so they are no longer cut off. A badge whose `label` is missing at runtime now renders nothing instead of crashing the page.

## 0.10.9

### Patch Changes

- 19ff3c0: Give the previous and next buttons in the `pagination` component an accessible name when `withLabel` is not set. Screen readers now announce them as "Previous page" and "Next page".
- b02d04f: Fix four issues in the `button` component. `type={undefined}` no longer turns the button into a submit button. Disabled links and buttons with `focusableWhenDisabled` now look disabled. `endSlot={0}` is now wrapped in its span, so `endSlotClassName` applies. `className` now accepts only a string, so TypeScript reports the function form, which was ignored before.

## 0.10.8

### Patch Changes

- 6bf469c: `vorlyn init` now finds your main CSS file by looking for the Tailwind CSS import, instead of checking a fixed list of paths. When `vorlyn-theme.css` is installed but not imported, it shows the import line to add and the file to add it to, instead of offering the theme again.
- 63e0e72: `vorlyn init` is now safe to run again. If `vorlyn.json` already exists, it shows the current settings, changes them only if you ask, keeps other fields in the file, and warns before a new `baseDir` or `alias` leaves installed components behind. Cancelling any of its questions no longer writes `vorlyn.json`.
- 8fdff38: Components now import other components through the `@/` alias instead of relative paths. If you set a custom alias in `vorlyn.json`, these imports now use it too.
- 73fffe0: Fix two `vorlyn init` prompts. Enter `.` to install into the project root; the prompt used to say to leave the folder blank, which saved `src`. `init` also no longer offers the theme again when your CSS already imports `vorlyn-theme.css`.
- 261f7b2: Projects with bun's older binary lockfile, `bun.lockb`, now install dependencies with bun instead of npm.
- 3277ca6: `vorlyn init` no longer warns that the import alias is missing when your `tsconfig.json` contains comments or trailing commas, as in new Vite projects.
- 8771a2d: `vorlyn add` and `vorlyn init` now install the npm package versions that Vorlyn is developed and tested with. Most packages used to be installed at their latest version, so `lucide-react`, for example, could be a newer major version than the components were built for. Packages you already have are still skipped, and are now listed with the version from your `package.json`.
- 433d09b: Accept an import alias with or without a trailing slash. `~` and `~/` in `vorlyn.json` or `vorlyn init` now give the same result, instead of `~` producing broken imports such as `~components/ui/button`.
- 2de7739: Fix components that did not work when added on their own. `carousel`, `combobox`, `command-palette`, `date-picker`, `input-group`, `kbd`, `table` and `toggle-group` now install every component and package they import.

## 0.10.7

### Patch Changes

- b70d93a: Improve the `button` and `icon` components. `RenderIcon` now applies `className` to icon elements, such as lucide icons, so `leftIconClassName` and `rightIconClassName` work with them in `button`. While loading, `endSlot` stays visible, icon alt text stays part of the accessible name, and the spinner matches the icon size of the button.
- 2ab733d: Fix two issues in the `button` component. Icons passed as an image URL now match the size of SVG icons in every button size. The accessible name now comes from the visible content, so `endSlot` text is read by screen readers, and image icons are decorative unless you set `leftIconAlt` or `rightIconAlt`.

## 0.10.6

### Patch Changes

- 977fc6a: The `button` component now keeps keyboard focus while it is loading.
- 26e518e: Update the README: explain the orientation variants, remove the outdated item count and correct the shadcn/ui notes.
- a64cac3: `vorlyn init` now warns when your CSS has theme variables but not the `data-horizontal` and `data-vertical` variants that components such as tabs, slider and separator need, and prints the two lines to add.
- 977fc6a: The `button` loading spinner now uses the button's text color, so it is visible on every variant. The `spinnerColor` prop is removed.

## 0.10.5

### Patch Changes

- 9730d35: Fix orientation styles in separator, slider, tabs, toggle group, button group and field. The theme now defines the `data-horizontal` and `data-vertical` variants these components use, so they work without `shadcn/tailwind.css`.

## 0.10.4

### Patch Changes

- 84666f9: Show the configured alias and base directory in the `init` alias warning, instead of always showing `@` and `./src`.

## 0.10.3

### Patch Changes

- cbfe474: Use type-only React imports in registry components

## 0.10.2

### Patch Changes

- c5fd49d: Raise axios floor to ^1.20.0 for registry items that install it

## 0.10.1

### Patch Changes

- 292dccc: Add the MIT `license` field to the package metadata and include the third-party notices file in the published CLI package.

## 0.10.0

### Minor Changes

- 94ad246: `Dialog` now shows a loading state on its confirm button and disables cancel while a `FormProvider` inside it is submitting, without extra props. `FormProvider` also accepts an optional `loading` prop, for example a mutation's `isPending`, and ignores submit events while a submit is in progress. For this to work, the form's `onSubmit` must return its promise (or you must pass `loading`). The `form-id-context` lib item is renamed to `form-actions-context`.

## 0.9.0

### Minor Changes

- aa9e50d: `Dialog` now links its confirm button to a `FormProvider` rendered inside it automatically, so submit buttons in the footer work without passing an `id`. An explicit `id` on `FormProvider` and `form` on `confirm` still take precedence.

## 0.8.0

### Minor Changes

- 099ed41: Add an optional `id` prop to `FormProvider`. Buttons outside the form, such as a dialog footer, can now submit it with `form="<id>"`.
- 8f821a2: Replace `showCloseControls` on `Dialog` with `showCloseButton`, which only controls the X button. The footer now renders when `cancel` or `confirm` is provided. Also keeps the default "Cancel" label when `cancel.label` is undefined.

## 0.7.1

### Patch Changes

- d810c16: Fix FormFieldWrapper not passing the invalid state to its input, so invalid fields now get a proper aria-invalid and the red border and ring.

## 0.7.0

### Minor Changes

- 7bf686a: vorlyn init now offers to install the Vorlyn theme when no theme variables are found in your CSS, and skips it when they already exist.

## 0.6.0

### Minor Changes

- 63ebc0e: Add a theme item to the registry. It installs vorlyn-theme.css with the standard shadcn-style color tokens, radius scale, dark mode variant and the animation and scrollbar utilities Vorlyn components rely on.

## 0.5.2

### Patch Changes

- 1d3b6bb: Fix the combobox registry item so it also installs the input and textarea components it imports.

## 0.5.1

### Patch Changes

- d4fe45d: When installing a registry item's dependencies fails, the CLI now prints the command to run manually for the packages that failed.

## 0.5.0

### Minor Changes

- a2cba09: Registry items can now carry a note that the CLI prints after install. axios-instance and react-query use it to explain the config file and the provider setup.

## 0.4.3

### Patch Changes

- 81eed0c: Fix Label error text color: it used a non-existent destructive-500 token, so it now uses the standard destructive token. Fix the Radar chart fill fallback, which pointed at an undefined --color-desktop variable and now uses the series color from the chart config, falling back to the chart theme colors.

## 0.4.2

### Patch Changes

- 9ab1098: Label now uses the standard foreground and muted-foreground theme tokens instead of custom secondary-900, secondary-800 and error-500 colors, so it renders correctly in projects that do not define those tokens.

## 0.4.1

### Patch Changes

- 680bf17: Fix Accordion and ToggleGroup typing. Accordion single mode now returns a string ("" when closed) instead of leaking the array from Base UI. ToggleGroup value narrowing fixed.

## 0.4.0

### Minor Changes

- 7ae9638: Add the API layer to the registry. `vorlyn add axios-instance` installs an Axios instance with token refresh and cross-tab logout, configured through `config/api-config.ts`; `vorlyn add api-client` adds a typed client on top of it; `vorlyn add react-query` adds TanStack Query hooks and a ready-made QueryClient. Edit `api-config.ts` to match your backend.

## 0.3.0

### Minor Changes

- 52a19db: Add the `use-debounce` and `use-is-mobile` hooks to the registry. Install them with `vorlyn add use-debounce use-is-mobile`; they are copied into `hooks/` and `constants/` under your base directory.

## 0.2.1

### Patch Changes

- e408a8a: Fix `vorlyn add` not stopping when no `vorlyn.json` is found. The check introduced in 0.2.0 never triggered, so `add` kept writing files with the default config. It now stops with an error and asks you to run `vorlyn init` first.

## 0.2.0

### Minor Changes

- 63b6c54: init now looks for the nearest parent folder with a package.json, creates vorlyn.json there and runs the alias and Tailwind checks against it. It stops with an error if no package.json is found.
- 77db277: Add now stops with a clear error when no vorlyn.json is found instead of writing files with the default config relative to the current folder.

## 0.1.13

### Patch Changes

- 5567c65: Show overwritten and created files separately and list dependencies already in package.json
- 6a53cca: Warn after `vorlyn init` and `vorlyn add` when Tailwind CSS is missing from your package.json or older than v4. Vorlyn components use Tailwind v4 syntax and render unstyled without it.

## 0.1.12

### Patch Changes

- aa02959: keep button disabled while loading when disabled is false

## 0.1.11

### Patch Changes

- 803a2c1: Detect the CLI's own package manager for the update notice's upgrade command

## 0.1.10

### Patch Changes

- cb3b1a7: fix: improve dependency install step in vorlyn add
- cb3b1a7: fix: improve dependency install step in vorlyn add

## 0.1.9

### Patch Changes

- ce3870c: Fix existing-file check to use project root instead of cwd
