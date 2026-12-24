import type { FileExchange } from '@hitaru/core';
import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

const MIME = 'application/octet-stream';

/** Seletor de documentos e folha de compartilhamento do sistema. */
export const fileExchange: FileExchange = {
  async pick() {
    // O Android não conhece a extensão .apkg: filtrar por tipo esconderia os arquivos.
    const { assets } = await getDocumentAsync({ type: '*/*' });
    const asset = assets?.[0];
    if (!asset) return null;
    const copy = new File(asset.uri);
    try {
      return { name: asset.name, bytes: await copy.bytes() };
    } finally {
      copy.delete();
    }
  },

  async deliver({ name, bytes }) {
    const file = new File(Paths.cache, name);
    file.create({ overwrite: true });
    await file.write(bytes);
    await shareAsync(file.uri, { mimeType: MIME, dialogTitle: name });
  },
};
