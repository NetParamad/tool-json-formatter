import { describe, expect, it } from 'vitest';
import { ancestorsOf, pathId, toJsonPath } from './path';

describe('toJsonPath', () => {
  it('uses dot notation for identifiers', () => {
    expect(toJsonPath([])).toBe('$');
    expect(toJsonPath(['a', 'b'])).toBe('$.a.b');
    expect(toJsonPath(['a', 0, 'b'])).toBe('$.a[0].b');
  });

  it('brackets keys that are not identifiers', () => {
    expect(toJsonPath(['first name'])).toBe('$["first name"]');
    expect(toJsonPath(['a"b'])).toBe('$["a\\"b"]');
    expect(toJsonPath(['a\\b'])).toBe('$["a\\\\b"]');
    expect(toJsonPath(['0'])).toBe('$["0"]');
  });
});

describe('pathId', () => {
  it('distinguishes string and numeric segments', () => {
    expect(pathId(['a', 0])).not.toBe(pathId(['a', '0']));
    expect(pathId([])).toBe('');
  });
});

describe('ancestorsOf', () => {
  it('includes the root, every prefix, and the path itself', () => {
    expect(ancestorsOf(['a', 0, 'b'])).toEqual([[], ['a'], ['a', 0], ['a', 0, 'b']]);
  });
});
