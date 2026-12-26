---
"vorlyn": patch
---

`vorlyn init` is now safe to run again. If `vorlyn.json` already exists, it shows the current settings, changes them only if you ask, keeps other fields in the file, and warns before a new `baseDir` or `alias` leaves installed components behind. Cancelling any of its questions no longer writes `vorlyn.json`.
