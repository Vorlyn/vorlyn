---
"vorlyn": patch
---

`vorlyn add` and `vorlyn init` now install the npm package versions that Vorlyn is developed and tested with. Most packages used to be installed at their latest version, so `lucide-react`, for example, could be a newer major version than the components were built for. Packages you already have are still skipped, and are now listed with the version from your `package.json`.
