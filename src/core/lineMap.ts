export interface SourcePosition {
  readonly line: number;
  readonly column: number;
}

export class LineMap {
  private readonly starts: number[];

  constructor(private readonly text: string) {
    const starts = [0];
    for (let index = 0; index < text.length; index += 1) {
      const code = text.charCodeAt(index);
      if (code === 10) {
        starts.push(index + 1);
      } else if (code === 13 && text.charCodeAt(index + 1) !== 10) {
        starts.push(index + 1);
      }
    }
    this.starts = starts;
  }

  position(offset: number): SourcePosition {
    const clamped = Math.min(Math.max(offset, 0), this.text.length);
    let low = 0;
    let high = this.starts.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if ((this.starts[middle] ?? 0) <= clamped) {
        low = middle;
      } else {
        high = middle - 1;
      }
    }
    const lineStart = this.starts[low] ?? 0;
    return { line: low + 1, column: clamped - lineStart + 1 };
  }

  lineText(offset: number): string {
    const { line } = this.position(offset);
    const lineStart = this.starts[line - 1] ?? 0;
    let lineEnd = this.text.indexOf('\n', lineStart);
    if (lineEnd < 0) lineEnd = this.text.length;
    if (lineEnd > lineStart && this.text.charCodeAt(lineEnd - 1) === 13) {
      lineEnd -= 1;
    }
    return this.text.slice(lineStart, lineEnd);
  }
}
