---
'@vuemaildev/vuemail': minor
---

`<Tailwind>` now inlines shadow and background colors with an alpha or an opacity, like `shadow-red-500/40` or `shadow-[#ff000080]`, as a plain `rgb()`, which fixes Gmail dropping the element's inline styles.
