import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { MAX_HIGHLIGHT_CHARS, tokenizeJson } from './highlight';

const LINE_HEIGHT = 18;
const OVERSCAN = 20;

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
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(600);
  const codeClass = wrap ? 'jl-code is-wrapped' : 'jl-code';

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
          Large document — syntax highlighting is off for speed.
        </div>
        <div
          class="jl-code-scroll"
          ref={scrollRef}
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        >
          <div style={{ height: `${start * LINE_HEIGHT}px` }} />
          <pre class="jl-code jl-code-lines" aria-label="JSON source">
            {lines.slice(start, end).map((line, index) => (
              <div class="jl-code-line" key={start + index}>
                {line || ' '}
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
