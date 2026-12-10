---
'@vuemaildev/editor': patch
---

Fix theme font sizes rendering larger or smaller than the size typed, as they are still emitted in `em` but now relative to the parent size instead of a fixed 14px.
