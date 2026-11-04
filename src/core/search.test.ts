import { describe, expect, it } from 'vitest';
import { parseDocument } from './parser';
import { searchDocument } from './search';

function rootOf(text: string) {
  const result = parseDocument(text);
  if (!result.ok) throw new Error(result.error.message);
  return result.root;
}

describe('searchDocument', () => {
  const root = rootOf('{"user":{"name":"Ada","roles":["admin","user"]},"id":1}');

  it('returns nothing for an empty query', () => {
    expect(searchDocument(root, '  ')).toEqual({ matches: [], total: 0, truncated: false });
  });

  it('matches keys and scalar values case-insensitively', () => {
    const result = searchDocument(root, 'a');
    expect(result.total).toBe(3);
    expect(result.matches.map((match) => match.label)).toEqual(['name', 'Ada', 'admin']);
    expect(result.matches[1]?.path).toEqual(['user', 'name']);
  });

  it('matches keys and values separately', () => {
    const result = searchDocument(root, 'user');
    expect(result.matches.map((match) => match.kind)).toEqual(['key', 'value']);
    expect(result.matches.map((match) => match.path)).toEqual([['user'], ['user', 'roles', 1]]);
  });

  it('can match case-sensitively', () => {
    expect(searchDocument(root, 'ada').total).toBe(1);
    expect(searchDocument(root, 'ada', { caseSensitive: true }).total).toBe(0);
    expect(searchDocument(root, 'Ada', { caseSensitive: true }).total).toBe(1);
  });

  it('can match whole words only', () => {
    const tags = rootOf('{"tags":["javascript","java"]}');
    expect(searchDocument(tags, 'java').total).toBe(2);
    expect(searchDocument(tags, 'java', { wholeWord: true }).total).toBe(1);
  });

  it('supports regular expressions and reports invalid patterns', () => {
    expect(searchDocument(root, '^A', { regex: true, caseSensitive: true }).total).toBe(1);
    expect(searchDocument(root, 'a.*a', { regex: true }).total).toBeGreaterThan(0);
    expect(searchDocument(root, '[', { regex: true })).toEqual({
      matches: [],
      total: 0,
      truncated: false,
      invalidRegex: true,
    });
  });

  it('caps matches but reports the full total', () => {
    const wide = rootOf(JSON.stringify(Array.from({ length: 20 }, (_, index) => ({ index }))));
    const result = searchDocument(wide, 'index', { limit: 5 });
    expect(result.matches).toHaveLength(5);
    expect(result.total).toBe(20);
    expect(result.truncated).toBe(true);
  });
});
