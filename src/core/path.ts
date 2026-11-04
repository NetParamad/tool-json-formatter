import type { JsonPath } from './types';

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

export function toJsonPath(path: JsonPath): string {
  let result = '$';
  for (const part of path) {
    if (typeof part === 'number') {
      result += `[${part}]`;
    } else if (IDENTIFIER.test(part)) {
      result += `.${part}`;
    } else {
      const escaped = part.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      result += `["${escaped}"]`;
    }
  }
  return result;
}

export function pathId(path: JsonPath): string {
  return path
    .map((part) => (typeof part === 'number' ? `[${part}]` : `.${encodeURIComponent(part)}`))
    .join('');
}

export function ancestorsOf(path: JsonPath): JsonPath[] {
  const result: JsonPath[] = [];
  for (let length = 0; length <= path.length; length += 1) {
    result.push(path.slice(0, length));
  }
  return result;
}
