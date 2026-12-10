import { render } from '@vuemaildev/vuemail';
import { h, type VNodeChild } from 'vue';
import { DEFAULT_STYLES } from '../utils/default-styles';
import { Button } from './button';

const buttonStyle = { ...DEFAULT_STYLES.reset, ...DEFAULT_STYLES.button };

function renderToHtml(content: () => VNodeChild) {
  return render(h({ render: content }), { pretty: true });
}

describe('EditorButton Node', () => {
  it('renders Vuemail properly', async () => {
    const renderToVueEmail = Button.config.renderToVueEmail;
    expect(renderToVueEmail).toBeDefined();
    expect(
      await renderToHtml(() =>
        renderToVueEmail({
          node: {
            type: 'button',
            attrs: {
              class: 'button',
              href: 'https://example.com',
              alignment: 'center',
            },
          },
          style: buttonStyle,
          extension: Button,
          children: 'Click me',
        }),
      ),
    ).toMatchSnapshot();
  });
});

describe('EditorButton Node in Apple Mail dark mode', () => {
  it('serializes a pure black background as #010101 and pins a light label', async () => {
    const renderToVueEmail = Button.config.renderToVueEmail;
    const html = await renderToHtml(() =>
      renderToVueEmail({
        node: {
          type: 'button',
          attrs: {
            href: 'https://example.com',
            style: 'background-color: #000000; color: #ffffff',
          },
        },
        style: buttonStyle,
        extension: Button,
        children: 'Click me',
      }),
    );

    expect(html).toContain('background-color:#010101');
    expect(html).toContain('-webkit-text-fill-color:#ffffff');
  });
});
