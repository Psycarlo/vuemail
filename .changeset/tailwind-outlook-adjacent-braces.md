---
'@vuemaildev/vuemail': minor
---

`<Tailwind>` now writes `} }` instead of `}}` in the `<style>` it generates, because Outlook.com drops everything after a `}}`, so only the first responsive or `dark:` class of an email worked there.
