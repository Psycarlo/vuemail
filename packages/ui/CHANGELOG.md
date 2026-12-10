# @vuemaildev/ui

## 0.2.0

### Patch Changes

- 03be388: Update dependencies, including html-to-text 10, entities 9 and Tailwind CSS 4.3.5
- d92739a: Accept any 0.x version of `@vuemaildev/vuemail` as a peer dependency, so installing a newer `@vuemaildev/vuemail` doesn't need a new release of these packages
- d054203: Refuse `email build` when `--outDir` points at the project, its parent directories, the home directory, the email templates or the static assets, instead of deleting them
- be82df3: Refuse `email export` when `--outDir` points at the project, its parent directories, the home directory, the email templates or the static assets, instead of deleting them

## 0.1.0

Initial release.
