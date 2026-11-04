import { describe, expect, it } from 'vitest';
import { parseDocument, MAX_DEPTH, MAX_DOCUMENT_CHARS } from './parser';
import type { ArrayNode, NumberNode, ObjectNode, StringNode } from './types';

function ok(text: string) {
  const result = parseDocument(text);
  if (!result.ok) throw new Error(`Expected ${JSON.stringify(text)} to parse: ${result.error.message}`);
  return result;
}

function fail(text: string) {
  const result = parseDocument(text);
  if (result.ok) throw new Error(`Expected ${JSON.stringify(text)} to fail`);
  return result.error;
}

describe('parseDocument', () => {
  it('parses primitives', () => {
    expect(ok('null').root.type).toBe('null');
    expect(ok('true').root).toMatchObject({ type: 'boolean', value: true });
    expect(ok('false').root).toMatchObject({ type: 'boolean', value: false });
    expect(ok('42').root).toMatchObject({ type: 'number', raw: '42' });
    expect(ok('"hello"').root).toMatchObject({ type: 'string', value: 'hello' });
  });

  it('parses nested objects and arrays with paths', () => {
    const result = ok('{"a":[1,{"b":true}],"c":null}');
    const root = result.root as ObjectNode;
    expect(root.entries.map((entry) => entry.key)).toEqual(['a', 'c']);
    const array = root.entries[0]?.value as ArrayNode;
    expect(array.items).toHaveLength(2);
    const nested = array.items[1] as ObjectNode;
    expect(nested.entries[0]?.value.path).toEqual(['a', 1, 'b']);
    expect(nested.entries[0]?.value.line).toBe(1);
  });

  it('records source positions', () => {
    const result = ok('{\n  "a": 1\n}');
    const root = result.root as ObjectNode;
    expect(root.line).toBe(1);
    expect(root.entries[0]?.keyLine).toBe(2);
    expect(root.entries[0]?.keyColumn).toBe(3);
    expect(root.entries[0]?.value.line).toBe(2);
  });

  it('accepts a leading byte-order mark', () => {
    const result = ok('\uFEFF{"a":1}');
    expect(result.root.type).toBe('object');
  });

  it('decodes escapes and unicode', () => {
    const result = ok('"line\\nquote\\"slash\\\\tab\\tunicode\\u00e9 pair\\ud83d\\ude00"');
    const node = result.root as StringNode;
    expect(node.value).toBe('line\nquote"slash\\tab\tunicodeé pair😀');
    expect(node.raw.startsWith('"')).toBe(true);
  });

  it('keeps number lexemes exactly', () => {
    const result = ok('[-0.0e+10, 12345678901234567890, 1.2300]');
    const items = (result.root as ArrayNode).items as NumberNode[];
    expect(items.map((item) => item.raw)).toEqual(['-0.0e+10', '12345678901234567890', '1.2300']);
  });

  it('retains duplicate keys and reports them with paths', () => {
    const result = ok('{"a":1,"a":2,"b":{"a":3,"a":4}}');
    expect(result.duplicates).toHaveLength(2);
    expect(result.duplicates[0]).toMatchObject({
      key: 'a',
      line: 1,
      column: 8,
      firstLine: 1,
      firstColumn: 2,
    });
    expect(result.duplicates[1]?.path).toEqual(['b', 'a']);
    const root = result.root as ObjectNode;
    expect(root.entries.filter((entry) => entry.key === 'a')).toHaveLength(2);
  });

  it('reports an empty document', () => {
    expect(fail('   ').message).toBe('Document is empty');
  });

  it('reports trailing commas with the comma position', () => {
    const error = fail('{\n  "a": 1,\n}');
    expect(error.message).toBe('Trailing commas are not allowed in JSON');
    expect(error.line).toBe(2);
    expect(error.column).toBe(9);
    expect(error.lineText).toBe('  "a": 1,');
  });

  it('reports trailing commas in arrays', () => {
    expect(fail('[1, 2, ]').message).toBe('Trailing commas are not allowed in JSON');
  });

  it('rejects single-quoted strings and keys', () => {
    expect(fail("'x'").message).toContain('Single quotes');
    expect(fail("{'a':1}").message).toContain('Single quotes');
  });

  it('rejects comments', () => {
    expect(fail('{"a": /* x */ 1}').message).toBe('Comments are not allowed in JSON');
    expect(fail('{} // trailing').message).toBe('Comments are not allowed in JSON');
  });

  it('rejects unquoted keys', () => {
    const error = fail('{a:1}');
    expect(error.message).toBe('Object keys must be double-quoted');
    expect(error.column).toBe(2);
  });

  it('reports missing colons', () => {
    expect(fail('{"a" 1}').message).toContain("Expected ':'");
  });

  it('reports unterminated strings', () => {
    expect(fail('"abc').message).toContain('not closed');
    expect(fail('"a\\').message).toContain('escape sequence');
  });

  it('rejects control characters inside strings', () => {
    expect(fail('"a\nb"').message).toContain('Control characters must be escaped');
  });

  it('rejects invalid escapes', () => {
    expect(fail('"\\x"').message).toContain('Invalid escape sequence');
    expect(fail('"\\u12zz"').message).toContain('Invalid');
  });

  it('rejects invalid numbers', () => {
    expect(fail('01').message).toContain('leading zeros');
    expect(fail('1.').message).toContain('decimal point');
    expect(fail('1e').message).toContain('exponent');
    expect(fail('-').message).toContain('Invalid number');
    expect(fail('.5').message).toContain('Unexpected character');
  });

  it('rejects trailing content', () => {
    expect(fail('{} {}').message).toContain('after the end of the document');
  });

  it('rejects documents over the size limit before parsing', () => {
    const result = parseDocument('x'.repeat(MAX_DOCUMENT_CHARS + 1));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.message).toContain('too large');
  });

  it('rejects documents nested beyond the limit', () => {
    const text = `${'['.repeat(MAX_DEPTH + 1)}0${']'.repeat(MAX_DEPTH + 1)}`;
    expect(fail(text).message).toContain('nested too deeply');
  });
});
