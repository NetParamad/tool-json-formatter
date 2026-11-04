import { describe, expect, it } from 'vitest';
import { parseDocument } from './parser';
import { computeStats } from './stats';

function rootOf(text: string) {
  const result = parseDocument(text);
  if (!result.ok) throw new Error(result.error.message);
  return result.root;
}

describe('computeStats', () => {
  it('counts structure and scalar types', () => {
    const text = '{"a":[1,true,null,"x"],"b":{"c":2}}';
    expect(computeStats(rootOf(text), text)).toEqual({
      bytes: text.length,
      keys: 3,
      objects: 2,
      arrays: 1,
      maxDepth: 2,
      strings: 1,
      numbers: 2,
      booleans: 1,
      nulls: 1,
      nodes: 8,
    });
  });

  it('reports the root container depth', () => {
    const text = '[[[1]]]';
    expect(computeStats(rootOf(text), text).maxDepth).toBe(3);
  });

  it('counts bytes rather than characters', () => {
    const text = '{"a":"é"}';
    expect(computeStats(rootOf(text), text).bytes).toBe(new TextEncoder().encode(text).length);
  });

  it('treats a scalar root as depth zero', () => {
    expect(computeStats(rootOf('42'), '42').maxDepth).toBe(0);
  });
});
