import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// import.meta.url is not a file: URL under the jsdom test environment.
const CSS = readFileSync(resolve(process.cwd(), 'src/ui/styles.css'), 'utf8');

interface CssRule {
  readonly selectors: readonly string[];
  readonly body: string;
}

/** Top-level rules only; the viewer sheet has no nested declaration blocks. */
function rules(css: string): CssRule[] {
  const out: CssRule[] = [];
  let index = 0;
  let preludeStart = 0;
  while (index < css.length) {
    if (css.startsWith('/*', index)) {
      const end = css.indexOf('*/', index + 2);
      index = end === -1 ? css.length : end + 2;
      continue;
    }
    if (css[index] === '{') {
      const prelude = css.slice(preludeStart, index);
      const close = css.indexOf('}', index);
      out.push({
        selectors: prelude
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean),
        body: css.slice(index + 1, close === -1 ? css.length : close),
      });
      index = close === -1 ? css.length : close + 1;
      preludeStart = index;
      continue;
    }
    index += 1;
  }
  return out;
}

const RULES = rules(CSS);

describe('viewer stylesheet', () => {
  it('parses into rules with balanced braces', () => {
    expect((CSS.match(/\{/g) ?? []).length).toBe((CSS.match(/\}/g) ?? []).length);
    expect(RULES.length).toBeGreaterThan(50);
  });

  it('never applies the visually-hidden payload to a visible pane class', () => {
    // A truncated selector list once merged `.jl-code` into the `.jl-visually-hidden`
    // rule, clipping every value in the Formatted and Raw views to 1px. jsdom does not
    // load this sheet, so nothing else in the suite can catch it.
    const visible = new Set(['.jl-code', '.jl-code-line', '.jl-input', '.jl-view']);
    const offenders = RULES.filter(
      (rule) =>
        rule.selectors.some((selector) => visible.has(selector)) &&
        /clip:\s*rect|position:\s*absolute|width:\s*1px/.test(rule.body),
    );
    expect(offenders.map((rule) => rule.selectors.join(', '))).toEqual([]);
  });

  it('keeps the visual-hiding rule itself, so screen-reader text stays hidden', () => {
    const rule = RULES.find((candidate) => candidate.selectors.includes('.jl-visually-hidden'));
    expect(rule).toBeDefined();
    expect(rule?.body).toContain('clip');
  });

  it('lays out the formatting option fields as labelled controls', () => {
    const field = RULES.find((rule) => rule.selectors.includes('.jl-field'));
    expect(field).toBeDefined();
    expect(field?.body).toContain('flex-direction: column');
    expect(RULES.some((rule) => rule.selectors.includes('.jl-field select'))).toBe(true);
  });

  it('keeps the ported grid background layers', () => {
    const lines = RULES.find((rule) => rule.selectors.includes('.jl-grid-lines'));
    const fade = RULES.find((rule) => rule.selectors.includes('.jl-grid-fade'));
    expect(lines?.body).toContain('linear-gradient');
    expect(lines?.body).toContain('40px 40px');
    expect(fade?.body).toContain('radial-gradient');
    expect(RULES.some((rule) => rule.selectors.includes('.jl-grid-content'))).toBe(true);
    expect(RULES.some((rule) => rule.selectors.includes('.jl-grid-page'))).toBe(true);
  });
});
