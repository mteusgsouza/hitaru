import type { FileExchange } from '@hitaru/core';
import { getDocumentAsync } from 'expo-document-picker';

/** No navegador: escolher do disco e baixar. */
export const fileExchange: FileExchange = {
  async pick() {
    const { assets } = await getDocumentAsync({ type: '*/*', base64: false });
    const file = assets?.[0]?.file;
    return file ? { name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) } : null;
  },

  async deliver({ name, bytes }) {
    const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/octet-stream' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    // O navegador ainda lê o endereço logo depois do clique.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
};
