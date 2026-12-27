/** Quantas letras do começo os dois textos têm em comum. */
export function sharedStart(a: string, b: string): number {
  let count = 0;
  while (count < a.length && a[count] === b[count]) count++;
  return count;
}
