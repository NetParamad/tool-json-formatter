import type { DocumentStats, DuplicateKey } from '../core';
import { toJsonPath } from '../core';

interface StatsFooterProps {
  readonly stats: DocumentStats;
  readonly duplicates: readonly DuplicateKey[];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function StatsFooter({ stats, duplicates }: StatsFooterProps) {
  return (
    <footer class="jl-stats">
      <div class="jl-stats-row">
        <span>{formatBytes(stats.bytes)}</span>
        <span>{countLabel(stats.keys, 'key')}</span>
        <span>{countLabel(stats.objects, 'object')}</span>
        <span>{countLabel(stats.arrays, 'array')}</span>
        <span>depth {stats.maxDepth}</span>
        <span>
          {countLabel(stats.strings, 'string')} · {countLabel(stats.numbers, 'number')} ·{' '}
          {countLabel(stats.booleans, 'boolean')} · {countLabel(stats.nulls, 'null')}
        </span>
        {duplicates.length > 0 ? (
          <span
            class="jl-duplicate-badge"
            title="Duplicate keys are preserved; other parsers usually discard them"
          >
            {duplicates.length} duplicate {duplicates.length === 1 ? 'key' : 'keys'}
          </span>
        ) : null}
      </div>
      {duplicates.length > 0 ? (
        <details class="jl-duplicates">
          <summary>Show duplicate key paths</summary>
          <ul>
            {duplicates.map((duplicate) => (
              <li key={`${duplicate.line}-${duplicate.column}-${duplicate.key}`}>
                <code>{toJsonPath(duplicate.path)}</code> at line {duplicate.line}, column{' '}
                {duplicate.column} (first seen line {duplicate.firstLine}, column{' '}
                {duplicate.firstColumn})
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </footer>
  );
}
