import { render } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { CodeView } from './CodeView';

describe('CodeView', () => {
  it('virtualizes very large documents', () => {
    const text = Array.from({ length: 100_000 }, (_, index) => `{"i":${index}}`).join('\n');
    const { container } = render(<CodeView text={text} />);

    expect(container.querySelector('.jl-code-notice')?.textContent).toContain(
      'colours cover the visible lines only',
    );
    expect(container.querySelectorAll('.jl-code-line').length).toBeLessThan(100);
  });

  it('colours the virtualized window instead of rendering plain text', () => {
    const text = Array.from({ length: 100_000 }, (_, index) => `{"i":${index}}`).join('\n');
    const { container } = render(<CodeView text={text} />);

    expect(container.querySelectorAll('.jl-token-key').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('.jl-token-number').length).toBeGreaterThan(0);
  });
});
