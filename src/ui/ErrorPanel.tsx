import type { ParseError } from '../core';

interface ErrorPanelProps {
  readonly error: ParseError;
  readonly canRepair: boolean;
  readonly repairKinds: readonly string[];
  readonly onRepair: () => void;
}

function caretLine(lineText: string, column: number): string {
  const prefix = lineText.slice(0, Math.max(column - 1, 0)).replace(/[^\t]/g, ' ');
  return `${prefix}^`;
}

export function ErrorPanel({ error, canRepair, repairKinds, onRepair }: ErrorPanelProps) {
  return (
    <div class="jl-error" role="alert">
      <div class="jl-error-head">
        <span class="jl-error-title">Invalid JSON</span>
        <span class="jl-error-location">
          Line {error.line}, column {error.column}
        </span>
      </div>
      <p class="jl-error-message">{error.message}</p>
      {error.lineText ? (
        <pre class="jl-error-excerpt">
          <code>
            {error.lineText}
            {'\n'}
            {caretLine(error.lineText, error.column)}
          </code>
        </pre>
      ) : null}
      <div class="jl-error-actions">
        <button class="jl-btn jl-btn-primary" type="button" onClick={onRepair} disabled={!canRepair}>
          Repair JSON
        </button>
        {canRepair && repairKinds.length > 0 ? (
          <span class="jl-error-hint">Will repair: {repairKinds.join(', ')}</span>
        ) : (
          <span class="jl-error-hint">No automatic repair is available for this error.</span>
        )}
      </div>
    </div>
  );
}
