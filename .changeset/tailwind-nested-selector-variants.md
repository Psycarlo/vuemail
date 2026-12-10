---
'@vuemaildev/vuemail': minor
---

`<Tailwind>` keeps variants like `aria-hidden:`, `[&.active]:` and `[&_a]:` in the `<style>` instead of inlining them on every element that has the class. Like responsive classes, they now need a `<Head>` inside `<Tailwind>`, and rendering throws without one.
