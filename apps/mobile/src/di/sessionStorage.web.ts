/** Na web, o localStorage basta: evita abrir um segundo banco em wasm. */
export const sessionStorage = window.localStorage;
