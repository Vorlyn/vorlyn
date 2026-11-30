---
"vorlyn": minor
---

`Dialog` now shows a loading state on its confirm button and disables cancel while a `FormProvider` inside it is submitting, without extra props. `FormProvider` also accepts an optional `loading` prop, for example a mutation's `isPending`, and ignores submit events while a submit is in progress. For this to work, the form's `onSubmit` must return its promise (or you must pass `loading`). The `form-id-context` lib item is renamed to `form-actions-context`.
