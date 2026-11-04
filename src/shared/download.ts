export function downloadText(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadFilename(sourceName?: string): string {
  if (!sourceName) return 'formatted.json';

  try {
    const url = new URL(sourceName);
    const last = url.pathname.split('/').filter(Boolean).pop();
    if (last) return last.endsWith('.json') ? last : `${last}.json`;
  } catch {
    const base = sourceName.split('/').filter(Boolean).pop();
    if (base) return base.endsWith('.json') ? base : `${base}.json`;
  }

  return 'formatted.json';
}
