import type { Editor } from '@tiptap/core';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import EditorProvider from '../../email-editor/editor-provider.vue';
import { useCurrentEditor } from '../../email-editor/use-current-editor';
import { StarterKit } from '../../extensions';
import { defaultSlashCommands } from './commands';
import SlashCommandRoot from './root.vue';
import { filterAndRankItems } from './search';
import type {
  SlashCommandItem,
  SlashCommandRenderProps,
  SlashCommandRootProps,
} from './types';

const image: SlashCommandItem = {
  title: 'Image',
  description: 'Insert an image',
  icon: null,
  category: 'Media',
  command: vi.fn(),
};

const items = [...defaultSlashCommands, image];

let editor: Editor | undefined;
let wrapper: ReturnType<typeof mount> | undefined;

const CaptureEditor = defineComponent({
  setup() {
    const current = useCurrentEditor();
    return () => {
      editor = current.editor.value as unknown as Editor | undefined;
      return null;
    };
  },
});

async function openMenu(
  props: SlashCommandRootProps,
  slots: Record<string, (props: SlashCommandRenderProps) => unknown> = {},
) {
  wrapper = mount(EditorProvider, {
    props: { extensions: [StarterKit] },
    slots: {
      default: () => [h(CaptureEditor), h(SlashCommandRoot, props, slots)],
    },
    attachTo: document.body,
  });
  await flushPromises();
  // The focus scopes extension reconfigures the plugins once the editor is
  // created, which would close a menu that is already open
  if (!editor!.isInitialized) {
    await new Promise((resolve) => editor!.on('create', resolve));
  }
  editor!.commands.focus('end');
  editor!.commands.insertContent('/');
}

async function press(key: string) {
  editor!.view.dom.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
  await flushPromises();
}

function rows() {
  return [
    ...document.querySelectorAll<HTMLElement>('[data-re-slash-command-item]'),
  ];
}

function highlighted() {
  return document.querySelector('[data-selected]')?.textContent;
}

async function expectArrowKeysToFollowTheRows() {
  const drawn = rows().map((row) => row.textContent);
  expect(drawn.indexOf('Image')).toBe(drawn.indexOf('Code block') + 1);

  const visited = [highlighted()];
  for (let i = 1; i < drawn.length; i++) {
    await press('ArrowDown');
    visited.push(highlighted());
  }
  expect(visited).toEqual(drawn);
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  editor = undefined;
  vi.mocked(image.command).mockClear();
});

describe('SlashCommandRoot', () => {
  it('moves the highlight down the rows in the order they are drawn', async () => {
    await openMenu({ items });
    await vi.waitFor(() => expect(rows().length).toBeGreaterThan(0));

    await expectArrowKeysToFollowTheRows();
  });

  it('follows the drawn rows with a filterItems that does not sort', async () => {
    await openMenu({ items, filterItems: filterAndRankItems });
    await vi.waitFor(() => expect(rows().length).toBeGreaterThan(0));

    await expectArrowKeysToFollowTheRows();
  });

  it('runs the highlighted item on Enter', async () => {
    await openMenu({ items, filterItems: filterAndRankItems });
    await vi.waitFor(() => expect(rows().length).toBeGreaterThan(0));

    while (highlighted() !== 'Image') {
      await press('ArrowDown');
    }
    await press('Enter');

    expect(image.command).toHaveBeenCalledTimes(1);
  });

  it('gives a custom renderer the items in array order', async () => {
    const children = vi.fn((_props: SlashCommandRenderProps) => null);
    await openMenu({ items }, { default: children });
    await vi.waitFor(() =>
      expect(children.mock.lastCall?.[0].items.length).toBeGreaterThan(0),
    );

    const received = children.mock.lastCall?.[0].items.map(
      (item) => item.title,
    );
    expect(received).toEqual(items.map((item) => item.title));
  });
});
