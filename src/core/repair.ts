export type RepairKind = 'comments' | 'single-quotes' | 'unquoted-keys' | 'trailing-commas';

export interface RepairResult {
  readonly text: string;
  readonly applied: readonly RepairKind[];
}

function stripComments(input: string): { text: string; changed: boolean } {
  const output: string[] = [];
  let index = 0;
  let changed = false;
  let quote: '"' | "'" | null = null;

  while (index < input.length) {
    const char = input.charAt(index);

    if (quote) {
      output.push(char);
      if (char === '\\') {
        const next = input.charAt(index + 1);
        if (next !== '') output.push(next);
        index += 2;
        continue;
      }
      if (char === quote) quote = null;
      index += 1;
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      output.push(char);
      index += 1;
      continue;
    }

    if (char === '/' && input.charAt(index + 1) === '/') {
      changed = true;
      index += 2;
      while (index < input.length && input.charAt(index) !== '\n' && input.charAt(index) !== '\r') {
        index += 1;
      }
      continue;
    }

    if (char === '/' && input.charAt(index + 1) === '*') {
      changed = true;
      index += 2;
      while (index < input.length && !(input.charAt(index) === '*' && input.charAt(index + 1) === '/')) {
        index += 1;
      }
      if (index < input.length) index += 2;
      continue;
    }

    output.push(char);
    index += 1;
  }

  return { text: output.join(''), changed };
}

function convertSingleQuotes(input: string): { text: string; changed: boolean } {
  const output: string[] = [];
  let index = 0;
  let changed = false;

  while (index < input.length) {
    const char = input.charAt(index);

    if (char === '"') {
      const start = index;
      index += 1;
      while (index < input.length) {
        const current = input.charAt(index);
        if (current === '\\') {
          index += 2;
          continue;
        }
        index += 1;
        if (current === '"') break;
      }
      output.push(input.slice(start, index));
      continue;
    }

    if (char !== "'") {
      output.push(char);
      index += 1;
      continue;
    }

    let cursor = index + 1;
    let closed = false;
    let value = '';
    while (cursor < input.length) {
      const current = input.charAt(cursor);
      if (current === '\\') {
        const next = input.charAt(cursor + 1);
        if (next === '') {
          value += '\\';
          cursor += 1;
          continue;
        }
        if (next === "'") {
          value += "'";
        } else if (next === '"') {
          value += '\\"';
        } else {
          value += `\\${next}`;
        }
        cursor += 2;
        continue;
      }
      if (current === "'") {
        closed = true;
        cursor += 1;
        break;
      }
      if (current === '"') {
        value += '\\"';
        cursor += 1;
        continue;
      }
      if (current === '\n') {
        value += '\\n';
        cursor += 1;
        continue;
      }
      if (current === '\r') {
        value += '\\r';
        cursor += 1;
        continue;
      }
      if (current === '\t') {
        value += '\\t';
        cursor += 1;
        continue;
      }
      if (current.charCodeAt(0) < 0x20) {
        value += `\\u${current.charCodeAt(0).toString(16).padStart(4, '0')}`;
        cursor += 1;
        continue;
      }
      value += current;
      cursor += 1;
    }

    if (!closed) {
      output.push(input.slice(index));
      break;
    }

    output.push('"', value, '"');
    changed = true;
    index = cursor;
  }

  return { text: output.join(''), changed };
}

function quoteBareKeys(input: string): { text: string; changed: boolean } {
  const output: string[] = [];
  let index = 0;
  let changed = false;
  let previousSignificant = '';
  const identifier = /^[A-Za-z_$][A-Za-z0-9_$]*/;

  const skipWhitespace = (from: number): number => {
    let cursor = from;
    while (cursor < input.length && /\s/.test(input.charAt(cursor))) cursor += 1;
    return cursor;
  };

  while (index < input.length) {
    const char = input.charAt(index);

    if (char === '"') {
      const start = index;
      index += 1;
      while (index < input.length) {
        const current = input.charAt(index);
        if (current === '\\') {
          index += 2;
          continue;
        }
        index += 1;
        if (current === '"') break;
      }
      output.push(input.slice(start, index));
      previousSignificant = '"';
      continue;
    }

    if ((previousSignificant === '{' || previousSignificant === ',') && identifier.test(input.slice(index))) {
      const match = identifier.exec(input.slice(index));
      const name = match?.[0] ?? '';
      const after = skipWhitespace(index + name.length);
      if (name.length > 0 && input.charAt(after) === ':') {
        output.push('"', name, '"');
        index += name.length;
        changed = true;
        previousSignificant = '"';
        continue;
      }
    }

    output.push(char);
    if (!/\s/.test(char)) previousSignificant = char;
    index += 1;
  }

  return { text: output.join(''), changed };
}

function removeTrailingCommas(input: string): { text: string; changed: boolean } {
  const output: string[] = [];
  let index = 0;
  let changed = false;

  const skipWhitespace = (from: number): number => {
    let cursor = from;
    while (cursor < input.length && /\s/.test(input.charAt(cursor))) cursor += 1;
    return cursor;
  };

  while (index < input.length) {
    const char = input.charAt(index);

    if (char === '"') {
      const start = index;
      index += 1;
      while (index < input.length) {
        const current = input.charAt(index);
        if (current === '\\') {
          index += 2;
          continue;
        }
        index += 1;
        if (current === '"') break;
      }
      output.push(input.slice(start, index));
      continue;
    }

    if (char === ',') {
      const next = skipWhitespace(index + 1);
      const following = input.charAt(next);
      if (following === '}' || following === ']') {
        changed = true;
        index += 1;
        continue;
      }
    }

    output.push(char);
    index += 1;
  }

  return { text: output.join(''), changed };
}

export function repairText(input: string): RepairResult {
  const applied: RepairKind[] = [];
  let text = input;

  const comments = stripComments(text);
  if (comments.changed) {
    applied.push('comments');
    text = comments.text;
  }

  const quotes = convertSingleQuotes(text);
  if (quotes.changed) {
    applied.push('single-quotes');
    text = quotes.text;
  }

  const keys = quoteBareKeys(text);
  if (keys.changed) {
    applied.push('unquoted-keys');
    text = keys.text;
  }

  const commas = removeTrailingCommas(text);
  if (commas.changed) {
    applied.push('trailing-commas');
    text = commas.text;
  }

  return { text, applied };
}
