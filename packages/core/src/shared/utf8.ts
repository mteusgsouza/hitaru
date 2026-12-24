/** Existe em todos os motores em que o app roda, mas faz parte dos tipos do DOM, que o core não usa. */
declare const TextEncoder: new () => { encode(text: string): Uint8Array };

export const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
