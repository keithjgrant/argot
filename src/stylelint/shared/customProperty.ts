import type { ChildNode, Declaration } from 'postcss';

export function isCustomPropertyDeclaration(
  rule: ChildNode,
): rule is Declaration {
  return rule.type === 'decl' && rule.prop.startsWith('--');
}
