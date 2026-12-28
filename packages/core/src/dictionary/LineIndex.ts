/** Separa as linhas. Nenhum texto tem este caractere, nem depois de normalizado. */
const END = '\u0001';

/** Muitas linhas num texto só: procurar nele é bem mais rápido do que em uma por uma. */
export class LineIndex {
  private readonly text: string;
  /** Onde cada linha começa. */
  private readonly starts: number[] = [];

  /** `clean` prepara o texto todo de uma vez, bem mais rápido do que linha por linha. */
  constructor(lines: readonly string[], clean: (text: string) => string) {
    this.text = clean(END + lines.join(END) + END);
    for (let at = 0; at >= 0 && at < this.text.length - 1; at = this.text.indexOf(END, at + 1)) this.starts.push(at);
  }

  /** O número das linhas que têm o trecho, em ordem. */
  linesWith(part: string): number[] {
    const found: number[] = [];
    for (let at = this.text.indexOf(part); at >= 0;) {
      const line = this.lineAt(at);
      found.push(line);
      const next = this.starts[line + 1];
      at = next === undefined ? -1 : this.text.indexOf(part, next);
    }
    return found;
  }

  private lineAt(at: number): number {
    let low = 0;
    let high = this.starts.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (this.starts[middle]! <= at) low = middle;
      else high = middle - 1;
    }
    return low;
  }
}
