/** Porta para os dados de ordem dos traços. */
export interface HandwritingLibrary {
  /** Todos os caracteres de `text` têm traços conhecidos? */
  canWrite(text: string): boolean;
}
