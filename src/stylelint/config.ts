import type { Config } from 'stylelint';
import { colorContrast, propertyName } from './index.ts';

/**
 * Shareable Stylelint config for Argot token usage.
 *
 * @example
 * // stylelint.config.js
 * export default {
 *   extends: ['argot-css/stylelint/config'],
 * };
 */
export default {
  plugins: [colorContrast, propertyName],
  rules: {
    'argot/color-contrast': true,
    'argot/property-name': true,
  },
} satisfies Config;
