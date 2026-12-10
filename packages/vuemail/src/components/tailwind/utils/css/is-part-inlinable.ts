import { type CssNode, find } from 'css-tree';

export function isPartInlinable(part: CssNode): boolean {
  const hasAtRuleInside = find(part, (node) => node.type === 'Atrule') !== null;

  const hasPseudoSelector =
    find(
      part,
      (node) =>
        node.type === 'PseudoClassSelector' ||
        node.type === 'PseudoElementSelector',
    ) !== null;

  // A nested rule, like `&.active`, only applies in its own context
  const hasNestedRule = find(part, (node) => node.type === 'Rule') !== null;

  return !hasAtRuleInside && !hasPseudoSelector && !hasNestedRule;
}
