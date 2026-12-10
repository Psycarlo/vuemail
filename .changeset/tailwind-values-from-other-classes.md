---
'@vuemaildev/vuemail': patch
---

`<Tailwind>` now uses a value that another class on the element defines instead of the fallback, so `text-shadow-*` colors, `leading-*` with `text-sm` and the color stops of gradients with an arbitrary angle or position are no longer dropped.
