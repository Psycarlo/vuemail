// At-rules whose contents are conditional, so their declarations can't be
// inlined onto an element (e.g. `@media (prefers-color-scheme: dark)`), used
// by extract-rules-per-class to mark the rules inside them as non-inlinable.
// Tailwind writes `@sm:` as `@container` and `starting:` as `@starting-style`.
export const NON_INLINABLE_ATRULES = new Set([
  'media',
  'supports',
  'container',
  'starting-style',
]);
