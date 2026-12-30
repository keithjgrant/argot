const functionNamePattern = /^[a-zA-Z-]+\(/;

export function parseFunction(value: string): [string, string[]] | [] {
  const match = functionNamePattern.exec(value);
  if (!match || value.slice(-1) !== ')') {
    return [];
  }

  const funcName = match[0].slice(0, -1);
  const params = parseParams(value.slice(match[0].length, -1)) || [];
  return [funcName, params];
}

// splits comma-separated list of strings, ignoring commas in parens
export function parseParams(str: string): string[] | undefined {
  let rest = str;
  const values: string[] = [];
  while (rest.length > 0) {
    const [value, remainder] = parseNextParam(rest);
    values.push(value.trim());
    rest = remainder.trim();
  }

  return values;
}

// strips off next string from comma-separated list
function parseNextParam(str: string): [string, string] {
  let depth = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]!;
    if (ch === '(') {
      depth++;
    } else if (ch === ')') {
      depth--;
    }

    if (ch === ',' && depth === 0) {
      return [str.slice(0, i), str.slice(i + 1)];
    }
  }

  return [str, ''];
}
