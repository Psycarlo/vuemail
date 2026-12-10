---
'@vuemaildev/vuemail': minor
---

`<Button>` now keeps a longhand padding of `0`, converts `pt` padding to `px` instead of treating it as `0`, and leaves `calc()` and `var()` padding untouched instead of replacing it with `0`.
