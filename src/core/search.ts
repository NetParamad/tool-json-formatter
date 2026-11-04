import type { JsonNode, JsonPath } from './types';

export type SearchMatchKind = 'key' | 'value';

export interface SearchMatch {
  readonly path: JsonPath;
  readonly kind: SearchMatchKind;
  readonly label: string;
}

export interface SearchResult {
  readonly matches: readonly SearchMatch[];
  readonly total: number;
  readonly truncated: boolean;
  readonly invalidRegex?: boolean;
}

export interface SearchOptions {
  readonly limit?: number;
  readonly caseSensitive?: boolean;
  readonly wholeWord?: boolean;
  readonly regex?: boolean;
}

export function scalarText(node: JsonNode): string {
  switch (node.type) {
    case 'string':
      return node.value;
    case 'number':
      return node.raw;
    case 'boolean':
      return node.value ? 'true' : 'false';
    case 'null':
      return 'null';
    default:
      return '';
  }
}

function isWordCharacter(char: string | undefined): boolean {
  return char !== undefined && /[A-Za-z0-9_]/.test(char);
}

function containsQuery(text: string, query: string, wholeWord: boolean): boolean {
  if (!wholeWord) return text.includes(query);

  let from = 0;
  while (from <= text.length - query.length) {
    const index = text.indexOf(query, from);
    if (index === -1) return false;
    const before = text[index - 1];
    const after = text[index + query.length];
    if (!isWordCharacter(before) && !isWordCharacter(after)) return true;
    from = index + 1;
  }
  return false;
}

export function searchDocument(
  root: JsonNode,
  rawQuery: string,
  options: SearchOptions = {},
): SearchResult {
  const trimmed = rawQuery.trim();
  const query = options.caseSensitive ? trimmed : trimmed.toLowerCase();
  const limit = options.limit ?? 500;
  const matches: SearchMatch[] = [];
  let total = 0;

  if (query.length === 0) {
    return { matches, total, truncated: false };
  }

  let expression: RegExp | null = null;
  if (options.regex) {
    const source = options.wholeWord
      ? `(?<![A-Za-z0-9_])(?:${trimmed})(?![A-Za-z0-9_])`
      : trimmed;
    try {
      expression = new RegExp(source, options.caseSensitive ? '' : 'i');
    } catch {
      return { matches, total, truncated: false, invalidRegex: true };
    }
  }

  const add = (match: SearchMatch): void => {
    total += 1;
    if (matches.length < limit) matches.push(match);
  };

  const matchesText = (text: string): boolean => {
    if (expression) return expression.test(text);
    const haystack = options.caseSensitive ? text : text.toLowerCase();
    return containsQuery(haystack, query, options.wholeWord ?? false);
  };

  const visit = (node: JsonNode): void => {
    if (node.type === 'object') {
      for (const entry of node.entries) {
        if (matchesText(entry.key)) {
          add({ path: entry.value.path, kind: 'key', label: entry.key });
        }
        visit(entry.value);
      }
      return;
    }
    if (node.type === 'array') {
      for (const item of node.items) visit(item);
      return;
    }
    const text = scalarText(node);
    if (matchesText(text)) {
      add({ path: node.path, kind: 'value', label: text });
    }
  };

  visit(root);
  return { matches, total, truncated: total > matches.length };
}
