import { describe, test, mock, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { logDim, logUsage, logWritten, printError } from './print.ts';
import { stripAnsi } from './stripAnsi.ts';

function captureConsole(t: TestContext) {
  const logs: string[] = [];
  const errors: string[] = [];
  mock.method(console, 'log', (message: string) => {
    logs.push(message);
  });
  mock.method(console, 'error', (message: string) => {
    errors.push(message);
  });
  t.after(() => {
    mock.restoreAll();
  });
  return { logs, errors };
}

describe('logWritten', () => {
  test('should format a written path', (t) => {
    const { logs } = captureConsole(t);
    logWritten('styles/index.css');
    assert.match(stripAnsi(logs[0]), /Wrote styles\/index\.css/);
  });

  test('should format a dry-run path', (t) => {
    const { logs } = captureConsole(t);
    logWritten('styles/index.css', { dryRun: true });
    assert.match(stripAnsi(logs[0]), /Would write styles\/index\.css/);
  });

  test('should support an output label', (t) => {
    const { logs } = captureConsole(t);
    logWritten('dist/out.css', { label: 'output CSS' });
    assert.match(stripAnsi(logs[0]), /Wrote output CSS: dist\/out\.css/);
  });
});

describe('logDim', () => {
  test('should write dimmed text to stdout', (t) => {
    const { logs } = captureConsole(t);
    logDim('No changes.');
    assert.equal(stripAnsi(logs[0]), 'No changes.');
  });
});

describe('logUsage', () => {
  test('should write usage text to stdout', (t) => {
    const { logs } = captureConsole(t);
    logUsage('Usage: argot help\n');
    assert.match(stripAnsi(logs[0]), /Usage: argot help/);
  });
});

describe('printError', () => {
  test('should prefix stderr with argot:', (t) => {
    const { errors } = captureConsole(t);
    printError(new Error('failed'));
    assert.match(stripAnsi(errors[0]), /argot: Error: failed/);
  });
});
