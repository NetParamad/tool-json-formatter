import { describe, expect, it } from 'vitest';
import { formatDocument } from './format';
import { parseDocument } from './parser';

function rootOf(text: string) {
  const result = parseDocument(text);
  if (!result.ok) throw new Error(result.error.message);
  return result.root;
}

describe('formatDocument', () => {
  it('formats with two spaces by default', () => {
    expect(formatDocument(rootOf('{"a":1,"b":[true,null]}'))).toBe(
      '{\n  "a": 1,\n  "b": [\n    true,\n    null\n  ]\n}',
    );
  });

  it('formats with four spaces and tabs', () => {
    const root = rootOf('{"a":{"b":1}}');
    expect(formatDocument(root, { indent: '4', minify: false, sortKeys: false })).toBe(
      '{\n    "a": {\n        "b": 1\n    }\n}',
    );
    expect(formatDocument(root, { indent: 'tab', minify: false, sortKeys: false })).toBe(
      '{\n\t"a": {\n\t\t"b": 1\n\t}\n}',
    );
  });

  it('minifies without losing number lexemes', () => {
    const root = rootOf('[1.0, 12345678901234567890, {"a": "x"}]');
    expect(formatDocument(root, { indent: '2', minify: true, sortKeys: false })).toBe(
      '[1.0,12345678901234567890,{"a":"x"}]',
    );
  });

  it('sorts keys recursively and stably', () => {
    const root = rootOf('{"b":1,"a":2,"a":3,"c":{"z":1,"y":2}}');
    expect(formatDocument(root, { indent: '2', minify: true, sortKeys: true })).toBe(
      '{"a":2,"a":3,"b":1,"c":{"y":2,"z":1}}',
    );
  });

  it('handles empty containers', () => {
    expect(formatDocument(rootOf('{"a":{},"b":[]}'), { indent: '2', minify: false, sortKeys: false })).toBe(
      '{\n  "a": {},\n  "b": []\n}',
    );
  });

  it('round-trips every formatted output', () => {
    const source = '{"z":[1,{"b":"\\u00e9","a":null}],"a":true}';
    const root = rootOf(source);
    for (const indent of ['2', '4', 'tab'] as const) {
      for (const minify of [false, true]) {
        for (const sortKeys of [false, true]) {
          const formatted = formatDocument(root, { indent, minify, sortKeys });
          const reparsed = parseDocument(formatted);
          expect(reparsed.ok).toBe(true);
          if (reparsed.ok) {
            expect(formatDocument(reparsed.root, { indent, minify, sortKeys })).toBe(formatted);
          }
        }
      }
    }
  });
});
