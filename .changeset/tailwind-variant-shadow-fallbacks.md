---
'@vuemaildev/vuemail': patch
---

`<Tailwind>` no longer leaves `var(--tw-*)` fallbacks in the `<style>` for shadow, ring and mask utilities used with variants like `hover:shadow-md` or `md:shadow-lg`, which made Gmail drop the styles.
