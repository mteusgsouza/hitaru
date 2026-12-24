import type { ReportPrinter } from '@hitaru/core';
import { reportBody, reportName } from '@/printing/reportHtml';
import { REPORT_STYLES } from '@/printing/reportStyles';

const ID = 'hitaru-report';

/** Na tela, o relatório fica escondido; no papel, só ele aparece. As regras da página do app a deixam sem rolagem. */
const PRINT_ONLY = `
#${ID} { display: none; }
@media print {
  html, body { height: auto !important; overflow: visible !important; background: none !important; }
  body > *:not(#${ID}) { display: none !important; }
  #${ID} { display: block; }
}`;

function mount(body: string): void {
  document.getElementById(ID)?.remove();
  const root = document.createElement('div');
  root.id = ID;
  root.innerHTML = `<style>${REPORT_STYLES}${PRINT_ONLY}</style>${body}`;
  document.body.append(root);
}

/**
 * A janela de impressão do navegador ou do app desktop, onde se escolhe "Salvar como PDF".
 * Imprime a própria página, e não um iframe: é o único jeito que o app do macOS aceita.
 */
export const reportPrinter: ReportPrinter = {
  async print(report) {
    mount(reportBody(report));
    await document.fonts.ready;
    // O navegador usa o título da página como nome do arquivo.
    const title = document.title;
    window.addEventListener('afterprint', () => void (document.title = title), { once: true });
    document.title = reportName(report);
    // No macOS o Tauri troca esta função por uma que devolve uma promessa.
    await (window.print() as unknown as Promise<void> | undefined);
  },
};
