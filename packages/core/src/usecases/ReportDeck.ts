import type { CatalogGateway, DeckReport } from '../catalog/CatalogGateway';
import { DomainError } from '../shared/errors';

export const MAX_REPORT_DETAILS = 1000;

/** Avisa a moderação sobre um deck da comunidade. Denunciar de novo atualiza a denúncia anterior. */
export class ReportDeck {
  constructor(private readonly deps: { catalog: CatalogGateway }) {}

  async execute(report: DeckReport): Promise<void> {
    const details = report.details.trim().slice(0, MAX_REPORT_DETAILS);
    // Sem apontar a obra, a moderação não tem como conferir.
    if (report.reason === 'copyright' && !details) {
      throw new DomainError('missing_details', 'Conte de qual obra é o conteúdo.');
    }
    await this.deps.catalog.report({ ...report, details });
  }
}
