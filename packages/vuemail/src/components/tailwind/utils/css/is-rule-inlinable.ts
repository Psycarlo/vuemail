import { find, type Rule } from 'css-tree';

/**
 * Whether the selector is just `.class`. Anything else, like `.class p`,
 * `.class>p`, `.class.active` or `.class[aria-hidden="true"]`, only applies in
 * some context, so it can't be inlined onto every element with the class.
 */
export function isSingleClassSelector(rule: Rule): boolean {
  if (rule.prelude.type !== 'SelectorList') return false;
  const [selector, ...others] = rule.prelude.children.toArray();
  return (
    others.length === 0 &&
    selector?.type === 'Selector' &&
    selector.children.size === 1 &&
    selector.children.first?.type === 'ClassSelector'
  );
}

export function isRuleInlinable(rule: Rule): boolean {
  const hasAtRuleInside = find(rule, (node) => node.type === 'Atrule') !== null;

  const hasPseudoSelector =
    find(
      rule,
      (node) =>
        node.type === 'PseudoClassSelector' ||
        node.type === 'PseudoElementSelector',
    ) !== null;

  const hasNestedRule =
    find(rule.block, (node) => node.type === 'Rule') !== null;

  return (
    !hasAtRuleInside &&
    !hasPseudoSelector &&
    !hasNestedRule &&
    isSingleClassSelector(rule)
  );
}
