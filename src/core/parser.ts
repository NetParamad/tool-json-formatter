import type {
  ArrayNode,
  BooleanNode,
  DuplicateKey,
  JsonNode,
  JsonPath,
  NullNode,
  NumberNode,
  ObjectEntry,
  ObjectNode,
  ParseError,
  ParseResult,
  StringNode,
} from './types';
import { LineMap } from './lineMap';

export const MAX_DOCUMENT_CHARS = 25 * 1024 * 1024;
export const MAX_DEPTH = 500;

class ParserFailure extends Error {
  constructor(
    message: string,
    readonly offset: number,
  ) {
    super(message);
    this.name = 'ParserFailure';
  }
}

interface ParsedString {
  readonly value: string;
  readonly raw: string;
  readonly start: number;
  readonly end: number;
  readonly line: number;
  readonly column: number;
}

function isDigit(char: string): boolean {
  return char >= '0' && char <= '9';
}

function isWhitespace(char: string): boolean {
  return char === ' ' || char === '\t' || char === '\n' || char === '\r';
}

function printable(char: string): string {
  return char === '' ? 'end of input' : JSON.stringify(char);
}

function describeControl(code: number): string {
  switch (code) {
    case 9:
      return 'a tab';
    case 10:
      return 'a line feed';
    case 13:
      return 'a carriage return';
    default:
      return `U+${code.toString(16).toUpperCase().padStart(4, '0')}`;
  }
}

class Parser {
  private index = 0;
  private readonly lineMap: LineMap;
  private readonly duplicates: DuplicateKey[] = [];

  constructor(private readonly text: string) {
    this.lineMap = new LineMap(text);
    if (text.charCodeAt(0) === 0xfeff) {
      this.index = 1;
    }
  }

  parse(): { root: JsonNode; duplicates: DuplicateKey[] } {
    this.skipWhitespace();
    if (this.index >= this.text.length) {
      this.fail('Document is empty', this.index);
    }
    const root = this.parseValue([], 0);
    this.skipWhitespace();
    if (this.index < this.text.length) {
      const char = this.text.charAt(this.index);
      if (char === '/') {
        this.fail('Comments are not allowed in JSON', this.index);
      }
      if (char === "'") {
        this.fail('Single quotes are not allowed; JSON strings use double quotes', this.index);
      }
      this.fail(`Unexpected character ${printable(char)} after the end of the document`, this.index);
    }
    return { root, duplicates: this.duplicates };
  }

  private parseValue(path: JsonPath, depth: number): JsonNode {
    if (depth > MAX_DEPTH) {
      this.fail(`Document is nested too deeply (limit ${MAX_DEPTH} levels)`, this.index);
    }
    const char = this.text.charAt(this.index);
    switch (char) {
      case '{':
        return this.parseObject(path, depth);
      case '[':
        return this.parseArray(path, depth);
      case '"':
        return this.parseStringNode(path);
      case '-':
      case '0':
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
        return this.parseNumber(path);
      case 't':
        return this.parseLiteral(path, 'true') as BooleanNode;
      case 'f':
        return this.parseLiteral(path, 'false') as BooleanNode;
      case 'n':
        return this.parseLiteral(path, 'null') as NullNode;
      case "'":
        this.fail('Single quotes are not allowed; JSON strings use double quotes', this.index);
      case '/':
        this.fail('Comments are not allowed in JSON', this.index);
      case '}':
      case ']':
        this.fail(`Unexpected ${printable(char)} — expected a value`, this.index);
      case '':
        this.fail('Unexpected end of input — expected a value', this.index);
      default:
        this.fail(`Unexpected character ${printable(char)} — expected a JSON value`, this.index);
    }
  }

  private parseObject(path: JsonPath, depth: number): ObjectNode {
    const start = this.index;
    const position = this.lineMap.position(start);
    this.index += 1;
    const entries: ObjectEntry[] = [];
    const seen = new Map<string, { line: number; column: number }>();
    this.skipWhitespace();
    if (this.peek() === '}') {
      this.index += 1;
      return {
        type: 'object',
        entries,
        start,
        end: this.index,
        line: position.line,
        column: position.column,
        path,
      };
    }

    for (;;) {
      this.skipWhitespace();
      if (this.index >= this.text.length) {
        this.fail('Unexpected end of input — the object is not closed', this.index);
      }
      const char = this.peek();
      if (char !== '"') {
        if (char === "'") {
          this.fail('Single quotes are not allowed; object keys must use double quotes', this.index);
        }
        if (/[A-Za-z_$]/.test(char)) {
          this.fail('Object keys must be double-quoted', this.index);
        }
        this.fail(`Expected a double-quoted object key, found ${printable(char)}`, this.index);
      }

      const keyStart = this.index;
      const keyString = this.parseString();
      const keyPosition = { line: keyString.line, column: keyString.column };
      const previous = seen.get(keyString.value);
      if (previous) {
        this.duplicates.push({
          path: [...path, keyString.value],
          key: keyString.value,
          line: keyPosition.line,
          column: keyPosition.column,
          firstLine: previous.line,
          firstColumn: previous.column,
        });
      } else {
        seen.set(keyString.value, keyPosition);
      }

      this.skipWhitespace();
      if (this.peek() !== ':') {
        this.fail(`Expected ':' after the object key ${JSON.stringify(keyString.value)}`, this.index);
      }
      this.index += 1;
      this.skipWhitespace();
      if (this.index >= this.text.length) {
        this.fail('Unexpected end of input — expected a value after the colon', this.index);
      }

      const value = this.parseValue([...path, keyString.value], depth + 1);
      entries.push({
        key: keyString.value,
        rawKey: keyString.raw,
        keyStart,
        keyLine: keyPosition.line,
        keyColumn: keyPosition.column,
        value,
      });

      this.skipWhitespace();
      const next = this.peek();
      if (next === '}') {
        this.index += 1;
        break;
      }
      if (next === ',') {
        const comma = this.index;
        this.index += 1;
        this.skipWhitespace();
        if (this.peek() === '}') {
          this.fail('Trailing commas are not allowed in JSON', comma);
        }
        continue;
      }
      if (next === '') {
        this.fail('Unexpected end of input — the object is not closed', this.index);
      }
      this.fail(`Expected ',' or '}' after an object value, found ${printable(next)}`, this.index);
    }

    return {
      type: 'object',
      entries,
      start,
      end: this.index,
      line: position.line,
      column: position.column,
      path,
    };
  }

  private parseArray(path: JsonPath, depth: number): ArrayNode {
    const start = this.index;
    const position = this.lineMap.position(start);
    this.index += 1;
    const items: JsonNode[] = [];
    this.skipWhitespace();
    if (this.peek() === ']') {
      this.index += 1;
      return {
        type: 'array',
        items,
        start,
        end: this.index,
        line: position.line,
        column: position.column,
        path,
      };
    }

    for (;;) {
      this.skipWhitespace();
      if (this.index >= this.text.length) {
        this.fail('Unexpected end of input — the array is not closed', this.index);
      }
      items.push(this.parseValue([...path, items.length], depth + 1));
      this.skipWhitespace();
      const next = this.peek();
      if (next === ']') {
        this.index += 1;
        break;
      }
      if (next === ',') {
        const comma = this.index;
        this.index += 1;
        this.skipWhitespace();
        if (this.peek() === ']') {
          this.fail('Trailing commas are not allowed in JSON', comma);
        }
        continue;
      }
      if (next === '') {
        this.fail('Unexpected end of input — the array is not closed', this.index);
      }
      this.fail(`Expected ',' or ']' after an array value, found ${printable(next)}`, this.index);
    }

    return {
      type: 'array',
      items,
      start,
      end: this.index,
      line: position.line,
      column: position.column,
      path,
    };
  }

  private parseStringNode(path: JsonPath): StringNode {
    const parsed = this.parseString();
    return {
      type: 'string',
      value: parsed.value,
      raw: parsed.raw,
      start: parsed.start,
      end: parsed.end,
      line: parsed.line,
      column: parsed.column,
      path,
    };
  }

  private parseString(): ParsedString {
    const start = this.index;
    this.index += 1;
    const parts: string[] = [];

    for (;;) {
      if (this.index >= this.text.length) {
        this.fail('Unexpected end of input — the string is not closed', start);
      }
      const char = this.text.charAt(this.index);
      if (char === '"') {
        this.index += 1;
        break;
      }
      if (char === '\\') {
        const escapeStart = this.index;
        this.index += 1;
        if (this.index >= this.text.length) {
          this.fail('Unexpected end of input in an escape sequence', escapeStart);
        }
        const escape = this.text.charAt(this.index);
        this.index += 1;
        switch (escape) {
          case '"':
            parts.push('"');
            break;
          case '\\':
            parts.push('\\');
            break;
          case '/':
            parts.push('/');
            break;
          case 'b':
            parts.push('\b');
            break;
          case 'f':
            parts.push('\f');
            break;
          case 'n':
            parts.push('\n');
            break;
          case 'r':
            parts.push('\r');
            break;
          case 't':
            parts.push('\t');
            break;
          case 'u': {
            if (this.index + 4 > this.text.length) {
              this.fail('Incomplete \\u escape sequence', escapeStart);
            }
            const hex = this.text.slice(this.index, this.index + 4);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
              this.fail(`Invalid \\u escape sequence ${printable(`\\u${hex}`)}`, escapeStart);
            }
            parts.push(String.fromCharCode(Number.parseInt(hex, 16)));
            this.index += 4;
            break;
          }
          default:
            this.fail(`Invalid escape sequence ${printable(`\\${escape}`)}`, escapeStart);
        }
        continue;
      }

      const code = char.charCodeAt(0);
      if (code < 0x20) {
        this.fail(`Control characters must be escaped (found ${describeControl(code)})`, this.index);
      }
      parts.push(char);
      this.index += 1;
    }

    const position = this.lineMap.position(start);
    return {
      value: parts.join(''),
      raw: this.text.slice(start, this.index),
      start,
      end: this.index,
      line: position.line,
      column: position.column,
    };
  }

  private parseNumber(path: JsonPath): NumberNode {
    const start = this.index;
    let cursor = this.index;

    if (this.text.charAt(cursor) === '-') {
      cursor += 1;
    }
    if (cursor >= this.text.length) {
      this.fail('Invalid number', start);
    }

    const first = this.text.charAt(cursor);
    if (first === '0') {
      cursor += 1;
      if (isDigit(this.text.charAt(cursor))) {
        this.fail('Invalid number — leading zeros are not allowed', start);
      }
    } else if (first >= '1' && first <= '9') {
      cursor += 1;
      while (isDigit(this.text.charAt(cursor))) cursor += 1;
    } else {
      this.fail(`Invalid number — expected a digit, found ${printable(first)}`, cursor);
    }

    if (this.text.charAt(cursor) === '.') {
      cursor += 1;
      if (!isDigit(this.text.charAt(cursor))) {
        this.fail('Invalid number — a decimal point must be followed by a digit', start);
      }
      while (isDigit(this.text.charAt(cursor))) cursor += 1;
    }

    const exponent = this.text.charAt(cursor);
    if (exponent === 'e' || exponent === 'E') {
      cursor += 1;
      const sign = this.text.charAt(cursor);
      if (sign === '+' || sign === '-') cursor += 1;
      if (!isDigit(this.text.charAt(cursor))) {
        this.fail('Invalid number — the exponent is missing digits', start);
      }
      while (isDigit(this.text.charAt(cursor))) cursor += 1;
    }

    this.index = cursor;
    const position = this.lineMap.position(start);
    return {
      type: 'number',
      raw: this.text.slice(start, cursor),
      start,
      end: cursor,
      line: position.line,
      column: position.column,
      path,
    };
  }

  private parseLiteral(path: JsonPath, literal: 'true' | 'false' | 'null'): BooleanNode | NullNode {
    const start = this.index;
    if (!this.text.startsWith(literal, start)) {
      this.fail(`Invalid literal — expected '${literal}'`, start);
    }
    this.index += literal.length;
    const position = this.lineMap.position(start);

    if (literal === 'null') {
      return {
        type: 'null',
        start,
        end: this.index,
        line: position.line,
        column: position.column,
        path,
      };
    }
    return {
      type: 'boolean',
      value: literal === 'true',
      start,
      end: this.index,
      line: position.line,
      column: position.column,
      path,
    };
  }

  private skipWhitespace(): void {
    while (isWhitespace(this.text.charAt(this.index))) {
      this.index += 1;
    }
  }

  private peek(): string {
    return this.text.charAt(this.index);
  }

  private fail(message: string, offset: number): never {
    throw new ParserFailure(message, offset);
  }
}

export function parseDocument(text: string): ParseResult {
  if (text.length > MAX_DOCUMENT_CHARS) {
    return {
      ok: false,
      text,
      error: {
        message: 'Document is too large to open (limit 25 MB)',
        line: 1,
        column: 1,
        offset: 0,
        lineText: '',
      },
    };
  }

  try {
    const parser = new Parser(text);
    const { root, duplicates } = parser.parse();
    return { ok: true, root, duplicates, text };
  } catch (error) {
    if (error instanceof ParserFailure) {
      const lineMap = new LineMap(text);
      const position = lineMap.position(error.offset);
      const parseError: ParseError = {
        message: error.message,
        line: position.line,
        column: position.column,
        offset: error.offset,
        lineText: lineMap.lineText(error.offset),
      };
      return { ok: false, error: parseError, text };
    }
    throw error;
  }
}
