import { Editor } from '@tiptap/core';
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, shallowRef } from 'vue';
import { provideCurrentEditor } from '../../email-editor/use-current-editor';
import { StarterKit } from '../../extensions';
import { EmailTheming } from '../../plugins';
import { InspectorRoot } from './root';
import InspectorText from './text.vue';

let editor: Editor | null = null;
let element: HTMLElement | null = null;

function createEditor() {
  element = document.createElement('div');
  document.body.append(element);

  editor = new Editor({
    element,
    extensions: [StarterKit.configure(), EmailTheming],
    content: '<p>Hello world</p>',
  });

  return editor;
}

function focusTextSelection(ed: Editor) {
  ed.view.dom.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  ed.commands.setTextSelection({ from: 1, to: 12 });
}

afterEach(() => {
  editor?.destroy();
  editor = null;
  element?.remove();
  element = null;
});

describe('InspectorText mark toggles', () => {
  it('shows an uppercase toggle and reflects the active mark state', async () => {
    const ed = createEditor();

    const EditorHost = defineComponent({
      setup() {
        provideCurrentEditor(shallowRef(ed) as never);
        return () => h(InspectorRoot, null, () => h(InspectorText));
      },
    });
    const wrapper = mount(EditorHost, { attachTo: document.body });

    focusTextSelection(ed);

    await vi.waitFor(() =>
      expect(wrapper.find('[aria-label="Uppercase"]').exists()).toBe(true),
    );
    const toggle = wrapper.get('[aria-label="Uppercase"]');
    expect(toggle.attributes('aria-pressed')).toBe('false');

    ed.chain().focus().toggleUppercase().run();
    await flushPromises();

    await vi.waitFor(() =>
      expect(
        wrapper.get('[aria-label="Uppercase"]').attributes('aria-pressed'),
      ).toBe('true'),
    );

    wrapper.unmount();
  });
});
