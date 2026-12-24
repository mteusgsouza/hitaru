import { ExportStudyReport, periodAt, type ReportDocument } from '@hitaru/core';
import { aReviewLog, anEntry, anExam, makeTestContext } from '@hitaru/core/testing';
import { CSV_LABELS } from '@/shared/activityLabels';
import { html } from './html';
import { reportBody, reportName, reportPage } from './reportHtml';

const dec = (day: number) => new Date(2026, 11, day, 9);

async function documentOf(period: 'month' | 'year', filled = true): Promise<ReportDocument> {
  const ctx = makeTestContext();
  if (filled) {
    await ctx.reviewLogs.append(aReviewLog(dec(19)));
    await ctx.immersion.save(anEntry('e1', dec(19), { title: '<img src=x onerror=alert(1)>' }));
    await ctx.exams.save(anExam('s1', dec(19)));
  }
  await new ExportStudyReport({ ...ctx, cloud: null, csvLabels: CSV_LABELS }).execute(periodAt(period, dec(20)), 'pdf');
  return ctx.printer.printed[0]!;
}

describe('PDF', () => {
  it('escapa texto do usuário e mantém a marcação própria', () => {
    expect(html`<b>${'<i>"&'}</b>${html`<hr>`}${[html`<p>${1}</p>`]}`.text).toBe('<b>&lt;i&gt;&quot;&amp;</b><hr><p>1</p>');
  });

  it('traz resumo, calendário, modos e simulados', async () => {
    const document = await documentOf('month');
    const body = reportBody(document);
    expect(body).not.toContain('<img');
    expect(body).toContain('&lt;img src=x');
    for (const text of ['Dezembro 2026', '1 a 20 de dezembro', 'Reconhecer', 'Simulados N5', '70%', 'Gerado em 20/12/2026']) {
      expect(body).toContain(text);
    }
    expect(reportName(document)).toBe('Hitaru - Dezembro 2026');
    expect(reportPage(document)).toMatch(/^<!doctype html>/);
  });

  it('no ano, mostra os doze meses em grade compacta', async () => {
    const body = reportBody(await documentOf('year'));
    expect(body.match(/class="month"/g)).toHaveLength(12);
    expect(body).toContain('class="months"');
  });

  it('período vazio ainda gera um documento', async () => {
    const body = reportBody(await documentOf('month', false));
    expect(body).toContain('Nenhum registro no diário.');
    expect(body).not.toMatch(/NaN|undefined|Infinity/);
  });
});
