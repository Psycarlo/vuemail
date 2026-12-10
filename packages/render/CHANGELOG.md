# @vuemaildev/render

## 0.2.0

### Minor Changes

- 03be388: **Breaking:** Require Node.js >=20.19, like the other Vuemail packages. Node.js 20.0 to 20.18 are no longer supported.

### Patch Changes

- 03be388: Update dependencies, including html-to-text 10, entities 9 and Tailwind CSS 4.3.5
- 3368615: `render` now only loads `prettier` when `pretty: true` is used
- 42e52ae: Match HTML attribute names case-insensitively in unstable plain-text conversion, preserving link URLs, ordered-list offsets, and skip annotations
- 8f5a137: Skip HTML comments and dedupe matching link URLs in unstable plain-text conversion
- 1c22798: Leave a `<title>` written in the body out of plain text
- 2539ef4: Put each table cell on its own line in plain text output, so `Row`/`Column` content no longer runs together

## 0.1.0

Initial release.
