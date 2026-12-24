/** Contorno de uma onda de ponta a ponta, fechado embaixo: serve para pintar o mar. */
export function seaWave(width: number, bottom: number, wave: { y: number; height: number; length: number; shift?: number }): string {
  const { y, height, length, shift = 0 } = wave;
  const start = shift - length;
  let x = start + length / 2;
  let path = `M${start} ${y}Q${start + length / 4} ${y - height} ${x} ${y}`;
  while (x < width) {
    x += length / 2;
    path += `T${x} ${y}`;
  }
  return `${path}V${bottom}H${start}Z`;
}
