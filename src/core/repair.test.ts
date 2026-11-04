import { describe, expect, it } from 'vitest';
import { parseDocument } from './parser';
import type { ObjectNode, StringNode } from './types';
import { repairText } from './repair';

function parseAfterRepair(source: string) {
  const repaired = repairText(source);
  const parsed = parseDocument(repaired.text);
  return { repaired, parsed };
}

describe('repairText', () => {
  it('strips line and block comments', () => {
    const { repaired, parsed } = parseAfterRepair('{\n // note\n "a": 1, /* inline */ "b": 2\n}');
    expect(repaired.applied).toEqual(['comments']);
    expect(parsed.ok).toBe(true);
  });

  it('never strips comment-like text inside strings', () => {
    const source = '{"url":"https://example.com/a//b","x":"/* not a comment */"}';
    const repaired = repairText(source);
    expect(repaired.applied).toEqual([]);
    expect(repaired.text).toBe(source);
  });

  it('escapes literal newlines and tabs inside single-quoted strings', () => {
    const source = "{note: 'line one\nline two\tend'}";
    const repaired = repairText(source);
    expect(repaired.text).toBe('{"note": "line one\\nline two\\tend"}');
    expect(JSON.parse(repaired.text)).toEqual({ note: 'line one\nline two\tend' });
  });

  it('converts single-quoted strings with escapes and embedded double quotes', () => {
    const { repaired, parsed } = parseAfterRepair("{'a': 'it\\'s', 'b': 'say \"hi\"', 'c': 'C:\\\\path'}");
    expect(repaired.applied).toContain('single-quotes');
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      const root = parsed.root as ObjectNode;
      expect(root.entries.map((entry) => (entry.value as StringNode).value)).toEqual([
        "it's",
        'say "hi"',
        'C:\\path',
      ]);
    }
  });

  it('quotes bare keys, including nested ones', () => {
    const { repaired, parsed } = parseAfterRepair('{a:1, $b:2, _c:3, d:{e:4}}');
    expect(repaired.applied).toEqual(['unquoted-keys']);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.root.type).toBe('object');
    }
  });

  it('removes commas before closing brackets', () => {
    const { repaired, parsed } = parseAfterRepair('{"a":[1,2,],"b":3,}');
    expect(repaired.applied).toEqual(['trailing-commas']);
    expect(parsed.ok).toBe(true);
  });

  it('applies all four fixes to near-JSON', () => {
    const { repaired, parsed } = parseAfterRepair(`{
      // config
      a: 'x',
      b: [1, 2,],
    }`);
    expect(repaired.applied).toEqual(['comments', 'single-quotes', 'unquoted-keys', 'trailing-commas']);
    expect(parsed.ok).toBe(true);
  });

  it('leaves unfixable input invalid', () => {
    const { repaired, parsed } = parseAfterRepair('{"a": }');
    expect(repaired.applied).toEqual([]);
    expect(parsed.ok).toBe(false);
  });

  it('does not touch a string that contains a trailing comma pattern', () => {
    const source = '{"a":",]"}';
    expect(repairText(source)).toEqual({ text: source, applied: [] });
  });

  it('is idempotent', () => {
    const first = repairText('{a: \'x\', /* c */}');
    const second = repairText(first.text);
    expect(second.text).toBe(first.text);
    expect(second.applied).toEqual([]);
  });
});
