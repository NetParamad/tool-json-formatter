export function isJsonContentType(contentType: string): boolean {
  const mime = (contentType.split(';')[0] ?? '').trim().toLowerCase();
  if (mime.length === 0) return false;
  return (
    mime === 'application/json' ||
    mime === 'text/json' ||
    mime === 'application/x-json' ||
    mime.endsWith('+json')
  );
}

export function looksLikeJson(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length === 0) return false;
  const first = trimmed.charAt(0);
  const last = trimmed.charAt(trimmed.length - 1);
  return (first === '{' && last === '}') || (first === '[' && last === ']');
}

export interface PageDetectionInput {
  readonly isTopFrame: boolean;
  readonly contentType: string;
  readonly bodyText: string;
  readonly bodyElementCount: number;
  readonly onlyChildIsPre: boolean;
}

export type DetectionReason = 'content-type' | 'single-pre';

export interface PageDetection {
  readonly reason: DetectionReason;
  readonly text: string;
}

export function detectJsonPage(input: PageDetectionInput): PageDetection | null {
  if (!input.isTopFrame) return null;
  if (isJsonContentType(input.contentType)) {
    return { reason: 'content-type', text: input.bodyText };
  }
  if (input.bodyElementCount === 1 && input.onlyChildIsPre && looksLikeJson(input.bodyText)) {
    return { reason: 'single-pre', text: input.bodyText };
  }
  return null;
}
