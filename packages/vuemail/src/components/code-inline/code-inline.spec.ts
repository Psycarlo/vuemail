import { h } from 'vue';
import { renderMarkup } from '../utils/render-markup';
import { CodeInline } from './code-inline';

describe('<CodeInline> component', () => {
  it('renders its children once in the HTML', async () => {
    const html = await renderMarkup(h(CodeInline, null, () => '151052'));

    expect(html.match(/151052/g)).toHaveLength(1);
  });

  it('passes props to the code element', async () => {
    const html = await renderMarkup(
      h(
        CodeInline,
        { class: 'token', id: 'code', style: { color: 'red' } },
        () => 'npm install',
      ),
    );

    expect(html).toBe(
      '<code id="code" class="token" style="color:red">npm install</code>',
    );
  });

  it('renders a single code element', async () => {
    const html = await renderMarkup(h(CodeInline, null, () => 'npm install'));

    expect(html).toBe('<code>npm install</code>');
  });
});
