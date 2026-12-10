import { defineComponent, type HTMLAttributes } from 'vue';
import { useTailwind } from '../element';
import { h } from '../utils/h';
import { styleToString } from '../utils/style';

export type CodeInlineProps = HTMLAttributes;

export const CodeInline = defineComponent(
  (_props: CodeInlineProps, { attrs, slots }) => {
    const resolveTailwind = useTailwind();

    return () => {
      const { class: _class, style: _style, ...rest } = attrs;
      const { style, class: className } = resolveTailwind(
        attrs.class,
        attrs.style,
      );

      return h(
        'code',
        { ...rest, class: className, style: styleToString(style) },
        slots.default?.(),
      );
    };
  },
  { name: 'CodeInline', inheritAttrs: false },
);
