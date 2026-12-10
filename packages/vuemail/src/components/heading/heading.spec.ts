import { h } from 'vue';
import { renderMarkup } from '../utils/render-markup';
import { Heading } from './heading';

describe('<Heading> component', () => {
  it('renders children correctly', async () => {
    const html = await renderMarkup(h(Heading, null, () => 'Test message'));
    expect(html).toBe('<h1>Test message</h1>');
  });

  it('passes style and other props correctly', async () => {
    const html = await renderMarkup(
      h(
        Heading,
        { 'data-testid': 'heading-test', style: { backgroundColor: 'red' } },
        () => 'Test',
      ),
    );
    expect(html).toContain('background-color:red');
    expect(html).toContain('data-testid="heading-test"');
  });

  it('renders the level and margins it is given', async () => {
    expect(
      await renderMarkup(h(Heading, { as: 'h2', mx: 4 }, () => 'Lorem ipsum')),
    ).toBe('<h2 style="margin-left:4px;margin-right:4px">Lorem ipsum</h2>');
  });

  it('lets the style override the margin props', async () => {
    expect(
      await renderMarkup(
        h(Heading, { as: 'h3', m: 8, style: { marginTop: 0 } }, () => 'Title'),
      ),
    ).toBe('<h3 style="margin:8px;margin-top:0">Title</h3>');
  });

  it.each([
    [{ mt: '1.5rem' }, 'margin-top:1.5rem'],
    [{ mb: '10px' }, 'margin-bottom:10px'],
    [{ m: 'auto' }, 'margin:auto'],
    [{ m: '0 auto' }, 'margin:0px auto'],
    [{ m: '0 10' }, 'margin:0px 10px'],
    [{ m: '10 1.5rem auto' }, 'margin:10px 1.5rem auto'],
  ])('renders the margin shortcut %o as %s', async (margin, expectedStyle) => {
    const html = await renderMarkup(h(Heading, margin, () => 'Hello'));
    expect(html).toContain(`style="${expectedStyle}"`);
  });

  it('drops multiple values on single-side margin shortcuts', async () => {
    const html = await renderMarkup(
      h(Heading, { mx: '0 auto' }, () => 'Hello'),
    );
    expect(html).toContain('<h1>Hello</h1>');
  });
});
