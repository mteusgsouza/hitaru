/** O Metro entrega arquivos .wasm como a URL do asset. */
declare module '*.wasm' {
  const url: string;
  export default url;
}
