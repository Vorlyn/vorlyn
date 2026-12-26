---
"vorlyn": patch
---

Accept an import alias with or without a trailing slash. `~` and `~/` in `vorlyn.json` or `vorlyn init` now give the same result, instead of `~` producing broken imports such as `~components/ui/button`.
