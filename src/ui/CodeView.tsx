import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { MAX_HIGHLIGHT_CHARS, tokenizeJson } from './highlight';

const LINE_HEIGHT = 18;
const OVERSCAN = 20;
const LARGE_LINE_HIGHLIGHT_CAP = 4_000;
const LINE_CACHE_LIMIT = 400;

/**
 * Colour one complete line. Lines come from `text.split('\n')`, so each one is a
 * whole line of the document and a JSON string can never continue past its end.
 * The cap keeps a single pathological line from dominating a scroll frame: only
 * the head is tokenized and the remainder is appended uncoloured.
 */
function highlightLine(line: string): JSX.Element {
  if (!line) return <>{' '}</>;
  const head =
    line.length > LARGE_LINE_HIGHLIGHT_CAP ? line.slice(0, LARGE_LINE_HIGHLIGHT_CAP) : line;
  const rest = line.slice(head.length);
  return (
    <>
      {tokenizeJson(head).map((token, index) => (
        <span key={index} class={`jl-token jl-token-${token.kind}`}>
          {token.text}
        </span>
      ))}
      {rest}
    </>
  );
}

export function CodeView({
  text,
  wrap = false,
}: {
  readonly text: string;
  readonly wrap?: boolean;
}) {
  const tokens = useMemo(() => tokenizeJson(text), [text]);
  const lines = useMemo(() => text.split('\n'), [text]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lineCache = useRef(new Map<number, JSX.Element>());
  const cacheText = useRef(text);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(600);
  const codeClass = wrap ? 'jl-code is-wrapped' : 'jl-code';

  // Clear during render, not in an effect: an effect runs after paint, which would
  // leave one frame of the previous document's colours on screen.
  if (cacheText.current !== text) {
    lineCache.current.clear();
    cacheText.current = text;
  }

  // A line's colouring never changes while its text does not, so a scroll frame only
  // pays for the lines that just entered the window. Dense lines cost ~0.7ms each,
  // which is why re-colouring the whole window on every scroll event is not viable.
  const renderLargeLine = (index: number): JSX.Element => {
    const cached = lineCache.current.get(index);
    if (cached) return cached;
    const rendered = highlightLine(lines[index] ?? '');
    if (lineCache.current.size >= LINE_CACHE_LIMIT) lineCache.current.clear();
    lineCache.current.set(index, rendered);
    return rendered;
  };

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const update = () => setViewportHeight(element.clientHeight);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setScrollTop(0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [text]);

  if (text.length > MAX_HIGHLIGHT_CHARS) {
    const start = Math.max(0, Math.floor(scrollTop / LINE_HEIGHT) - OVERSCAN);
    const end = Math.min(
      lines.length,
      Math.ceil((scrollTop + viewportHeight) / LINE_HEIGHT) + OVERSCAN,
    );
    return (
      <div class="jl-code-large">
        <div class="jl-code-notice">
          Large document — colours cover the visible lines only, for speed.
        </div>
        <div
          class="jl-code-scroll"
          ref={scrollRef}
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        >
          <div style={{ height: `${start * LINE_HEIGHT}px` }} />
          <pre class="jl-code jl-code-lines" aria-label="JSON source">
            {lines.slice(start, end).map((_, index) => (
              <div class="jl-code-line" key={start + index}>
                {renderLargeLine(start + index)}
              </div>
            ))}
          </pre>
          <div style={{ height: `${(lines.length - end) * LINE_HEIGHT}px` }} />
        </div>
      </div>
    );
  }

  return (
    <pre class={codeClass}>
      {tokens.map((token, index) => (
        <span key={index} class={`jl-token jl-token-${token.kind}`}>
          {token.text}
        </span>
      ))}
    </pre>
  );
}
