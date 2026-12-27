---
"vorlyn": patch
---

`vorlyn init` now finds your main CSS file by looking for the Tailwind CSS import, instead of checking a fixed list of paths. When `vorlyn-theme.css` is installed but not imported, it shows the import line to add and the file to add it to, instead of offering the theme again.
