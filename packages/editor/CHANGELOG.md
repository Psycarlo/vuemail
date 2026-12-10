# @vuemaildev/editor

## 0.2.0

### Minor Changes

- b19e5b8: Add a `pretty` option to `composeVueEmail` (defaults to `true`). Pass `pretty: false` to skip the Prettier pass when only `unformattedHtml` is needed; `html` then equals `unformattedHtml`. Prettier is slow on large emails and overflows the call stack on very deeply nested layouts, which made the whole compose reject even though the caller never used the formatted output.
- cc06dd2: Add `appendTo` and `options` props to `BubbleMenu.Root`. The `options` prop was dropped when passed as an extra attribute, and `appendTo` was forwarded but not typed.
- 03be388: **Breaking:** Require Node.js >=20.19, like the other Vuemail packages. Node.js 20.0 to 20.18 are no longer supported.

### Patch Changes

- 03be388: Update dependencies, including html-to-text 10, entities 9 and Tailwind CSS 4.3.5
- f471b53: Keep buttons with a light label on an opaque background readable in Apple Mail dark mode. The label color is pinned with `-webkit-text-fill-color`, and a pure black background is written as `#010101` so Apple Mail doesn't invert it.
- cac2658: Skip the deferred class, style and alignment resets on Enter when the editor is destroyed before the next frame.
- c1c5c3b: Remove the `hast-util-from-html` dependency.
- 3cb6ff1: Even out the spacing around nested list items in the default themes, which gives top-level lists a bit more space above them.
- 1759050: Fix the Uppercase toggle in the inspector text panel so it shows as pressed when the selection has the uppercase mark.
- 2d1a41f: Load vuemail's `CodeBlock`, with its Prism grammars and themes, only when an email with a code block is rendered, instead of in every bundle that mounts the editor.
- 548a9ae: The bubble menu, slash command menu, inspector and placeholder styles now use logical CSS properties, so they mirror correctly when the editor sits in a right-to-left (`dir="rtl"`) page. Left-to-right layouts are unchanged.
- 4b4d91d: Fix pasted or dragged content nesting a second container and theme inside the email body.
- 897e3c7: Load the Prism grammars a code block language depends on, and resolve language aliases, before highlighting it. `shell` code blocks now highlight as Bash, and a `php` block no longer loads PHP without `markup-templating`, which made every later highlight on the page throw.
- 3c1de96: Fix theme font sizes rendering larger or smaller than the size typed, as they are still emitted in `em` but now relative to the parent size instead of a fixed 14px.
- 302ae29: Select all (Mod-a) in the email body now selects the body instead of the whole document. Pressing Enter or Backspace with the body selected clears it.
- dd5f756: Run the slash command that was clicked when the categories are displayed out of array order.
- Updated dependencies [03be388]
- Updated dependencies [09b25d5]
- Updated dependencies [fbea740]
- Updated dependencies [0256272]
- Updated dependencies [dc7409a]
- Updated dependencies [f14f28a]
- Updated dependencies [f075f3b]
- Updated dependencies [f7b4adc]
- Updated dependencies [5af7137]
- Updated dependencies [e5540c6]
- Updated dependencies [1098613]
- Updated dependencies [fcf1750]
- Updated dependencies [6b444b7]
- Updated dependencies [46d49d6]
- Updated dependencies [3a761b9]
- Updated dependencies [4572af0]
- Updated dependencies [230b488]
- Updated dependencies [92b04c2]
- Updated dependencies [1a4110e]
- Updated dependencies [64d50a4]
  - @vuemaildev/vuemail@0.2.0

## 0.1.0

Initial release.
