# @vuemaildev/vuemail

## 0.2.0

### Minor Changes

- 5af7137: Leave the direction marks U+200E and U+200F out of the `<Preview>` padding, so spam filters such as rspamd no longer score it as hidden text. The padding sequence is now `\xa0\u200C\u200B\u200D\uFEFF`; if you post-process rendered HTML by matching the old sequence, update it.
- e5540c6: `<Tailwind>` now flattens the nested CSS that variants like `sm:dark:`, `sm:hover:`, `supports-*` and `@sm:` produce, so Gmail no longer drops the whole `<style>`, and no longer inlines container or `starting:` styles onto the element or repeats the rule of `[&:hover,&:focus]:underline`. Container and `starting:` classes now need a `<Head>` inside `<Tailwind>`, and rendering throws without one.
- fcf1750: `<Tailwind>` keeps variants like `aria-hidden:`, `[&.active]:` and `[&_a]:` in the `<style>` instead of inlining them on every element that has the class. Like responsive classes, they now need a `<Head>` inside `<Tailwind>`, and rendering throws without one.

### Patch Changes

- 03be388: Update dependencies, including html-to-text 10, entities 9 and Tailwind CSS 4.3.5
- 09b25d5: `<Button>` now keeps a longhand padding of `0`, converts `pt` padding to `px` instead of treating it as `0`, and leaves `calc()` and `var()` padding untouched instead of replacing it with `0`.
- fbea740: Render `<CodeInline>` as a single `<code>` element, so its text no longer shows up twice in inbox previews and plain text.
- 0256272: `<Heading>` now keeps units and `auto` in its margin shortcut props instead of always appending `px`, so `mt="1.5rem"` no longer renders as `1.5rempx`.
- dc7409a: Fix `Hr` ignoring a custom `borderColor`.
- f14f28a: `<Markdown>` now escapes HTML inside code blocks and inline code. Code samples like `<b>bold</b>` were rendered as real HTML instead of showing the snippet.
- f075f3b: `<Markdown>` now applies `markdownCustomStyles.th` to table header cells. Header cells were previously styled with `td`, so any `th` styles were ignored.
- f7b4adc: `<Markdown>` now renders block tokens such as headings and code blocks in tight list items instead of throwing, and tight list items with a nested list no longer wrap their text in a paragraph.
- 1098613: `<Tailwind>` now keeps the theme variable overrides a custom utility declares locally, including their order and `!important`, instead of using the theme default.
- 6b444b7: `<Tailwind>` now writes `} }` instead of `}}` in the `<style>` it generates, because Outlook.com drops everything after a `}}`, so only the first responsive or `dark:` class of an email worked there.
- 46d49d6: `pixelBasedPreset` now also converts the border radius and max width scales to pixels, so `rounded-*` and `max-w-*` no longer emit `rem`.
- 3a761b9: `<Tailwind>` now inlines the default color of `shadow`, `shadow-md`, `ring-2` and similar classes, so these shadows show in email clients.
- 4572af0: `<Tailwind>` now inlines shadow and background colors with an alpha or an opacity, like `shadow-red-500/40` or `shadow-[#ff000080]`, as a plain `rgb()`, which fixes Gmail dropping the element's inline styles.
- 230b488: `<Tailwind>` now resolves theme values that utilities pass through their own variables, so gradients (`from-red-500`), shadow and ring colors, `blur-*`, `drop-shadow-*` and `translate-*` no longer inline an unresolvable `var(--color-...)` or `var(--spacing)`.
- 92b04c2: `<Tailwind>` now uses a value that another class on the element defines instead of the fallback, so `text-shadow-*` colors, `leading-*` with `text-sm` and the color stops of gradients with an arbitrary angle or position are no longer dropped.
- 1a4110e: `<Tailwind>` no longer leaves `var(--tw-*)` fallbacks in the `<style>` for shadow, ring and mask utilities used with variants like `hover:shadow-md` or `md:shadow-lg`, which made Gmail drop the styles.
- 64d50a4: Keep `calc()`, `max()` and other CSS functions intact when `<Text>` splits the `margin` shorthand.
- Updated dependencies [03be388]
- Updated dependencies [3368615]
- Updated dependencies [42e52ae]
- Updated dependencies [8f5a137]
- Updated dependencies [1c22798]
- Updated dependencies [2539ef4]
- Updated dependencies [03be388]
  - @vuemaildev/render@0.2.0

## 0.1.0

Initial release.
