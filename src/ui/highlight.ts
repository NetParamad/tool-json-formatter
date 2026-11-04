export type JsonTokenKind =
  | 'key'
  | 'string'
  | 'number'
  | 'boolean'
  | 'null'
  | 'punct'
  | 'comment'
  | 'invalid'
  | 'plain';

export interface JsonToken {
  readonly kind: JsonTokenKind;
  readonly text: string;
}

export const MAX_HIGHLIGHT_CHARS = 1_000_000;

const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const PUNCTUATION = new Set(['{', '}', '[', ']', ',', ':']);

function isWhitespace(char: string): boolean {
  return char === ' ' || char === '\t' || char === '\n' || char === '\r';
}

function isIdentifierStart(char: string): boolean {
  return /[A-Za-z_$]/.test(char);
}

function isIdentifierPart(char: string): boolean {
  return /[A-Za-z0-9_$]/.test(char);
}

function nextNonWhitespace(text: string, start: number): number {
  let index = start;
  while (index < text.length && isWhitespace(text.charAt(index))) index += 1;
  return index;
}

function scanQuoted(text: string, start: number, quote: string): number {
  let index = start + 1;
  while (index < text.length) {
    if (text[index] === '\\') {
      index += 2;
      continue;
    }
    if (text[index] === quote) return index + 1;
    index += 1;
  }
  return text.length;
}

function scanIdentifier(text: string, start: number): number {
  let index = start + 1;
  while (index < text.length && isIdentifierPart(text.charAt(index))) index += 1;
  return index;
}

export function tokenizeJson(text: string): JsonToken[] {
  if (text.length > MAX_HIGHLIGHT_CHARS) return [{ kind: 'plain', text }];

  const tokens: JsonToken[] = [];
  const add = (kind: JsonTokenKind, value: string) => {
    const previous = tokens[tokens.length - 1];
    if (previous && previous.kind === kind) {
      tokens[tokens.length - 1] = { kind, text: previous.text + value };
    } else {
      tokens.push({ kind, text: value });
    }
  };

  let index = 0;
  while (index < text.length) {
    const char = text.charAt(index);

    if (isWhitespace(char)) {
      let end = index + 1;
      while (end < text.length && isWhitespace(text.charAt(end))) end += 1;
      add('plain', text.slice(index, end));
      index = end;
      continue;
    }

    if (char === '/' && text[index + 1] === '/') {
      let end = index + 2;
      while (end < text.length && text[end] !== '\n' && text[end] !== '\r') end += 1;
      add('comment', text.slice(index, end));
      index = end;
      continue;
    }

    if (char === '/' && text[index + 1] === '*') {
      const close = text.indexOf('*/', index + 2);
      const end = close === -1 ? text.length : close + 2;
      add('comment', text.slice(index, end));
      index = end;
      continue;
    }

    if (char === '"' || char === "'") {
      const end = scanQuoted(text, index, char);
      const after = nextNonWhitespace(text, end);
      add(text.charAt(after) === ':' ? 'key' : 'string', text.slice(index, end));
      index = end;
      continue;
    }

    if (char === '-' || (char >= '0' && char <= '9')) {
      NUMBER.lastIndex = index;
      const match = NUMBER.exec(text);
      if (match) {
        add('number', match[0]);
        index += match[0].length;
        continue;
      }
    }

    if (isIdentifierStart(char)) {
      const end = scanIdentifier(text, index);
      const word = text.slice(index, end);
      const after = nextNonWhitespace(text, end);
      if (text.charAt(after) === ':') {
        add('key', word);
      } else if (word === 'true' || word === 'false') {
        add('boolean', word);
      } else if (word === 'null') {
        add('null', word);
      } else {
        add('plain', word);
      }
      index = end;
      continue;
    }

    if (PUNCTUATION.has(char)) {
      add('punct', char);
      index += 1;
      continue;
    }

    add('invalid', char);
    index += 1;
  }

  return tokens;
}
