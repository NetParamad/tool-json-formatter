import { describe, expect, it } from 'vitest';
import { detectJsonPage, isJsonContentType, looksLikeJson } from './detect';

describe('isJsonContentType', () => {
  it('accepts JSON media types with parameters', () => {
    expect(isJsonContentType('application/json; charset=utf-8')).toBe(true);
    expect(isJsonContentType('APPLICATION/JSON')).toBe(true);
    expect(isJsonContentType('application/problem+json')).toBe(true);
    expect(isJsonContentType('text/json')).toBe(true);
  });

  it('rejects other media types', () => {
    expect(isJsonContentType('text/html')).toBe(false);
    expect(isJsonContentType('application/javascript')).toBe(false);
    expect(isJsonContentType('')).toBe(false);
  });
});

describe('looksLikeJson', () => {
  it('recognises object and array shapes', () => {
    expect(looksLikeJson(' {"a":1} \n')).toBe(true);
    expect(looksLikeJson('[1,2]')).toBe(true);
  });

  it('rejects other text', () => {
    expect(looksLikeJson('')).toBe(false);
    expect(looksLikeJson('hello')).toBe(false);
    expect(looksLikeJson('{"a":1')).toBe(false);
    expect(looksLikeJson('{a:1}')).toBe(true);
  });
});

describe('detectJsonPage', () => {
  const base = {
    isTopFrame: true,
    contentType: 'text/html',
    bodyText: '{"a":1}',
    bodyElementCount: 1,
    onlyChildIsPre: true,
  };

  it('takes over a JSON content type', () => {
    expect(detectJsonPage({ ...base, contentType: 'application/json' })).toEqual({
      reason: 'content-type',
      text: '{"a":1}',
    });
  });

  it('takes over a single pre holding JSON', () => {
    expect(detectJsonPage(base)).toEqual({ reason: 'single-pre', text: '{"a":1}' });
  });

  it('leaves ordinary pages alone', () => {
    expect(detectJsonPage({ ...base, bodyText: '<h1>Hello</h1>' })).toBeNull();
    expect(detectJsonPage({ ...base, bodyElementCount: 2 })).toBeNull();
    expect(detectJsonPage({ ...base, onlyChildIsPre: false })).toBeNull();
  });

  it('never runs in sub-frames', () => {
    expect(detectJsonPage({ ...base, isTopFrame: false, contentType: 'application/json' })).toBeNull();
  });
});
