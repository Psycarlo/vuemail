import { pretty } from '@vuemaildev/render';
import plugin from 'tailwindcss/plugin';
import { defineComponent, h } from 'vue';
import { Body } from '../body';
import { Button } from '../button';
import { Column } from '../column';
import { Head } from '../head';
import { Heading } from '../heading';
import { Hr } from '../hr';
import { Html } from '../html';
import { Link } from '../link';
import { Markdown } from '../markdown';
import { Preview } from '../preview';
import { Row } from '../row';
import { Section } from '../section';
import { renderMarkup } from '../utils/render-markup';
import Brand from './fixtures/brand.vue';
import CallToAction from './fixtures/call-to-action.vue';
import Card from './fixtures/card.vue';
import WelcomeEmail from './fixtures/welcome-email.vue';
import { pixelBasedPreset, Tailwind, type TailwindConfig } from './tailwind';

const headMissingError =
  'Tailwind: <head> not found inside <Tailwind>.\nMove <Head /> inside <Tailwind>, or remove these classes that require a <head>:';

const tailwind = (
  children: () => unknown,
  props: Record<string, unknown> = {},
) => h(Tailwind, props, children as () => never);

describe('<Tailwind> component', () => {
  it('renders children with inline Tailwind styles', async () => {
    expect(
      await renderMarkup(tailwind(() => h('div', { class: 'bg-white' }))),
    ).toBe('<div style="background-color:rgb(255,255,255)"></div>');
  });

  it('never writes adjacent closing braces in the <style> so Outlook.com keeps every rule', async () => {
    const html = await renderMarkup(
      tailwind(() =>
        h(Html, null, () => [
          h(Head),
          h(Body, null, () => [
            h(
              'a',
              {
                class: 'hover:underline sm:hover:bg-red-200',
                href: 'https://example.com',
              },
              'link',
            ),
            h('div', { class: 'bg-red-500 sm:bg-green-500' }, 'box'),
            h('div', { class: 'dark:bg-black' }, 'box'),
          ]),
        ]),
      ),
    );
    const style = html.match(/<style>(.*?)<\/style>/)?.[1];

    expect(style).toContain('@media (min-width:40rem)');
    expect(style).toContain('@media (prefers-color-scheme:dark)');
    expect(style).not.toContain('}}');
  });

  it('writes the default color of variant shadows in the <style> as rgb() with commas so Gmail keeps every rule', async () => {
    const html = await renderMarkup(
      tailwind(() =>
        h(Html, null, () => [
          h(Head),
          h(Body, null, () =>
            h('div', { class: 'md:shadow-md md:inset-shadow-sm' }, 'box'),
          ),
        ]),
      ),
    );
    const style = html.match(/<style>(.*?)<\/style>/)?.[1];

    expect(style).toContain('rgb(0,0,0,0.1)');
    expect(style).not.toContain('rgb(0 0 0');
  });

  describe('variants that Tailwind writes as nested CSS', () => {
    async function styleFor(className: string) {
      // The empty config gives these their own Tailwind compiler. Rules that
      // mention the `group` and `peer` classes of the other tests, which the
      // compiler remembers, would show up in the <style> of an element using
      // those classes otherwise.
      const html = await renderMarkup(
        tailwind(
          () =>
            h(Html, null, () => [
              h(Head),
              h(Body, null, () => h('div', { class: className }, 'content')),
            ]),
          { config: {} },
        ),
      );
      return html.match(/<style>(.*?)<\/style>/)?.[1];
    }

    it.each([
      [
        'hover:underline',
        '@media (hover:hover){.hover_underline:hover{text-decoration-line:underline!important} }',
      ],
      [
        'focus:underline',
        '.focus_underline:focus{text-decoration-line:underline!important}',
      ],
      [
        'first:underline',
        '.first_underline:first-child{text-decoration-line:underline!important}',
      ],
      [
        'hover:focus:underline',
        '@media (hover:hover){.hover_focus_underline:hover:focus{text-decoration-line:underline!important} }',
      ],
      [
        'group-hover:underline',
        '@media (hover:hover){:is(:where(.group):hover .group-hover_underline){text-decoration-line:underline!important} }',
      ],
      [
        'peer-hover:underline',
        '@media (hover:hover){:is(:where(.peer):hover~.peer-hover_underline){text-decoration-line:underline!important} }',
      ],
      [
        '[&:hover,&:focus]:underline',
        '.__hover___focus_underline:hover,.__hover___focus_underline:focus{text-decoration-line:underline!important}',
      ],
    ])('flattens %s into a single rule', async (className, expected) => {
      expect(await styleFor(className)).toBe(expected);
    });

    it.each([
      [
        'sm:dark:bg-[#000]',
        '@media (min-width:40rem) and (prefers-color-scheme:dark){.sm_dark_bg-_000{background-color:rgb(0,0,0)!important} }',
      ],
      [
        'sm:max-lg:bg-[#000]',
        '@media (min-width:40rem) and (max-width:64rem){.sm_max-lg_bg-_000{background-color:rgb(0,0,0)!important} }',
      ],
      [
        'sm:hover:bg-[#000]',
        '@media (min-width:40rem) and (hover:hover){.sm_hover_bg-_000:hover{background-color:rgb(0,0,0)!important} }',
      ],
      [
        'dark:hover:bg-[#000]',
        '@media (prefers-color-scheme:dark) and (hover:hover){.dark_hover_bg-_000:hover{background-color:rgb(0,0,0)!important} }',
      ],
      [
        'sm:dark:hover:bg-[#000]',
        '@media (min-width:40rem) and (prefers-color-scheme:dark) and (hover:hover){.sm_dark_hover_bg-_000:hover{background-color:rgb(0,0,0)!important} }',
      ],
      [
        'md:group-hover:underline',
        '@media (min-width:48rem) and (hover:hover){:is(:where(.group):hover .md_group-hover_underline){text-decoration-line:underline!important} }',
      ],
      [
        'sm:print:hidden',
        '@media print and (min-width:40rem){.sm_print_hidden{display:none!important} }',
      ],
      [
        '[@media_only_screen]:dark:bg-[#000]',
        '@media only screen and (prefers-color-scheme:dark){._media_only_screen_dark_bg-_000{background-color:rgb(0,0,0)!important} }',
      ],
    ])(
      'combines the media queries of %s with and',
      async (className, expected) => {
        expect(await styleFor(className)).toBe(expected);
      },
    );

    it.each([
      [
        'not-sm:dark:bg-[#000]',
        '@media not (min-width:40rem){@media (prefers-color-scheme:dark){.not-sm_dark_bg-_000{background-color:rgb(0,0,0)!important} } }',
      ],
      [
        'sm:not-print:hidden',
        '@media (min-width:40rem){@media not print{.sm_not-print_hidden{display:none!important} } }',
      ],
      [
        '[@media_screen]:print:hidden',
        '@media screen{@media print{._media_screen_print_hidden{display:none!important} } }',
      ],
      [
        '[@media(min-width:1px)_or_(max-width:2px)]:dark:bg-[#000]',
        '@media (min-width:1px) or (max-width:2px){@media (prefers-color-scheme:dark){._mediamin-width_1px_or_max-width_2px_dark_bg-_000{background-color:rgb(0,0,0)!important} } }',
      ],
      [
        '[@media(min-width:1px),(max-width:2px)]:dark:bg-[#000]',
        '@media (min-width:1px),(max-width:2px){@media (prefers-color-scheme:dark){._mediamin-width_1px_max-width_2px_dark_bg-_000{background-color:rgb(0,0,0)!important} } }',
      ],
      [
        'sm:supports-[display:grid]:grid',
        '@media (min-width:40rem){@supports (display:grid){.sm_supports-display_grid_grid{display:grid!important} } }',
      ],
    ])(
      'keeps the at-rules of %s separate when "and" would change their meaning',
      async (className, expected) => {
        expect(await styleFor(className)).toBe(expected);
      },
    );

    it.each([
      [
        '@sm:underline',
        '@container (min-width:24rem){._sm_underline{text-decoration-line:underline!important} }',
      ],
      [
        '@sm:hover:underline',
        '@container (min-width:24rem){@media (hover:hover){._sm_hover_underline:hover{text-decoration-line:underline!important} } }',
      ],
      [
        'sm:@md:underline',
        '@media (min-width:40rem){@container (min-width:28rem){.sm__md_underline{text-decoration-line:underline!important} } }',
      ],
      [
        'starting:opacity-0',
        '@starting-style{.starting_opacity-0{opacity:0%!important} }',
      ],
    ])(
      'moves the other at-rules of %s out of the rule',
      async (className, expected) => {
        expect(await styleFor(className)).toBe(expected);
      },
    );

    it.each(['@sm:underline', 'starting:opacity-0'])(
      'does not inline the conditional %s onto the element',
      async (className) => {
        const html = await renderMarkup(
          tailwind(
            () =>
              h(Html, null, () => [
                h(Head),
                h(Body, null, () => h('div', { class: className }, 'content')),
              ]),
            { config: {} },
          ),
        );

        expect(html).not.toMatch(/<div[^>]* style=/);
      },
    );

    it.each([
      [
        '[&_p]:underline',
        '__p_underline',
        '.__p_underline p{text-decoration-line:underline!important}',
      ],
      [
        '[&>p]:underline',
        '_gtp_underline',
        '._gtp_underline>p{text-decoration-line:underline!important}',
      ],
      [
        'aria-hidden:hidden',
        'aria-hidden_hidden',
        '.aria-hidden_hidden[aria-hidden="true"]{display:none!important}',
      ],
      [
        '[&.active]:underline',
        '__active_underline',
        '.__active_underline.active{text-decoration-line:underline!important}',
      ],
      [
        '[&:hover,&:focus]:[&_p]:underline',
        '__hover___focus___p_underline',
        ':is(.__hover___focus___p_underline:hover,.__hover___focus___p_underline:focus) p{text-decoration-line:underline!important}',
      ],
    ])(
      'keeps %s conditional instead of inlining it',
      async (className, sanitizedClassName, expectedStyle) => {
        const html = await renderMarkup(
          tailwind(
            () =>
              h(Html, null, () => [
                h(Head),
                h(Body, null, () => h('div', { class: className }, 'content')),
              ]),
            { config: {} },
          ),
        );

        expect(html).toContain(
          `<div class="${sanitizedClassName}">content</div>`,
        );
        expect(html.match(/<style>(.*?)<\/style>/)?.[1]).toBe(expectedStyle);
      },
    );

    it('inlines the declarations of a custom utility and flattens its nested rules', async () => {
      const html = await renderMarkup(
        tailwind(
          () =>
            h(Html, null, () => [
              h(Head),
              h(Body, null, () => h('div', { class: 'link-swap' }, 'content')),
            ]),
          {
            utility: '.link-swap { color: #f00; &:hover { color: #00f; } }',
          },
        ),
      );

      expect(html).toContain(
        '<div class="link-swap" style="color:rgb(255,0,0)">',
      );
      expect(html.match(/<style>(.*?)<\/style>/)?.[1]).toBe(
        '.link-swap:hover{color:rgb(0,0,255)!important}',
      );
    });

    it('keeps the nested rules of a custom utility out of its inline styles', async () => {
      const html = await renderMarkup(
        tailwind(
          () =>
            h(Html, null, () => [
              h(Head),
              h(Body, null, () => h('div', { class: 'link-swap' }, 'content')),
            ]),
          {
            utility:
              '.link-swap { color: #f00; &.active { color: #00f; } & p { color: #0f0; } }',
          },
        ),
      );

      expect(html).toContain(
        '<div class="link-swap" style="color:rgb(255,0,0)">',
      );
      expect(html.match(/<style>(.*?)<\/style>/)?.[1]).toBe(
        '.link-swap.active{color:rgb(0,0,255)!important}.link-swap p{color:rgb(0,255,0)!important}',
      );
    });
  });

  it("doesn't generate styles from text", async () => {
    expect(
      await renderMarkup(tailwind(() => 'container bg-red-500 bg-blue-300')),
    ).toBe('container bg-red-500 bg-blue-300');
  });

  it('resolves variables nested inside the definitions of other variables', async () => {
    const html = await renderMarkup(
      tailwind(() =>
        h('div', { class: 'shadow-md ring-2' }, 'default shadow color'),
      ),
    );

    expect(html).not.toContain('var(');
    expect(html).toContain('0 4px 6px -1px rgb(0,0,0,0.1)');
    expect(html).toContain('currentcolor');
  });

  it("uses each element's default shadow and ring colors independently", async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h('div', { class: 'shadow-md ring-2' }, 'card'),
        h('div', { class: 'shadow-red-500 ring-blue-500' }, 'button'),
      ]),
    );

    expect(html).not.toContain('var(');
    expect(html).toContain('0 4px 6px -1px rgb(0,0,0,0.1)');
    expect(html).toContain('currentcolor');
  });

  it('preserves local colors without changing a sibling with the same utilities', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h(
          'div',
          { class: 'shadow-md ring-2 shadow-[#ff0000] ring-[#0000ff]' },
          'colored',
        ),
        h('div', { class: 'shadow-md ring-2' }, 'default'),
      ]),
    );
    const [colored, defaultElement] = Array.from(
      html.matchAll(/<div style="([^"]*)">/g),
      (match) => match[1] ?? '',
    );

    expect(html).not.toContain('var(');
    expect(colored).toContain('rgb(255,0,0');
    expect(colored).toContain('rgb(0,0,255');
    expect(defaultElement).toContain('rgb(0,0,0,0.1)');
    expect(defaultElement).toContain('currentcolor');
    expect(defaultElement).not.toContain('rgb(255,0,0');
  });

  it('resolves theme values passed through utility variables', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h(Head),
        h(
          'div',
          { class: 'bg-linear-to-r from-red-500 via-green-500 to-blue-500' },
          'gradient',
        ),
        h(
          'div',
          { class: 'shadow-md shadow-red-500 ring-2 ring-blue-500' },
          'colored',
        ),
        h('div', { class: 'blur-sm translate-x-2' }, 'transformed'),
      ]),
    );
    const [gradient, colored, transformed] = Array.from(
      html.matchAll(/<div[^>]* style="([^"]*)"/g),
      (match) => match[1] ?? '',
    );

    expect(html).not.toContain('var(');
    expect(gradient).toContain(
      'linear-gradient(to right,rgb(251,44,54) 0%,rgb(0,201,80) 50%,rgb(43,127,255) 100%)',
    );
    expect(colored).toContain('rgb(251,44,54');
    expect(colored).toContain('rgb(43,127,255)');
    expect(transformed).toContain('filter:blur(8px)');
    expect(transformed).toContain('translate:0.5rem 0');
  });

  it('uses values that another class on the element defines', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h('p', { class: 'text-shadow-lg text-shadow-red-500' }, 'colored'),
        h('p', { class: 'text-shadow-lg' }, 'default'),
        h('p', { class: 'leading-[24px] text-sm' }, 'leading'),
        h(
          'div',
          { class: 'bg-radial-[at_25%_25%] from-red-500 to-blue-500' },
          'gradient',
        ),
      ]),
    );
    const [colored, defaultShadow, leading, gradient] = [
      ...html.matchAll(/<(?:p|div)[^>]* style="([^"]*)"/g),
    ].map((match) => match[1]);

    expect(html).not.toContain('var(');
    expect(colored).toContain('rgb(251,44,54');
    expect(defaultShadow).toContain('rgb(0,0,0,0.1)');
    expect(defaultShadow).not.toContain('rgb(251,44,54');
    expect(leading).toContain('line-height:24px');
    expect(gradient).toContain(
      'radial-gradient(at 25% 25%,rgb(251,44,54) 0%,rgb(43,127,255) 100%)',
    );
  });

  it('does not depend on classes added by earlier renders', async () => {
    const config: TailwindConfig = { theme: { extend: {} } };
    const defaults = () =>
      tailwind(
        () => [
          h('p', { class: 'text-shadow-lg' }, 'text'),
          h('p', { class: 'text-sm' }, 'leading'),
        ],
        { config },
      );
    const before = await renderMarkup(defaults());
    await renderMarkup(
      tailwind(
        () => [
          h('p', { class: 'text-shadow-lg text-shadow-red-500' }, 'text'),
          h('p', { class: 'leading-[24px] text-sm' }, 'leading'),
        ],
        { config },
      ),
    );

    expect(await renderMarkup(defaults())).toBe(before);
  });

  it('does not use hover shadow colors for the inline default', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h(Head),
        h('div', { class: 'shadow-md hover:shadow-red-500' }, 'card'),
      ]),
    );

    expect(html).not.toContain('var(');
    expect(html).toContain('0 4px 6px -1px rgb(0,0,0,0.1)');
    expect(html).toContain('hover_shadow-red-500');
  });

  it('computes the Outlook fallbacks of <Button> from its Tailwind classes', async () => {
    expect(
      await renderMarkup(
        tailwind(() => [
          h(
            Button,
            {
              class:
                'mt-8 rounded-md bg-blue-600 px-3 py-2 text-gray-200 text-sm',
            },
            () => 'Testing button',
          ),
          'Testing',
        ]),
      ),
    ).toBe(
      '<a style="line-height:1.4285714285714286;text-decoration:none;display:inline-block;max-width:100%;mso-padding-alt:0px;margin-top:2rem;border-radius:0.375rem;background-color:rgb(21,93,252);padding-right:12px;padding-left:12px;padding-bottom:8px;padding-top:8px;color:rgb(229,231,235);font-size:0.875rem" target="_blank"><span><!--[if mso]><i style="mso-font-width:300%;mso-text-raise:12px" hidden>&#8202;&#8202;</i><![endif]--></span><span style="max-width:100%;display:inline-block;line-height:120%;mso-padding-alt:0px;mso-text-raise:6px">Testing button</span><span><!--[if mso]><i style="mso-font-width:300%" hidden>&#8202;&#8202;&#8203;</i><![endif]--></span></a>Testing',
    );
  });

  it('computes the Outlook fallbacks of a <Button> rendered by a component of your own', async () => {
    const html = await renderMarkup(
      tailwind(() => h(CallToAction, null, () => 'Get started')),
    );

    expect(html).toContain(
      'padding-right:12px;padding-left:12px;padding-bottom:8px;padding-top:8px',
    );
    expect(html).toContain('mso-font-width:300%;mso-text-raise:12px');
    expect(html).not.toContain('class=');
  });

  it('inlines the classes of your own components, with the style they give winning', async () => {
    // The same output React Email gives for its "class manipulation done on
    // components" case: the value of `padding` is the style's, in the place
    // of Tailwind's p-4
    expect(await renderMarkup(tailwind(() => h(Card)))).toBe(
      '<div style="padding:4px;color:rgb(81,162,255);background-color:rgb(251,44,54)"></div>',
    );
  });

  it('inlines the classes given to your own components, which Vue passes to their root element', async () => {
    expect(
      await renderMarkup(
        tailwind(() => h(Card, { class: 'mt-2' }, () => 'Hi')),
      ),
    ).toBe(
      '<div style="padding:4px;color:rgb(81,162,255);background-color:rgb(251,44,54);margin-top:0.5rem">Hi</div>',
    );
  });

  it('merges the style of an element over its Tailwind styles like React Email, which can change what wins', async () => {
    // `padding-top` keeps the place of pt-4, before `padding`, which wins
    expect(
      await renderMarkup(
        tailwind(() =>
          h('div', {
            class: 'pt-4',
            style: { padding: '10px', paddingTop: '5px' },
          }),
        ),
      ),
    ).toBe('<div style="padding-top:5px;padding:10px"></div>');
  });

  it('works with components that render multiple root nodes', async () => {
    expect(
      await renderMarkup(
        tailwind(() => [
          h('div', { class: 'mt-[100px] text-[50px] leading-[1]' }, 'Hello'),
          h(Brand),
        ]),
      ),
    ).toBe(
      '<div style="margin-top:100px;font-size:50px;line-height:1">Hello</div><div style="padding:20px"><p style="font-weight:700;font-size:50px">Vuemail</p></div><div style="padding:20px"><p style="font-weight:700;font-size:50px">Vuemail</p></div>',
    );
  });

  it("works properly with 'no-underline'", async () => {
    const html = await renderMarkup(
      h(Html, null, () =>
        h('body', null, [
          tailwind(() =>
            h('p', { class: 'text-[14px] text-black leading-[24px]' }, [
              'or copy and paste this URL into your browser: ',
              h(
                Link,
                {
                  class: 'other text-blue-600 no-underline',
                  href: 'https://vuemail.dev',
                },
                () => 'https://vuemail.dev',
              ),
            ]),
          ),
        ]),
      ),
    );

    expect(html).toBe(
      '<html dir="ltr" lang="en"><head></head><body><p style="font-size:14px;color:rgb(0,0,0);line-height:24px">or copy and paste this URL into your browser: <a href="https://vuemail.dev" class="other" style="color:rgb(21,93,252);text-decoration-line:none" target="_blank">https://vuemail.dev</a></p></body></html>',
    );
  });

  it('works with Heading component', async () => {
    expect(
      await renderMarkup(
        tailwind(() => [
          'Hello',
          h(Heading, null, () => 'My testing heading'),
          'friends',
        ]),
      ),
    ).toBe('Hello<h1>My testing heading</h1>friends');
  });

  it('routes Tailwind padding on <Section> to the inner <td>', async () => {
    const html = await renderMarkup(
      tailwind(() => h(Section, { class: 'bg-white p-4' }, () => 'x')),
    );

    expect(html).toContain('<td style="padding:1rem">');
    expect(html).not.toMatch(/<table[^>]*style="[^"]*padding:1rem/);
  });

  it('routes responsive padding classes on <Section> to the inner <td>', async () => {
    expect(
      await renderMarkup(
        tailwind(() => [
          h(Head),
          h(
            Section,
            { class: 'max-sm:px-5 max-sm:bg-red-500 px-9' },
            () => 'x',
          ),
        ]),
      ),
    ).toBe(
      '<head><meta content="text/html; charset=UTF-8" http-equiv="Content-Type"><meta name="x-apple-disable-message-reformatting"><style>@media (max-width:40rem){.max-sm_bg-red-500{background-color:rgb(251,44,54)!important} }@media (max-width:40rem){.max-sm_px-5{padding-right:1.25rem!important;padding-left:1.25rem!important} }</style></head><table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" class="max-sm_bg-red-500"><tbody><tr><td class="max-sm_px-5" style="padding-right:2.25rem;padding-left:2.25rem">x</td></tr></tbody></table>',
    );
  });

  it('inlines Tailwind classes on <Column> and <Row>', async () => {
    const html = await renderMarkup(
      tailwind(() =>
        h(Row, { class: 'bg-white p-2' }, () =>
          h(Column, { class: 'p-4' }, () => 'x'),
        ),
      ),
    );

    expect(html).toMatch(
      /<table[^>]*role="presentation"[^>]*style="[^"]*padding:0.5rem/,
    );
    expect(html).toMatch(
      /<td data-id="__vuemail-column" style="padding:1rem">/,
    );
  });

  it('uses background image', async () => {
    expect(
      await renderMarkup(
        tailwind(() =>
          h('div', { class: 'bg-[url(https://example.com/image.png)]' }),
        ),
      ),
    ).toBe(
      '<div style="background-image:url(https://example.com/image.png)"></div>',
    );
  });

  it('does not override inline styles with Tailwind styles', async () => {
    expect(
      await renderMarkup(
        tailwind(() =>
          h('div', {
            class: 'bg-black text-[16px]',
            style: { backgroundColor: 'red', fontSize: '12px' },
          }),
        ),
      ),
    ).toBe('<div style="background-color:red;font-size:12px"></div>');
  });

  it('overrides component styles with Tailwind styles', async () => {
    expect(await renderMarkup(tailwind(() => h(Hr, { class: 'w-12' })))).toBe(
      '<hr style="width:3rem;border:none;border-color:transparent;border-top:1px solid #eaeaea">',
    );
  });

  it('works with shadows', async () => {
    expect(
      await renderMarkup(
        tailwind(() =>
          h('div', { class: 'shadow-[#555] shadow' }, 'shadow around here'),
        ),
      ),
    ).toBe(
      '<div style="box-shadow:0 0 rgb(0,0,0,0),0 0 rgb(0,0,0,0),0 0 rgb(0,0,0,0),0 0 rgb(0,0,0,0),0 1px 3px 0 rgb(85,85,85),0 1px 2px -1px rgb(85,85,85)">shadow around here</div>',
    );
  });

  it('inlines colors with an alpha or an opacity as a plain rgb()', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h('div', { class: 'shadow-lg shadow-[#ff000080]' }, 'alpha color'),
        h(
          'div',
          { class: 'shadow-lg/50 shadow-red-500/40' },
          'opacity modifier',
        ),
        h('div', { class: 'bg-[#ff000080]/50' }, 'background'),
        h('div', { class: 'shadow-lg/20' }, 'default color'),
      ]),
    );
    const [alphaColor, opacityModifier, background, defaultColor] = [
      ...html.matchAll(/<div[^>]* style="([^"]*)"/g),
    ].map((match) => match[1]);

    expect(html).not.toContain('color-mix');
    expect(html).not.toContain('oklab');
    expect(alphaColor).toContain('rgb(255,0,0,0.5019607843137255)');
    expect(opacityModifier).toContain('rgb(251,44,54,0.2)');
    expect(background).toBe(
      'background-color:rgb(255,0,0,0.25098039215686274)',
    );
    expect(defaultColor).toContain('rgb(0,0,0,0.2)');
  });

  it('only uses the variables of the classes an element has', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h('div', { class: 'shadow-[#555] shadow' }),
        h('div', { class: 'shadow' }),
      ]),
    );

    expect(html).toContain('rgb(85,85,85)');
    expect(html.split('rgb(85,85,85)')).toHaveLength(3);
  });

  it('works with blocklist', async () => {
    expect(
      await renderMarkup(
        tailwind(
          () => [
            h(Head),
            h(
              'button',
              { type: 'button', class: 'bg-blue-600 md:p-4' },
              'Click me',
            ),
          ],
          { config: { blocklist: ['bg-blue-600'] } satisfies TailwindConfig },
        ),
      ),
    ).toBe(
      '<head><meta content="text/html; charset=UTF-8" http-equiv="Content-Type"><meta name="x-apple-disable-message-reformatting"><style>@media (min-width:48rem){.md_p-4{padding:1rem!important} }</style></head><button type="button" class="bg-blue-600 md_p-4">Click me</button>',
    );
  });

  it('preserves mso styles', async () => {
    const html = await renderMarkup(
      h(Html, null, () =>
        tailwind(() => [
          h(Head),
          h('span', {
            innerHTML:
              '<!--[if mso]><i style="letter-spacing: 10px;mso-font-width:-100%;" hidden>&nbsp;</i><![endif]-->',
          }),
          h('div', {
            class: 'custom-class bg-white sm:bg-red-50 sm:text-sm md:text-lg',
          }),
        ]),
      ),
    );

    expect(html).toContain(
      '<span><!--[if mso]><i style="letter-spacing: 10px;mso-font-width:-100%;" hidden>&nbsp;</i><![endif]--></span>',
    );
    expect(html).toContain(
      '<div class="custom-class sm_bg-red-50 sm_text-sm md_text-lg" style="background-color:rgb(255,255,255)"></div>',
    );
    expect(html).toContain(
      '<style>@media (min-width:40rem){.sm_bg-red-50{background-color:rgb(254,242,242)!important} }@media (min-width:40rem){.sm_text-sm{font-size:0.875rem!important;line-height:1.4285714285714286!important} }@media (min-width:48rem){.md_text-lg{font-size:1.125rem!important;line-height:1.5555555555555556!important} }</style>',
    );
  });

  // See https://github.com/resend/react-email/issues/2388
  it('properly does not inline custom utilities', async () => {
    const html = await renderMarkup(
      tailwind(
        () =>
          h(Html, null, () => [
            h(Head),
            h(Body, { class: 'text-body' }, () => 'this is the body'),
          ]),
        {
          config: {
            plugins: [
              plugin(({ addUtilities }) => {
                addUtilities({
                  '.text-body': {
                    '@apply text-[green] dark:text-[orange]': {},
                  },
                });
              }),
            ],
          } satisfies TailwindConfig,
        },
      ),
    );

    expect(html).toContain(
      '<style>@media (prefers-color-scheme:dark){.text-body{color:orange!important} }</style>',
    );
    expect(html).toContain('<body class="text-body" dir="ltr" lang="en">');
    expect(html).toContain('<td dir="ltr" lang="en" style="color:green">');
  });

  it('keys group rules by the group marker class too, like React Email does with Tailwind >=4.3.3', async () => {
    const html = await renderMarkup(
      h(Html, null, () =>
        tailwind(() => [
          h(Head),
          h('div', { class: 'group' }, [
            h(
              'a',
              { class: 'group-hover:underline', href: 'https://vuemail.dev' },
              'link',
            ),
          ]),
        ]),
      ),
    );

    expect(html).toContain('<div class="group">');
    expect(html).toContain(
      '<a class="group-hover_underline" href="https://vuemail.dev">link</a>',
    );
    // Once for each class the rule is keyed by, as in React Email
    const rule =
      '@media (hover:hover){:is(:where(.group):hover .group-hover_underline){text-decoration-line:underline!important} }';
    const style = html.match(/<style>(.*?)<\/style>/)?.[1];
    expect(style).toBe(`${rule}${rule}`);
  });

  it('sanitizes named group markers the way the rules that refer to them are', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h(Head),
        // Resolved by <Section> before the utility that refers to it renders
        h(Section, { class: 'group/card' }, () =>
          h('p', { class: 'group-hover/card:underline' }, 'x'),
        ),
        h('div', { class: 'group/item' }, [
          h('p', { class: 'group-focus/item:text-red-500' }, 'y'),
        ]),
      ]),
    );

    expect(html).toContain('class="group_card"');
    expect(html).toContain('<div class="group_item">');
    expect(html).toContain(
      ':is(:where(.group_card):hover .group-hover_card_underline)',
    );
    expect(html).toContain(
      ':is(:where(.group_item):focus .group-focus_item_text-red-500)',
    );
    expect(html).not.toContain('group/');
  });

  it('sanitizes a group marker even when an earlier render used it without the utility that refers to it', async () => {
    const markerOnly = await renderMarkup(
      tailwind(() => [h(Head), h('div', { class: 'group/history' }, 'x')]),
    );
    const withUtility = await renderMarkup(
      tailwind(() => [
        h(Head),
        h('div', { class: 'group/history' }, [
          h('p', { class: 'group-hover/history:underline' }, 'y'),
        ]),
      ]),
    );

    expect(markerOnly).toContain('<div class="group/history">');
    expect(withUtility).toContain('<div class="group_history">');
  });

  it('leaves the HTML <Markdown> renders as it is, like React Email does with raw HTML', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h(Head),
        h(
          Markdown,
          { class: 'p-4 sm:p-8' },
          () => 'Some <span class="text-red-500 sm:p-4">html</span>',
        ),
      ]),
    );

    expect(html).toContain(
      '<div class="sm_p-8" data-id="vuemail-markdown" style="padding:1rem">',
    );
    expect(html).toContain('<span class="text-red-500 sm:p-4">html</span>');
    expect(html).not.toContain('sm_p-4');
  });

  it("doesn't require a <head> for classes in the HTML <Markdown> renders", async () => {
    await expect(
      renderMarkup(
        tailwind(() => h(Markdown, () => '<div class="container">cms</div>')),
      ),
    ).resolves.toContain('<div class="container">cms</div>');
  });

  it('puts utilities that style children, like divide-y, space-y-2 and *:p-2, in the <style>', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h(Head),
        h('div', { class: 'divide-y space-y-2 *:p-2' }, [
          h('p', 'a'),
          h('p', 'b'),
        ]),
      ]),
    );

    expect(html).toContain('<div class="divide-y space-y-2 __p-2">');
    const style = html.match(/<style>(.*?)<\/style>/)?.[1] ?? '';
    expect(style).toContain(':where(.divide-y>:not(:last-child)){');
    expect(style).toContain(':where(.space-y-2>:not(:last-child)){');
    expect(style).toContain(':is(.__p-2>*){padding:0.5rem!important}');
  });

  it('recognizes custom responsive screens', async () => {
    const html = await renderMarkup(
      h(Html, null, () =>
        tailwind(
          () => [
            h(Head),
            h('div', { class: 'bg-red-100 xl:bg-green-500' }, 'Test'),
            h('div', { class: '2xl:bg-blue-500' }, 'Test'),
          ],
          {
            config: {
              theme: {
                screens: {
                  sm: { min: '640px' },
                  md: { min: '768px' },
                  lg: { min: '1024px' },
                  xl: { min: '1280px' },
                  '2xl': { min: '1536px' },
                },
              },
            } satisfies TailwindConfig,
          },
        ),
      ),
    );

    expect(html).toContain(
      '<style>@media (min-width:1280px){.xl_bg-green-500{background-color:rgb(0,201,80)!important} }@media (min-width:1536px){.twoxl_bg-blue-500{background-color:rgb(43,127,255)!important} }</style>',
    );
    expect(html).toContain(
      '<div class="xl_bg-green-500" style="background-color:rgb(255,226,226)">Test</div><div class="twoxl_bg-blue-500">Test</div>',
    );
  });

  it('works with calc() with + sign', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h('head'),
        h(
          'div',
          {
            class:
              'max-h-[calc(50px+3rem)] bg-red-100 lg:max-h-[calc(50px+5rem)]',
          },
          [h('div', { class: 'h-[200px]' }, 'something tall')],
        ),
      ]),
    );

    expect(html).toBe(
      '<head><style>@media (min-width:64rem){.lg_max-h-calc50pxplus5rem{max-height:calc(50px + 5rem)!important} }</style></head><div class="lg_max-h-calc50pxplus5rem" style="max-height:calc(50px + 3rem);background-color:rgb(255,226,226)"><div style="height:200px">something tall</div></div>',
    );
  });

  it("only adds the styles a render uses to its <head>, even with what's cached from other renders", async () => {
    const withResponsiveClass = await renderMarkup(
      tailwind(() => [h(Head), h('p', { class: 'text-sm sm:text-lg' }, 'A')]),
    );
    const withoutResponsiveClass = await renderMarkup(
      tailwind(() => [h(Head), h('p', { class: 'text-sm' }, 'B')]),
    );
    const withResponsiveClassAgain = await renderMarkup(
      tailwind(() => [h(Head), h('p', { class: 'text-sm sm:text-lg' }, 'A')]),
    );

    expect(withResponsiveClass).toContain('.sm_text-lg');
    expect(withoutResponsiveClass).not.toContain('sm_text-lg');
    expect(withoutResponsiveClass).toContain('<style></style>');
    expect(withResponsiveClassAgain).toBe(withResponsiveClass);
  });

  it('puts its <style> after the <meta> and <title> elements the <head> starts with, like React Email', async () => {
    const FontStyle = () =>
      h('style', { innerHTML: "* { font-family: 'Inter', Arial; }" });

    const html = await renderMarkup(
      h(Html, () =>
        tailwind(() => [
          h(Head, () => h(FontStyle)),
          h(Body, () => [
            h(Preview, () => 'Hi'),
            h('p', { class: 'text-sm sm:text-lg' }, 'A'),
          ]),
        ]),
      ),
    );

    expect(html.slice(0, html.indexOf('</head>') + 7)).toBe(
      '<html dir="ltr" lang="en"><head><meta content="text/html; charset=UTF-8" http-equiv="Content-Type"><meta name="x-apple-disable-message-reformatting"><title>Hi</title><style>@media (min-width:40rem){.sm_text-lg{font-size:1.125rem!important;line-height:1.5555555555555556!important} }</style><style>* { font-family: \'Inter\', Arial; }</style></head>',
    );
  });

  it('always adds a <style> to the <head>, even an empty one, like React Email', async () => {
    expect(
      await renderMarkup(
        tailwind(() => [h(Head), h('p', { class: 'text-sm' }, 'A')]),
      ),
    ).toBe(
      '<head><meta content="text/html; charset=UTF-8" http-equiv="Content-Type"><meta name="x-apple-disable-message-reformatting"><style></style></head><p style="font-size:0.875rem;line-height:1.4285714285714286">A</p>',
    );
  });

  it('keeps the order Tailwind gives rules, whatever order the classes show up in', async () => {
    const html = await renderMarkup(
      tailwind(() => [
        h(Head),
        h(Section, { class: 'md:p-4' }, () => 'first'),
        h(Section, { class: 'sm:p-2 md:p-4' }, () => 'second'),
      ]),
    );

    const style = html.match(/<style>(.*?)<\/style>/)?.[1] ?? '';
    expect(style.indexOf('.sm_p-2')).toBeGreaterThan(-1);
    expect(style.indexOf('.sm_p-2')).toBeLessThan(style.indexOf('.md_p-4'));
  });

  describe('with non-inlinable styles', () => {
    it('works with <head> elements deep inside of it, including ones rendered by your own components', async () => {
      const MyHead = defineComponent({
        setup:
          (_, { attrs }) =>
          () =>
            h('head', attrs),
      });

      const html = await renderMarkup(
        tailwind(() =>
          h('html', { lang: 'en' }, [
            h(MyHead),
            h('body', null, [
              h('div', {
                class: 'bg-red-200 sm:bg-red-300 md:bg-red-400 lg:bg-red-500',
              }),
            ]),
          ]),
        ),
      );

      expect(html).toBe(
        '<html lang="en"><head><style>@media (min-width:40rem){.sm_bg-red-300{background-color:rgb(255,162,162)!important} }@media (min-width:48rem){.md_bg-red-400{background-color:rgb(255,100,103)!important} }@media (min-width:64rem){.lg_bg-red-500{background-color:rgb(251,44,54)!important} }</style></head><body><div class="sm_bg-red-300 md_bg-red-400 lg_bg-red-500" style="background-color:rgb(255,201,201)"></div></body></html>',
      );
    });

    it('handles non-inlinable styles in custom utilities', async () => {
      const html = await renderMarkup(
        h('html', { lang: 'en' }, [
          tailwind(
            () => [
              h('head'),
              h('body', null, [h('div', { class: 'text-body' })]),
            ],
            {
              config: {
                plugins: [
                  plugin(({ addUtilities }) => {
                    addUtilities({
                      '.text-body': {
                        '@apply text-[green] sm:text-[darkgreen]': {},
                      },
                    });
                  }),
                ],
              } satisfies TailwindConfig,
            },
          ),
        ]),
      );

      expect(html).toBe(
        '<html lang="en"><head><style>@media (min-width:40rem){.text-body{color:darkgreen!important} }</style></head><body><div class="text-body" style="color:green"></div></body></html>',
      );
    });

    it('adds css to <head/> and keep class names', async () => {
      const html = await renderMarkup(
        h('html', { lang: 'en' }, [
          tailwind(() => [
            h('head'),
            h('body', null, [
              h('div', {
                class:
                  'bg-red-200 hover:bg-red-600 focus:bg-red-700 sm:bg-red-300 sm:hover:bg-red-200 md:bg-red-400 lg:bg-red-500',
              }),
            ]),
          ]),
        ]),
      );

      expect(html).toContain(
        '<div class="hover_bg-red-600 focus_bg-red-700 sm_bg-red-300 sm_hover_bg-red-200 md_bg-red-400 lg_bg-red-500" style="background-color:rgb(255,201,201)"></div>',
      );
      const style = html.match(/<style>(.*?)<\/style>/)?.[1] ?? '';
      expect(style).toContain('.hover_bg-red-600:hover');
      expect(style).toContain('.focus_bg-red-700:focus');
      expect(style).toContain(
        '@media (min-width:64rem){.lg_bg-red-500{background-color:rgb(251,44,54)!important} }',
      );
      expect(style).not.toMatch(/@media \(width/);
    });

    it('throws when there is no <head> and classes deep inside of components need it', async () => {
      const Component1 = defineComponent({
        setup:
          (_, { slots }) =>
          () =>
            h('div', { class: 'h-30 w-40 sm:h-10 sm:w-10' }, slots.default?.()),
      });
      const Component2 = defineComponent({
        setup:
          (_, { slots }) =>
          () =>
            h(
              'div',
              null,
              h(Component1, null, () => slots.default?.()),
            ),
      });

      await expect(
        renderMarkup(
          tailwind(() =>
            h('div', { class: 'bg-red-300' }, [
              h(Component2, { class: 'random-classname w-full' }, () =>
                h('div', { class: 'w-50' }, 'Testing'),
              ),
            ]),
          ),
        ),
      ).rejects.toThrow(`${headMissingError} sm:h-10 sm:w-10.`);
    });

    it('throws a clear error when <Head> is outside <Tailwind> and dark: classes are used', async () => {
      await expect(
        renderMarkup(
          h(Html, null, () => [
            h(Head),
            tailwind(() =>
              h(
                Body,
                { class: 'dark:bg-white dark:text-gray-100' },
                () => 'this is the body',
              ),
            ),
          ]),
        ),
      ).rejects.toThrow(
        `${headMissingError} dark:bg-white dark:text-gray-100.`,
      );
    });

    it('persists existing <head/> elements', async () => {
      const html = await renderMarkup(
        h('html', { lang: 'en' }, [
          tailwind(() => [
            h('head', null, [h('style'), h('link')]),
            h('body', null, [h('div', { class: 'bg-red-200 sm:bg-red-500' })]),
          ]),
        ]),
      );

      expect(html).toBe(
        '<html lang="en"><head><style>@media (min-width:40rem){.sm_bg-red-500{background-color:rgb(251,44,54)!important} }</style><style></style><link></head><body><div class="sm_bg-red-500" style="background-color:rgb(255,201,201)"></div></body></html>',
      );
    });
  });

  describe('with an email written as a single file component', () => {
    it('inlines everything, including what its own components render', async () => {
      const html = await pretty(
        await renderMarkup(
          h(WelcomeEmail, { name: 'Ana', steps: ['Sign up', 'Say hi'] }),
        ),
      );

      expect(html).toMatchInlineSnapshot(`
        "<html dir="ltr" lang="en">
          <head>
            <meta content="text/html; charset=UTF-8" http-equiv="Content-Type" />
            <meta name="x-apple-disable-message-reformatting" />
            <title>Welcome, Ana</title>
            <style>
              @media (min-width:40rem){.sm_px-10{padding-right:2.5rem!important;padding-left:2.5rem!important} }
            </style>
          </head>
          <body dir="ltr" lang="en" style="background-color:rgb(255,255,255)">
            <div
              data-skip-in-text="true"
              style="display:none;overflow:hidden;line-height:1px;opacity:0;max-height:0;max-width:0">
              Welcome, Ana
              <div>
                 ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿ ‌​‍﻿
              </div>
            </div>
            <table
              border="0"
              width="100%"
              cellpadding="0"
              cellspacing="0"
              role="presentation"
              align="center">
              <tbody>
                <tr>
                  <td
                    dir="ltr"
                    lang="en"
                    style='background-color:rgb(255,255,255);font-family:ui-sans-serif,system-ui,sans-serif,"Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol","Noto Color Emoji"'>
                    <table
                      align="center"
                      width="100%"
                      border="0"
                      cellpadding="0"
                      cellspacing="0"
                      role="presentation"
                      style="max-width:37.5em;margin-right:auto;margin-left:auto">
                      <tbody>
                        <tr style="width:100%">
                          <td
                            class="sm_px-10"
                            style="padding-right:1.25rem;padding-left:1.25rem">
                            <p
                              style="font-size:1.125rem;line-height:1.5555555555555556;color:rgb(16,24,40);margin-top:16px;margin-bottom:16px">
                              Hi Ana,
                            </p>
                            <table
                              align="center"
                              width="100%"
                              border="0"
                              cellpadding="0"
                              cellspacing="0"
                              role="presentation">
                              <tbody>
                                <tr>
                                  <td style="padding-bottom:1rem;padding-top:1rem">
                                    <p
                                      style="margin:0px;font-size:0.875rem;line-height:1.4285714285714286">
                                      Sign up
                                    </p>
                                    <p
                                      style="margin:0px;font-size:0.875rem;line-height:1.4285714285714286">
                                      Say hi
                                    </p>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                            <div
                              style="padding:4px;color:rgb(81,162,255);background-color:rgb(251,44,54);margin-top:0.5rem">
                              Nested component
                            </div>
                            <a
                              href="https://vuemail.dev"
                              style="line-height:1.4285714285714286;text-decoration:none;display:inline-block;max-width:100%;mso-padding-alt:0px;border-radius:0.375rem;background-color:rgb(21,93,252);padding-right:12px;padding-left:12px;padding-bottom:8px;padding-top:8px;font-size:0.875rem;color:rgb(229,231,235)"
                              target="_blank"
                              ><span
                                ><!--[if mso]><i style="mso-font-width:300%;mso-text-raise:12px" hidden>&#8202;&#8202;</i><![endif]--></span
                              ><span
                                style="max-width:100%;display:inline-block;line-height:120%;mso-padding-alt:0px;mso-text-raise:6px"
                                >Get started</span
                              ><span
                                ><!--[if mso]><i style="mso-font-width:300%" hidden>&#8202;&#8202;&#8203;</i><![endif]--></span
                              ></a
                            >
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </body>
        </html>
        "
      `);
    });
  });

  describe('with custom theme config', () => {
    it('supports custom colors', async () => {
      expect(
        await renderMarkup(
          tailwind(() => h('div', { class: 'bg-custom text-custom' }), {
            config: {
              theme: { extend: { colors: { custom: '#1fb6ff' } } },
            } satisfies TailwindConfig,
          }),
        ),
      ).toBe(
        '<div style="background-color:rgb(31,182,255);color:rgb(31,182,255)"></div>',
      );
    });

    it('merges declarations from a preset and a child override for the same class', async () => {
      const base: TailwindConfig = {
        plugins: [
          plugin(({ addComponents }) => {
            addComponents({ '.box': { '@apply rounded-lg bg-white p-4': {} } });
          }),
        ],
      };
      const config: TailwindConfig = {
        presets: [base],
        plugins: [
          plugin(({ addComponents }) => {
            addComponents({ '.box': { '@apply bg-red-500': {} } });
          }),
        ],
      };

      expect(
        await renderMarkup(
          tailwind(() => h('div', { class: 'box' }, 'hi'), { config }),
        ),
      ).toBe(
        '<div style="border-radius:0.5rem;background-color:rgb(251,44,54);padding:1rem">hi</div>',
      );
    });
  });

  it('rejects with the error from Tailwind when its configuration is invalid', async () => {
    await expect(
      renderMarkup(
        tailwind(() => h('div', { class: 'bg-white' }), {
          utility: '@utility content-auto { content-visibility: auto; }',
        }),
      ),
    ).rejects.toThrow('`@utility` cannot be nested.');
  });

  describe('with css configuration', () => {
    it.each([
      '--color-brand: blue;',
      '--color-brand: blue !important; --color-brand: green;',
    ])(
      'uses a custom utility local theme override: %s',
      async (declarations) => {
        const html = await renderMarkup(
          tailwind(
            () => [
              h('div', { id: 'theme-default', class: 'bg-brand' }, 'default'),
              h('div', { id: 'local-override', class: 'card' }, 'overridden'),
            ],
            {
              theme: '@theme { --color-brand: red; }',
              utility: `.card { ${declarations} color: var(--color-brand); }`,
            },
          ),
        );

        expect(html).toContain(
          '<div id="theme-default" style="background-color:red">',
        );
        expect(html).toContain('<div id="local-override" style="color:blue">');
      },
    );

    it('supports a custom theme', async () => {
      expect(
        await renderMarkup(
          tailwind(() => h('div', { class: 'bg-brand font-display' }), {
            theme:
              '@theme { --color-brand: #00dc82; --font-display: "Satoshi", sans-serif; }',
          }),
        ),
      ).toBe(
        '<div style="background-color:rgb(0,220,130);font-family:&quot;Satoshi&quot;,sans-serif"></div>',
      );
    });

    it('supports custom utilities', async () => {
      expect(
        await renderMarkup(
          tailwind(() => h('div', { class: 'custom-shadow' }), {
            utility:
              '.custom-shadow { box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); border-radius: 8px; }',
          }),
        ),
      ).toBe(
        '<div style="box-shadow:0 4px 6px rgb(0,0,0,0.1);border-radius:8px"></div>',
      );
    });
  });

  describe('with pixelBasedPreset', () => {
    const styleFor = async (className: string) => {
      const html = await renderMarkup(
        tailwind(() => h('div', { class: className }), {
          config: { presets: [pixelBasedPreset] },
        }),
      );
      return html.match(/style="([^"]*)"/)?.[1];
    };

    it.each([
      ['rounded', 'border-radius:4px'],
      ['rounded-sm', 'border-radius:4px'],
      ['rounded-md', 'border-radius:6px'],
      ['rounded-lg', 'border-radius:8px'],
      ['rounded-4xl', 'border-radius:32px'],
      ['max-w-md', 'max-width:448px'],
      ['max-w-7xl', 'max-width:1280px'],
    ])('converts %s to pixels', async (className, expected) => {
      expect(await styleFor(className)).toBe(expected);
    });

    it('does not leave rem in the radius or max-width scales', async () => {
      const classes = [
        ...['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'].map(
          (size) => `rounded-${size}`,
        ),
        ...[
          '3xs',
          '2xs',
          'xs',
          'sm',
          'md',
          'lg',
          'xl',
          '2xl',
          '3xl',
          '4xl',
          '5xl',
          '6xl',
          '7xl',
        ].map((size) => `max-w-${size}`),
      ];
      for (const className of classes) {
        expect(await styleFor(className), className).not.toContain('rem');
      }
    });
  });
});
