import type { ReportPrinter } from '@hitaru/core';
import { File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { reportName, reportPage } from '@/printing/reportHtml';

/** Gera o PDF no aparelho e abre a folha de compartilhamento. */
export const reportPrinter: ReportPrinter = {
  async print(document) {
    const { uri } = await printToFileAsync({ html: reportPage(document) });
    const pdf = new File(uri);
    const named = new File(Paths.cache, `${reportName(document)}.pdf`);
    named.create({ overwrite: true });
    await named.write(await pdf.bytes());
    pdf.delete();
    await shareAsync(named.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: named.name });
  },
};
