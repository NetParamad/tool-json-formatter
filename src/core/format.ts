import type { JsonNode } from './types';

export type IndentStyle = '2' | '4' | 'tab';

export interface FormatOptions {
  readonly indent: IndentStyle;
  readonly minify: boolean;
  readonly sortKeys: boolean;
}

export const DEFAULT_FORMAT_OPTIONS: FormatOptions = {
  indent: '2',
  minify: false,
  sortKeys: false,
};

function indentUnit(indent: IndentStyle): string {
  if (indent === 'tab') return '\t';
  return ' '.repeat(indent === '4' ? 4 : 2);
}

function sortedEntries(node: Extract<JsonNode, { type: 'object' }>, sortKeys: boolean) {
  if (!sortKeys) return node.entries;
  return [...node.entries].sort((left, right) => {
    if (left.key < right.key) return -1;
    if (left.key > right.key) return 1;
    return 0;
  });
}

export function formatDocument(root: JsonNode, options: FormatOptions = DEFAULT_FORMAT_OPTIONS): string {
  const pretty = !options.minify;
  const unit = indentUnit(options.indent);
  const output: string[] = [];

  const write = (node: JsonNode, depth: number): void => {
    switch (node.type) {
      case 'null':
        output.push('null');
        return;
      case 'boolean':
        output.push(node.value ? 'true' : 'false');
        return;
      case 'number':
        output.push(node.raw);
        return;
      case 'string':
        output.push(node.raw);
        return;
      case 'array': {
        if (node.items.length === 0) {
          output.push('[]');
          return;
        }
        if (!pretty) {
          output.push('[');
          node.items.forEach((item, index) => {
            if (index > 0) output.push(',');
            write(item, depth + 1);
          });
          output.push(']');
          return;
        }
        output.push('[\n');
        node.items.forEach((item, index) => {
          output.push(unit.repeat(depth + 1));
          write(item, depth + 1);
          output.push(index === node.items.length - 1 ? '\n' : ',\n');
        });
        output.push(unit.repeat(depth), ']');
        return;
      }
      case 'object': {
        const entries = sortedEntries(node, options.sortKeys);
        if (entries.length === 0) {
          output.push('{}');
          return;
        }
        if (!pretty) {
          output.push('{');
          entries.forEach((entry, index) => {
            if (index > 0) output.push(',');
            output.push(entry.rawKey, ':');
            write(entry.value, depth + 1);
          });
          output.push('}');
          return;
        }
        output.push('{\n');
        entries.forEach((entry, index) => {
          output.push(unit.repeat(depth + 1), entry.rawKey, ': ');
          write(entry.value, depth + 1);
          output.push(index === entries.length - 1 ? '\n' : ',\n');
        });
        output.push(unit.repeat(depth), '}');
        return;
      }
    }
  };

  write(root, 0);
  return output.join('');
}

export function formatMinified(root: JsonNode, sortKeys: boolean): string {
  return formatDocument(root, { indent: '2', minify: true, sortKeys });
}
