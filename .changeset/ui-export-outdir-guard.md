---
'@vuemaildev/ui': patch
---

Refuse `email export` when `--outDir` points at the project, its parent directories, the home directory, the email templates or the static assets, instead of deleting them
