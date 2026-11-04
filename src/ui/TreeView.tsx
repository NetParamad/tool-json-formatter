import type { JSX } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { JsonNode, JsonPath, ObjectEntry } from '../core';
import { collectionSize, pathId, toJsonPath } from '../core';
import { CopyIcon } from './icons';

interface TreeNodeLabel {
  readonly kind: 'key' | 'index' | 'root';
  readonly text: string;
}

interface TreeViewProps {
  readonly root: JsonNode;
  readonly isExpanded: (path: JsonPath, depth: number) => boolean;
  readonly activeMatchId: string;
  readonly activeMatchPath: JsonPath | null;
  readonly onToggle: (path: JsonPath, expanded: boolean) => void;
  readonly keyMatchIds: ReadonlySet<string>;
  readonly valueMatchIds: ReadonlySet<string>;
  readonly sortKeys: boolean;
  readonly onCopyJson: (node: JsonNode) => void;
  readonly onCopyPath: (path: JsonPath) => void;
}

const STRING_DISPLAY_LIMIT = 220;
const MAX_VISIBLE_CHILDREN = 200;
const WINDOW_RADIUS = 60;
const WINDOW_PAGE = 500;

function truncate(value: string): string {
  return value.length > STRING_DISPLAY_LIMIT ? `${value.slice(0, STRING_DISPLAY_LIMIT)}…` : value;
}

function scalarDisplay(node: JsonNode): { text: string; className: string } {
  switch (node.type) {
    case 'string':
      return { text: truncate(JSON.stringify(node.value)), className: 'jl-string' };
    case 'number':
      return { text: node.raw, className: 'jl-number' };
    case 'boolean':
      return { text: node.value ? 'true' : 'false', className: 'jl-boolean' };
    case 'null':
      return { text: 'null', className: 'jl-null' };
    default:
      return { text: '', className: '' };
  }
}

export function TreeView({
  root,
  isExpanded,
  activeMatchId,
  activeMatchPath,
  onToggle,
  keyMatchIds,
  valueMatchIds,
  sortKeys,
  onCopyJson,
  onCopyPath,
}: TreeViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sortedEntries = useRef(new WeakMap<object, readonly ObjectEntry[]>());
  const nodesByPath = useRef(new Map<string, JsonNode>());
  const rootId = pathId(root.path);
  const [focusedId, setFocusedId] = useState(rootId);
  const [windows, setWindows] = useState<
    ReadonlyMap<
      string,
      { readonly start: number; readonly end: number; readonly matchId: string }
    >
  >(() => new Map());

  useEffect(() => {
    setFocusedId(rootId);
  }, [root, rootId]);

  useEffect(() => {
    setWindows(new Map());
  }, [rootId, activeMatchId]);

  useEffect(() => {
    if (!activeMatchId || !containerRef.current) return;
    const row = Array.from(
      containerRef.current.querySelectorAll<HTMLElement>('[role="treeitem"]'),
    ).find((candidate) => candidate.dataset.path === activeMatchId);
    if (row && typeof row.scrollIntoView === 'function') {
      row.scrollIntoView({ block: 'center' });
    }
  }, [activeMatchId]);

  const handleKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    const row = target?.closest<HTMLElement>('[role="treeitem"]');
    if (!row || !containerRef.current) return;
    if (target !== row) return;

    const rows = Array.from(containerRef.current.querySelectorAll<HTMLElement>('[role="treeitem"]'));
    const index = rows.indexOf(row);
    if (index < 0) return;

    const lineOf = (element: HTMLElement | undefined): HTMLElement | null =>
      element?.firstElementChild instanceof HTMLElement ? element.firstElementChild : null;

    if (event.metaKey || event.ctrlKey || event.altKey) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        rows[index + 1]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        rows[index - 1]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        rows[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        rows[rows.length - 1]?.focus();
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (row.getAttribute('aria-expanded') === 'false') {
          lineOf(row)?.click();
        } else if (row.getAttribute('aria-expanded') === 'true') {
          rows[index + 1]?.focus();
        }
        break;
      case 'ArrowLeft': {
        event.preventDefault();
        if (row.getAttribute('aria-expanded') === 'true') {
          lineOf(row)?.click();
          break;
        }
        const level = Number(row.getAttribute('aria-level') ?? '1');
        for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
          const candidate = rows[cursor];
          if (candidate && Number(candidate.getAttribute('aria-level') ?? '1') === level - 1) {
            candidate.focus();
            break;
          }
        }
        break;
      }
      case 'Enter':
      case ' ':
        if (row.getAttribute('aria-expanded') !== null) {
          event.preventDefault();
          lineOf(row)?.click();
        }
        break;
      case 'c':
      case 'C': {
        const node = nodesByPath.current.get(row.dataset.path ?? '');
        if (!node) return;
        event.preventDefault();
        onCopyJson(node);
        break;
      }
      case 'p':
      case 'P': {
        const node = nodesByPath.current.get(row.dataset.path ?? '');
        if (!node) return;
        event.preventDefault();
        onCopyPath(node.path);
        break;
      }
      default:
        break;
    }
  };

  const entriesFor = (
    node: Extract<JsonNode, { type: 'object' }>,
  ): readonly ObjectEntry[] => {
    if (!sortKeys) return node.entries;
    const cached = sortedEntries.current.get(node);
    if (cached) return cached;
    const sorted = [...node.entries].sort((left, right) =>
      left.key < right.key ? -1 : left.key > right.key ? 1 : 0,
    );
    sortedEntries.current.set(node, sorted);
    return sorted;
  };

  const activeChildIndex = (
    node: Extract<JsonNode, { type: 'object' | 'array' }>,
    entries: readonly ObjectEntry[],
  ): number => {
    if (!activeMatchPath || activeMatchPath.length <= node.path.length) return -1;
    const depth = node.path.length;
    const pathAt = (path: JsonPath): boolean => {
      if (path.length <= depth) return false;
      for (let index = 0; index <= depth; index += 1) {
        if (path[index] !== activeMatchPath[index]) return false;
      }
      return true;
    };
    if (node.type === 'object') {
      return entries.findIndex((entry) => pathAt(entry.value.path));
    }
    return node.items.findIndex((item) => pathAt(item.path));
  };

  const windowFor = (
    id: string,
    total: number,
    activeIndex: number,
  ): { readonly start: number; readonly end: number } => {
    const custom = windows.get(id);
    if (custom && custom.matchId === activeMatchId) {
      return {
        start: Math.min(custom.start, total),
        end: Math.min(custom.end, total),
      };
    }
    if (total <= MAX_VISIBLE_CHILDREN) return { start: 0, end: total };
    if (activeIndex >= 0) {
      return {
        start: Math.max(0, activeIndex - WINDOW_RADIUS),
        end: Math.min(total, activeIndex + WINDOW_RADIUS + 1),
      };
    }
    return { start: 0, end: MAX_VISIBLE_CHILDREN };
  };

  const pageWindow = (
    id: string,
    current: { readonly start: number; readonly end: number },
    direction: 'earlier' | 'later',
  ): void => {
    setWindows((previous) => {
      const next = new Map(previous);
      next.set(id, {
        start: direction === 'earlier' ? Math.max(0, current.start - WINDOW_PAGE) : current.start,
        end: direction === 'later' ? current.end + WINDOW_PAGE : current.end,
        matchId: activeMatchId,
      });
      return next;
    });
  };

  const renderNode = (node: JsonNode, label: TreeNodeLabel | null, depth: number): JSX.Element => {
    const id = pathId(node.path);
    nodesByPath.current.set(id, node);
    const container = node.type === 'object' || node.type === 'array';
    const expanded = container ? isExpanded(node.path, depth) : false;
    const keyMatch = keyMatchIds.has(id);
    const valueMatch = valueMatchIds.has(id);
    const activeMatch = activeMatchId === id;
    const count = collectionSize(node);
    const unit =
      node.type === 'array'
        ? count === 1
          ? 'item'
          : 'items'
        : count === 1
          ? 'key'
          : 'keys';
    const scalar = container ? null : scalarDisplay(node);

    const children: JSX.Element[] = [];
    let moreBefore: JSX.Element | null = null;
    let moreAfter: JSX.Element | null = null;
    if (container && expanded) {
      if (node.type === 'object') {
        const entries = entriesFor(node);
        const index = activeChildIndex(node, entries);
        const range = windowFor(id, entries.length, index);
        if (range.start > 0) {
          moreBefore = (
            <div class="jl-tree-more">
              <button
                class="jl-link-btn"
                type="button"
                onClick={() => pageWindow(id, range, 'earlier')}
              >
                Show {range.start.toLocaleString()} earlier
              </button>
            </div>
          );
        }
        for (let entryIndex = range.start; entryIndex < range.end; entryIndex += 1) {
          const entry = entries[entryIndex];
          if (!entry) continue;
          children.push(renderNode(entry.value, { kind: 'key', text: entry.key }, depth + 1));
        }
        if (range.end < entries.length) {
          moreAfter = (
            <div class="jl-tree-more">
              <button
                class="jl-link-btn"
                type="button"
                onClick={() => pageWindow(id, range, 'later')}
              >
                Show {(entries.length - range.end).toLocaleString()} more
              </button>
            </div>
          );
        }
      } else {
        const index = activeChildIndex(node, []);
        const range = windowFor(id, node.items.length, index);
        if (range.start > 0) {
          moreBefore = (
            <div class="jl-tree-more">
              <button
                class="jl-link-btn"
                type="button"
                onClick={() => pageWindow(id, range, 'earlier')}
              >
                Show {range.start.toLocaleString()} earlier
              </button>
            </div>
          );
        }
        for (let itemIndex = range.start; itemIndex < range.end; itemIndex += 1) {
          const item = node.items[itemIndex];
          if (!item) continue;
          children.push(renderNode(item, { kind: 'index', text: String(itemIndex) }, depth + 1));
        }
        if (range.end < node.items.length) {
          moreAfter = (
            <div class="jl-tree-more">
              <button
                class="jl-link-btn"
                type="button"
                onClick={() => pageWindow(id, range, 'later')}
              >
                Show {(node.items.length - range.end).toLocaleString()} more
              </button>
            </div>
          );
        }
      }
    }

    return (
      <div
        key={node.start}
        class="jl-branch"
        role="treeitem"
        aria-level={depth + 1}
        aria-expanded={container ? expanded : undefined}
        data-path={id}
        tabIndex={focusedId === id ? 0 : -1}
        onFocus={() => setFocusedId(id)}
      >
        <div
          class={`jl-node-line${container ? ' is-container' : ''}${keyMatch ? ' is-key-match' : ''}${valueMatch ? ' is-value-match' : ''}${activeMatch ? ' is-active-match' : ''}`}
          style={{ paddingLeft: `${depth * 16}px` }}
          onClick={container ? () => onToggle(node.path, !expanded) : undefined}
        >
          <span
            class={`jl-twisty${container ? (expanded ? ' is-open' : '') : ' is-leaf'}`}
            aria-hidden="true"
          />
          {label ? (
            <span class={`jl-label jl-label-${label.kind}`}>
              {label.kind === 'index' ? `[${label.text}]` : label.text}
            </span>
          ) : (
            <span class="jl-label jl-label-root">$</span>
          )}
          {label ? <span class="jl-colon">:</span> : null}
          {container ? (
            <span class="jl-container-value">
              <span class="jl-brace">{node.type === 'object' ? '{' : '['}</span>
              {expanded ? null : (
                <span class="jl-brace">…{node.type === 'object' ? '}' : ']'}</span>
              )}
              <span class="jl-meta">
                {count} {unit}
              </span>
            </span>
          ) : (
            <span class={`jl-value ${scalar?.className ?? ''}`}>{scalar?.text}</span>
          )}
          <span class="jl-actions">
            <button
              class="jl-icon-btn"
              type="button"
              title="Copy value as JSON"
              aria-label={`Copy value at ${toJsonPath(node.path)}`}
              onClick={(event) => {
                event.stopPropagation();
                onCopyJson(node);
              }}
            >
              <CopyIcon size={13} />
            </button>
            <button
              class="jl-icon-btn jl-path-btn"
              type="button"
              title="Copy JSON path"
              aria-label={`Copy path ${toJsonPath(node.path)}`}
              onClick={(event) => {
                event.stopPropagation();
                onCopyPath(node.path);
              }}
            >
              $
            </button>
          </span>
        </div>
        {container && expanded && children.length > 0 ? (
          <div role="group" class="jl-group">
            {moreBefore}
            {children}
            {moreAfter}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div
      class="jl-tree"
      role="tree"
      aria-label="JSON document"
      aria-keyshortcuts="c p"
      ref={containerRef}
      onKeyDown={handleKeyDown}
    >
      {renderNode(root, null, 0)}
    </div>
  );
}
