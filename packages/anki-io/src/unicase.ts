const bytesOf = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));

const UNICASE = bytesOf('unicase');
const NOCASE = bytesOf('nocase ');
const COLLATE = 'collate ';

const matchesAt = (bytes: Uint8Array, at: number, expected: Uint8Array) => expected.every((b, i) => bytes[at + i] === b);

const textBefore = (bytes: Uint8Array, at: number) =>
  String.fromCharCode(...bytes.subarray(Math.max(0, at - COLLATE.length), at)).toLowerCase();

/**
 * As coleções atuais declaram nomes com `COLLATE unicase`, que só existe dentro do Anki: alguns SQLite
 * (o da web, por exemplo) nem leem essas tabelas. Troca no próprio arquivo por `nocase`, que tem todos
 * eles; o tamanho é o mesmo, então nada muda de lugar.
 */
export function withoutUnicase(collection: Uint8Array): Uint8Array {
  const bytes = collection.slice();
  for (let at = bytes.indexOf(UNICASE[0]!); at >= 0; at = bytes.indexOf(UNICASE[0]!, at + 1)) {
    if (matchesAt(bytes, at, UNICASE) && textBefore(bytes, at) === COLLATE) bytes.set(NOCASE, at);
  }
  return bytes;
}
