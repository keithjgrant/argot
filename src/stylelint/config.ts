import type { Config } from 'stylelint';
import { colorContrast, propertyName, propertyUsage } from './index.ts';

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
  plugins: [colorContrast, propertyName, propertyUsage],
  rules: {
    'argot/color-contrast': true,
    'argot/property-name': true,
    'argot/property-usage': true,
  },
} satisfies Config;
