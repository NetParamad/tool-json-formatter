import type { RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, MoreIcon, SearchIcon } from './icons';

interface SearchBarProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly activeIndex: number;
  readonly matchCount: number;
  readonly total: number;
  readonly truncated: boolean;
  readonly caseSensitive: boolean;
  readonly wholeWord: boolean;
  readonly regex: boolean;
  readonly invalidRegex: boolean;
  readonly inputRef: RefObject<HTMLInputElement | null>;
  readonly onNext: () => void;
  readonly onPrevious: () => void;
  readonly onToggleCase: () => void;
  readonly onToggleWholeWord: () => void;
  readonly onToggleRegex: () => void;
  readonly onExpandAll: () => void;
  readonly onCollapseAll: () => void;
}

export function SearchBar({
  value,
  onChange,
  activeIndex,
  matchCount,
  total,
  truncated,
  caseSensitive,
  wholeWord,
  regex,
  invalidRegex,
  inputRef,
  onNext,
  onPrevious,
  onToggleCase,
  onToggleWholeWord,
  onToggleRegex,
  onExpandAll,
  onCollapseAll,
}: SearchBarProps) {
  const hasQuery = value.trim().length > 0;
  const [optionsOpen, setOptionsOpen] = useState(false);
  const optionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!optionsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (!optionsRef.current?.contains(target)) setOptionsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOptionsOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [optionsOpen]);

  const current = matchCount === 0 ? 0 : Math.min(activeIndex + 1, matchCount);
  const countLabel = !hasQuery
    ? ''
    : invalidRegex
      ? 'Invalid regex'
      : total === 0
        ? 'No matches'
        : `${current} of ${matchCount}${truncated ? ` · ${total} total` : ''}`;

  return (
    <div class="jl-search">
      <div class="jl-search-field">
        <SearchIcon />
        <input
          ref={inputRef}
          type="search"
          value={value}
          placeholder="Search keys and values"
          aria-label="Search keys and values"
          spellcheck={false}
          onInput={(event) => onChange((event.currentTarget as HTMLInputElement).value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (event.shiftKey) onPrevious();
              else onNext();
              return;
            }
            if (event.key === 'Escape') {
              event.preventDefault();
              onChange('');
              (event.currentTarget as HTMLInputElement).blur();
            }
          }}
        />
        {value.length > 0 ? (
          <button
            class="jl-icon-btn jl-search-clear"
            type="button"
            title="Clear search"
            aria-label="Clear search"
            onClick={() => onChange('')}
          >
            <CloseIcon size={12} />
          </button>
        ) : null}
      </div>
      <div class="jl-search-options">
        <button
          class={`jl-search-toggle${caseSensitive ? ' is-active' : ''}`}
          type="button"
          title="Match case"
          aria-label="Match case"
          aria-pressed={caseSensitive}
          onClick={onToggleCase}
        >
          Aa
        </button>
        <button
          class={`jl-search-toggle${wholeWord ? ' is-active' : ''}`}
          type="button"
          title="Match whole word"
          aria-label="Match whole word"
          aria-pressed={wholeWord}
          onClick={onToggleWholeWord}
        >
          ab
        </button>
        <button
          class={`jl-search-toggle${regex ? ' is-active' : ''}`}
          type="button"
          title="Use regular expression"
          aria-label="Use regular expression"
          aria-pressed={regex}
          onClick={onToggleRegex}
        >
          .*
        </button>
      </div>
      <span class="jl-search-count" aria-live="polite">
        {countLabel}
      </span>
      <div class="jl-search-nav" role="group" aria-label="Search navigation">
        <button
          class="jl-icon-btn"
          type="button"
          title="Previous match (Shift+Enter)"
          aria-label="Previous match"
          disabled={matchCount === 0}
          onClick={onPrevious}
        >
          <ChevronUpIcon size={13} />
        </button>
        <button
          class="jl-icon-btn"
          type="button"
          title="Next match (Enter)"
          aria-label="Next match"
          disabled={matchCount === 0}
          onClick={onNext}
        >
          <ChevronDownIcon size={13} />
        </button>
      </div>
      <div class="jl-search-more" ref={optionsRef}>
        <button
          class="jl-icon-btn"
          type="button"
          title="Tree options"
          aria-label="Tree options"
          aria-haspopup="true"
          aria-expanded={optionsOpen}
          onClick={() => setOptionsOpen((open) => !open)}
        >
          <MoreIcon size={13} />
        </button>
        {optionsOpen ? (
          <div class="jl-popover jl-search-popover" role="group" aria-label="Tree options">
            <button
              class="jl-popover-action"
              type="button"
              onClick={() => {
                onExpandAll();
                setOptionsOpen(false);
              }}
            >
              Expand all
            </button>
            <button
              class="jl-popover-action"
              type="button"
              onClick={() => {
                onCollapseAll();
                setOptionsOpen(false);
              }}
            >
              Collapse all
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
