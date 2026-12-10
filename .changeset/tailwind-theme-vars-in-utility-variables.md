---
'@vuemaildev/vuemail': patch
---

`<Tailwind>` now resolves theme values that utilities pass through their own variables, so gradients (`from-red-500`), shadow and ring colors, `blur-*`, `drop-shadow-*` and `translate-*` no longer inline an unresolvable `var(--color-...)` or `var(--spacing)`.
