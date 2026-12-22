import { describe } from 'node:test';
import { testRule } from 'stylelint-test-rule-node';
import plugin, { ruleName } from './colorContrast.ts';

describe('colorContrast lint rule', () => {
  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    accept: [
      {
        description: 'should accept non-token color declarations',
        code: 'a { color: red }',
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    accept: [
      {
        description: 'should ignore a token whose pair is not declared',
        code: ':root { --blue-1: #111111; --text-primary: var(--blue-1); }',
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    accept: [
      {
        description: 'should ignore tokens with strong contrast',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-16: #000000;
            --text-primary: var(--gray-1);
            --bg-main: var(--gray-16);
          }
        `,
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    reject: [
      {
        description:
          'should report contrast on both declarations when the bg is declared later',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-16: #eeeeee;
            --text-primary: var(--gray-1);
            --bg-main: var(--gray-16);
          }
        `,
        warnings: [
          {
            message:
              '"--text-primary" and "--bg-main" have an insufficient contrast ratio of 1.16:1 (goal: 7:1) (argot/color-contrast)',
            line: 5,
            column: 13,
          },
          {
            message:
              '"--bg-main" and "--text-primary" have an insufficient contrast ratio of 1.16:1 (goal: 7:1) (argot/color-contrast)',
            line: 6,
            column: 13,
          },
        ],
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    reject: [
      {
        description:
          'should report contrast on both declarations when the bg is declared first',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-2: #eeeeee;
            --bg-main: var(--gray-2);
            --text-primary: var(--gray-1);
          }
        `,
        warnings: [
          {
            message:
              '"--bg-main" and "--text-primary" have an insufficient contrast ratio of 1.16:1 (goal: 7:1) (argot/color-contrast)',
            line: 5,
            column: 13,
          },
          {
            message:
              '"--text-primary" and "--bg-main" have an insufficient contrast ratio of 1.16:1 (goal: 7:1) (argot/color-contrast)',
            line: 6,
            column: 13,
          },
        ],
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    reject: [
      {
        description:
          'should report text-primary when contrast passes AA but not AAA',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-10: #6e6e6e;
            --text-primary: var(--gray-1);
            --bg-main: var(--gray-10);
          }
        `,
        warnings: [
          {
            message:
              '"--text-primary" and "--bg-main" have an insufficient contrast ratio of 5.10:1 (goal: 7:1) (argot/color-contrast)',
            line: 5,
            column: 13,
          },
          {
            message:
              '"--bg-main" and "--text-primary" have an insufficient contrast ratio of 5.10:1 (goal: 7:1) (argot/color-contrast)',
            line: 6,
            column: 13,
          },
        ],
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    accept: [
      {
        description: 'should accept text-primary at the AAA threshold',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-11: #595959;
            --text-primary: var(--gray-1);
            --bg-main: var(--gray-11);
          }
        `,
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    accept: [
      {
        description:
          'should accept text-subtle when contrast meets the AA threshold',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-10: #6e6e6e;
            --text-subtle: var(--gray-1);
            --bg-main: var(--gray-10);
          }
        `,
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    reject: [
      {
        description: 'should report text-subtle at the AA threshold',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-16: #eeeeee;
            --text-subtle: var(--gray-1);
            --bg-main: var(--gray-16);
          }
        `,
        warnings: [
          {
            message:
              '"--text-subtle" and "--bg-main" have an insufficient contrast ratio of 1.16:1 (goal: 4.5:1) (argot/color-contrast)',
            line: 5,
            column: 13,
          },
          {
            message:
              '"--bg-main" and "--text-subtle" have an insufficient contrast ratio of 1.16:1 (goal: 4.5:1) (argot/color-contrast)',
            line: 6,
            column: 13,
          },
        ],
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    accept: [
      {
        description: 'should accept icon-primary at the UI contrast threshold',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-12: #898989;
            --icon-primary: var(--gray-12);
            --bg-main: var(--gray-1);
          }
        `,
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    reject: [
      {
        description: 'should report icon-primary at the UI contrast threshold',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-13: #aaaaaa;
            --icon-primary: var(--gray-13);
            --bg-main: var(--gray-1);
          }
        `,
        warnings: [
          {
            message:
              '"--icon-primary" and "--bg-main" have an insufficient contrast ratio of 2.32:1 (goal: 3:1) (argot/color-contrast)',
            line: 5,
            column: 13,
          },
          {
            message:
              '"--bg-main" and "--icon-primary" have an insufficient contrast ratio of 2.32:1 (goal: 3:1) (argot/color-contrast)',
            line: 6,
            column: 13,
          },
        ],
      },
    ],
  });

  testRule({
    plugins: [plugin],
    ruleName,
    config: true,
    reject: [
      {
        description: 'should report contrast when light mode contrast is low',
        code: `
          :root {
            --gray-1: #ffffff;
            --gray-2: #eeeeee;
            --gray-16: #111111;
            --bg-main: light-dark(var(--gray-1), var(--gray-16));
            --text-primary: light-dark(var(--gray-2), var(--gray-2));
          }
        `,
        warnings: [
          {
            message:
              '"--bg-main" and "--text-primary" have an insufficient light color scheme contrast ratio of 1.16:1 (goal: 7:1) (argot/color-contrast)',
            line: 6,
            column: 13,
          },
          {
            message:
              '"--text-primary" and "--bg-main" have an insufficient light color scheme contrast ratio of 1.16:1 (goal: 7:1) (argot/color-contrast)',
            line: 7,
            column: 13,
          },
        ],
      },
    ],
  });
});
