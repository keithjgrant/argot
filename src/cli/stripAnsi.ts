/** Remove ANSI SGR sequences so CLI assertions work with or without ANSI color. */
function stripAnsi(text: string): string {
  /* eslint-disable-next-line no-control-regex */
  return text.replace(/\u001B\[[0-9;]*m/g, '');
}

export { stripAnsi };
