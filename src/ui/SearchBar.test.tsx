import { fireEvent, render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

function renderSearchBar(overrides: Partial<Parameters<typeof SearchBar>[0]> = {}) {
  const props = {
    value: 'one',
    onChange: vi.fn(),
    activeIndex: 0,
    matchCount: 2,
    total: 2,
    truncated: false,
    caseSensitive: false,
    wholeWord: false,
    regex: false,
    invalidRegex: false,
    inputRef: { current: null },
    onNext: vi.fn(),
    onPrevious: vi.fn(),
    onToggleCase: vi.fn(),
    onToggleWholeWord: vi.fn(),
    onToggleRegex: vi.fn(),
    onExpandAll: vi.fn(),
    onCollapseAll: vi.fn(),
    ...overrides,
  };
  return { props, ...render(<SearchBar {...props} />) };
}

describe('SearchBar', () => {
  it('shows the current match position and navigates', () => {
    const { props } = renderSearchBar();

    expect(screen.getByText('1 of 2')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next match' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous match' }));

    expect(props.onNext).toHaveBeenCalledOnce();
    expect(props.onPrevious).toHaveBeenCalledOnce();
  });

  it('navigates with Enter and Shift+Enter', () => {
    const { props } = renderSearchBar();
    const input = screen.getByLabelText('Search keys and values');

    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });

    expect(props.onNext).toHaveBeenCalledOnce();
    expect(props.onPrevious).toHaveBeenCalledOnce();
  });

  it('toggles case and whole-word matching', () => {
    const { props } = renderSearchBar();

    fireEvent.click(screen.getByRole('button', { name: 'Match case' }));
    fireEvent.click(screen.getByRole('button', { name: 'Match whole word' }));
    fireEvent.click(screen.getByRole('button', { name: 'Use regular expression' }));

    expect(props.onToggleCase).toHaveBeenCalledOnce();
    expect(props.onToggleWholeWord).toHaveBeenCalledOnce();
    expect(props.onToggleRegex).toHaveBeenCalledOnce();
  });

  it('clears the query with Escape', () => {
    const { props } = renderSearchBar();

    fireEvent.keyDown(screen.getByLabelText('Search keys and values'), { key: 'Escape' });

    expect(props.onChange).toHaveBeenCalledWith('');
  });

  it('disables navigation when nothing matches', () => {
    renderSearchBar({ matchCount: 0, total: 0 });

    expect(screen.getByText('No matches')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Next match' }).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('button', { name: 'Previous match' }).hasAttribute('disabled')).toBe(
      true,
    );
  });

  it('reports an invalid regular expression', () => {
    renderSearchBar({ matchCount: 0, total: 0, regex: true, invalidRegex: true });

    expect(screen.getByText('Invalid regex')).toBeTruthy();
  });
});
