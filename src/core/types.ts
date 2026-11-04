export type JsonPath = readonly (string | number)[];

interface NodeBase {
  readonly start: number;
  readonly end: number;
  readonly line: number;
  readonly column: number;
  readonly path: JsonPath;
}

export interface ObjectEntry {
  readonly key: string;
  readonly rawKey: string;
  readonly keyStart: number;
  readonly keyLine: number;
  readonly keyColumn: number;
  readonly value: JsonNode;
}

export interface ObjectNode extends NodeBase {
  readonly type: 'object';
  readonly entries: readonly ObjectEntry[];
}

export interface ArrayNode extends NodeBase {
  readonly type: 'array';
  readonly items: readonly JsonNode[];
}

export interface StringNode extends NodeBase {
  readonly type: 'string';
  readonly value: string;
  readonly raw: string;
}

export interface NumberNode extends NodeBase {
  readonly type: 'number';
  readonly raw: string;
}

export interface BooleanNode extends NodeBase {
  readonly type: 'boolean';
  readonly value: boolean;
}

export interface NullNode extends NodeBase {
  readonly type: 'null';
}

export type JsonNode = ObjectNode | ArrayNode | StringNode | NumberNode | BooleanNode | NullNode;

export interface DuplicateKey {
  readonly path: JsonPath;
  readonly key: string;
  readonly line: number;
  readonly column: number;
  readonly firstLine: number;
  readonly firstColumn: number;
}

export interface ParseError {
  readonly message: string;
  readonly line: number;
  readonly column: number;
  readonly offset: number;
  readonly lineText: string;
}

export type ParseResult =
  | {
      readonly ok: true;
      readonly root: JsonNode;
      readonly duplicates: readonly DuplicateKey[];
      readonly text: string;
    }
  | {
      readonly ok: false;
      readonly error: ParseError;
      readonly text: string;
    };

export function childNodes(node: JsonNode): readonly JsonNode[] {
  if (node.type === 'object') return node.entries.map((entry) => entry.value);
  if (node.type === 'array') return node.items;
  return [];
}

export function collectionSize(node: JsonNode): number {
  if (node.type === 'object') return node.entries.length;
  if (node.type === 'array') return node.items.length;
  return 0;
}

export function typeLabel(node: JsonNode): string {
  if (node.type === 'array') return 'array';
  if (node.type === 'object') return 'object';
  return node.type;
}
