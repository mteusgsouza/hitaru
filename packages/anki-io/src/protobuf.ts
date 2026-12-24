/** Leitor mínimo de protobuf: o Anki guarda assim os tipos de nota desde o schema 15. */
export class ProtoMessage {
  private readonly values = new Map<number, (number | Uint8Array)[]>();
  private at = 0;

  constructor(private readonly bytes: Uint8Array) {
    while (this.at < bytes.length) this.readField();
  }

  text = (field: number): string => {
    const value = this.last(field);
    return value instanceof Uint8Array ? new TextDecoder().decode(value) : '';
  };

  number = (field: number): number => {
    const value = this.last(field);
    return typeof value === 'number' ? value : 0;
  };

  count = (field: number): number => this.values.get(field)?.length ?? 0;

  private last = (field: number) => this.values.get(field)?.at(-1);

  private readField(): void {
    const tag = this.varint();
    const value = this.readValue(tag % 8);
    const field = Math.floor(tag / 8);
    this.values.set(field, [...(this.values.get(field) ?? []), value]);
  }

  private readValue(wire: number): number | Uint8Array {
    if (wire === 0) return this.varint();
    if (wire === 2) return this.take(this.varint());
    if (wire === 1) return this.take(8);
    if (wire === 5) return this.take(4);
    throw new Error(`protobuf: tipo ${wire} desconhecido`);
  }

  private take(length: number): Uint8Array {
    const end = this.at + length;
    if (end > this.bytes.length) throw new Error('protobuf: mensagem cortada');
    const slice = this.bytes.subarray(this.at, end);
    this.at = end;
    return slice;
  }

  private varint(): number {
    let value = 0;
    for (let scale = 1; ; scale *= 128) {
      const byte = this.bytes[this.at++];
      if (byte === undefined) throw new Error('protobuf: mensagem cortada');
      value += (byte & 127) * scale;
      if (byte < 128) return value;
    }
  }
}
