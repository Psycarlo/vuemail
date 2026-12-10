---
'@vuemaildev/vuemail': minor
---

`<Tailwind>` now flattens the nested CSS that variants like `sm:dark:`, `sm:hover:`, `supports-*` and `@sm:` produce, so Gmail no longer drops the whole `<style>`, and no longer inlines container or `starting:` styles onto the element or repeats the rule of `[&:hover,&:focus]:underline`. Container and `starting:` classes now need a `<Head>` inside `<Tailwind>`, and rendering throws without one.
