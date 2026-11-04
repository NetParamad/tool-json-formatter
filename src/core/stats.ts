import type { JsonNode } from './types';

export interface DocumentStats {
  readonly bytes: number;
  readonly keys: number;
  readonly objects: number;
  readonly arrays: number;
  readonly maxDepth: number;
  readonly strings: number;
  readonly numbers: number;
  readonly booleans: number;
  readonly nulls: number;
  readonly nodes: number;
}

export function computeStats(root: JsonNode, text: string): DocumentStats {
  let keys = 0;
  let objects = 0;
  let arrays = 0;
  let maxDepth = 0;
  let strings = 0;
  let numbers = 0;
  let booleans = 0;
  let nulls = 0;
  let nodes = 0;

  const visit = (node: JsonNode, depth: number): void => {
    nodes += 1;
    switch (node.type) {
      case 'object':
        objects += 1;
        maxDepth = Math.max(maxDepth, depth);
        keys += node.entries.length;
        for (const entry of node.entries) visit(entry.value, depth + 1);
        return;
      case 'array':
        arrays += 1;
        maxDepth = Math.max(maxDepth, depth);
        for (const item of node.items) visit(item, depth + 1);
        return;
      case 'string':
        strings += 1;
        return;
      case 'number':
        numbers += 1;
        return;
      case 'boolean':
        booleans += 1;
        return;
      case 'null':
        nulls += 1;
        return;
    }
  };

  visit(root, 1);

  return {
    bytes: new TextEncoder().encode(text).length,
    keys,
    objects,
    arrays,
    maxDepth,
    strings,
    numbers,
    booleans,
    nulls,
    nodes,
  };
}
