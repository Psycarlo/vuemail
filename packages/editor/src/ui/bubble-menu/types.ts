import type { BubbleMenu } from '@tiptap/vue-3/menus';

type BubbleMenuProps = InstanceType<typeof BubbleMenu>['$props'];

/** Where the menu element is mounted. */
export type BubbleMenuAppendTo = BubbleMenuProps['appendTo'];

/** Floating UI options of the menu: placement, offset, middlewares... */
export type BubbleMenuOptions = BubbleMenuProps['options'];
