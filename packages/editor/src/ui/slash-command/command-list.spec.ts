import { mount } from '@vue/test-utils';
import CommandList, { orderItemsByCategory } from './command-list.vue';
import type { SlashCommandItem } from './types';

function makeItem(title: string, category: string): SlashCommandItem {
  return {
    title,
    description: `${title} description`,
    icon: null,
    category,
    command: () => {},
  };
}

const items = [
  makeItem('Text', 'Text'),
  makeItem('Divider', 'Layout'),
  makeItem('Image', 'Media'),
];

function renderList(selectedIndex = 0) {
  const onSelect = vi.fn();
  const wrapper = mount(CommandList, {
    props: { items, onSelect, query: '', selectedIndex },
  });
  return { onSelect, wrapper };
}

describe('CommandList', () => {
  it('renders the categories in display order', () => {
    const { wrapper } = renderList();

    const categories = wrapper.findAll('[data-re-slash-command-category]');
    expect(categories.map((node) => node.text())).toEqual([
      'Text',
      'Media',
      'Layout',
    ]);
  });

  it('selects the clicked item and not the one in its display position', async () => {
    const { onSelect, wrapper } = renderList();

    const image = wrapper
      .findAll('[data-re-slash-command-item]')
      .find((node) => node.text().includes('Image'));
    await image?.trigger('click');

    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it('highlights the item the index points at', () => {
    const { wrapper } = renderList(2);

    expect(wrapper.find('[data-selected]').text()).toContain('Image');
  });
});

describe('orderItemsByCategory', () => {
  it('returns the items in the order they are rendered in', () => {
    expect(orderItemsByCategory(items).map((item) => item.title)).toEqual([
      'Text',
      'Image',
      'Divider',
    ]);
  });

  it('keeps unknown categories after the known ones, in first-seen order', () => {
    const withCustom = [
      makeItem('Poll', 'Interactive'),
      makeItem('Text', 'Text'),
      makeItem('Survey', 'Interactive'),
    ];

    expect(orderItemsByCategory(withCustom).map((item) => item.title)).toEqual([
      'Text',
      'Poll',
      'Survey',
    ]);
  });
});
