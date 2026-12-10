---
'@vuemaildev/editor': patch
---

Keep buttons with a light label on an opaque background readable in Apple Mail dark mode. The label color is pinned with `-webkit-text-fill-color`, and a pure black background is written as `#010101` so Apple Mail doesn't invert it.
