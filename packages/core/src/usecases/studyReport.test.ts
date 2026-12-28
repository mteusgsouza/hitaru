import { beforeEach, describe, expect, it } from 'vitest';
import type { CardId, TrainingPlanId } from '../shared/ids';
import { periodAt } from '../reports/periods';
import { aPhrase, aReviewLog, anEntry, anExam, anOfficialDeck, makeTestContext, type TestContext } from '../testing';
import { ExportStudyReport } from './ExportStudyReport';
import { GetAgenda } from './GetAgenda';
import { GetDayActivity } from './GetDayActivity';
import { GetDeckOverviews } from './GetDeckOverviews';
import { GetStudyCalendar } from './GetStudyCalendar';
import { GetStudyReport } from './GetStudyReport';
import { GetTodaySummary } from './GetTodaySummary';

declare const TextDecoder: new (label: string, options: { ignoreBOM: boolean }) => { decode(bytes: Uint8Array): string };

const MIN = 60_000;
const dec = (day: number, hour = 9, minute = 0) => new Date(2026, 11, day, hour, minute);
let ctx: TestContext;

/**
 * Hoje é domingo, 20/12/2026, 10:00. Dezembro, à mão:
 * dia 1: 30 s (0h00) · dia 15: diário 35 min · dia 19: 30 s + 60 s (era 1 h) + ouvir 15 s, série 25 min,
 * simulado 10 min, frase · dia 20: simulado antigo, sem tempo.
 * Cards 2 min 15 s, imersão 60 min, simulado 10 min; 4 dias ativos.
 */
beforeEach(async () => {
  ctx = makeTestContext();
  await ctx.decks.save(anOfficialDeck());
  await ctx.reviewLogs.appendMany([
    aReviewLog(new Date(2026, 10, 30, 23, 59)),
    aReviewLog(dec(1, 0, 0), { phaseBefore: 'new' }),
    aReviewLog(dec(19, 8)),
    aReviewLog(dec(19, 9), { durationMs: 60 * MIN, rating: 'again', cardId: 'c2' as CardId }),
    aReviewLog(dec(19, 23, 59), { durationMs: 15_000, template: 'listening', phaseBefore: 'new' }),
  ]);
  // Registrado no dia 20, mas visto no dia 15.
  await ctx.immersion.save(anEntry('e1', dec(15, 21), { minutes: 35, kind: 'manga', title: 'Yotsuba&!', comprehension: 'most', createdAt: dec(20) }));
  await ctx.immersion.save(anEntry('e2', dec(19, 21), { minutes: 25, kind: 'series', title: '=Diner', comprehension: null }));
  await ctx.phrases.saveMany([aPhrase('f1', 'e2', dec(20)), aPhrase('f2', 'outro', dec(20))]);
  await ctx.exams.save(anExam('s1', dec(19, 15)));
  await ctx.exams.save(anExam('s0', dec(20, 8), { durationMs: null, level: 'N4' }));
  await ctx.challenges.saveMany([{
    week: '2026-12-14', position: 0, type: 'sentences', theme: null, variant: 0,
    sentences: [{ text: '見ました; "はい"', writtenAt: dec(19, 16) }],
  }]);
});

const report = (day = ctx.clock.now(), period: 'week' | 'month' | 'year' = 'month', template?: 'listening') =>
  new GetStudyReport(ctx).execute(periodAt(period, day), template);

describe('GetStudyReport', () => {
  it('soma o tempo com teto por resposta e compara com o mesmo trecho do mês anterior', async () => {
    const { totals, compared, span } = await report();
    expect(totals).toEqual({ cardsMs: 2.25 * MIN, immersionMs: 60 * MIN, examsMs: 10 * MIN, totalMs: 72.25 * MIN, activeDays: 4 });
    expect(span.end).toEqual(dec(21, 0));
    // 30/11 fica fora de 1 a 20/11.
    expect(compared.totals.totalMs).toBe(0);
    expect((await report(new Date(2026, 10, 5))).totals).toMatchObject({ cardsMs: 30_000, activeDays: 1 });
  });

  it('semana e ano recortam pelos dias certos', async () => {
    expect((await report(undefined, 'week')).totals).toMatchObject({ cardsMs: 1.75 * MIN, activeDays: 3 });
    expect((await report(undefined, 'year')).totals).toMatchObject({ cardsMs: 2.75 * MIN, activeDays: 5 });
  });

  it('resume a imersão por tipo, obra e compreensão', async () => {
    const { immersion } = await report();
    expect(immersion).toMatchObject({
      entries: 2,
      byKind: [{ kind: 'manga', minutes: 35 }, { kind: 'series', minutes: 25 }],
      works: [{ title: 'Yotsuba&!' }, { title: '=Diner' }],
      comprehension: [{ start: dec(14, 0), most: 1, some: 0, little: 0 }],
      phrases: 1,
    });
  });

  it('mostra um modo por vez, sem misturar respostas nem retenção', async () => {
    const { templates, study } = await report();
    expect(templates).toEqual(['recognition', 'listening']);
    expect(study).toMatchObject({ template: 'recognition', timeMs: 2 * MIN, answers: 3, newCards: 1, retention: 0.5 });
    expect(study?.bars.map((b) => b.answers)).toEqual([1, 0, 2]);
    expect((await report(undefined, 'month', 'listening')).study).toMatchObject({ answers: 1, newCards: 1, retention: null });
  });

  it('constância: sequências do histórico inteiro, médias contando dias parados', async () => {
    const { steadiness } = await report();
    // 19 e 20/12; antes, 30/11 e 1/12.
    expect(steadiness).toMatchObject({ current: 2, longest: 2 });
    // Sábados 5, 12 e 19: só o 19 teve algo (36,75 min).
    expect(steadiness.byWeekday[6]).toBeCloseTo((36.75 * MIN) / 3);
    expect(steadiness.byHour.map((h) => h.timeMs)).toEqual([30_000, 0, 1.5 * MIN, 0, 0, 15_000]);
  });

  it('simulados do mais antigo ao mais recente; período vazio não quebra', async () => {
    expect((await report()).exams.map((e) => e.id)).toEqual(['s1', 's0']);
    const empty = await report(new Date(2025, 5, 1));
    expect(empty.totals).toMatchObject({ totalMs: 0, activeDays: 0 });
    expect(empty).toMatchObject({ exams: [], immersion: { entries: 0, byKind: [] }, study: { answers: 0, retention: null, mastered: 0 } });
    const nobody = await new GetStudyReport(makeTestContext()).execute(periodAt('month', dec(1)));
    expect(nobody).toMatchObject({ study: null, templates: [], steadiness: { current: 0, longest: 0 } });
  });
});

describe('calendário e dia', () => {
  it('dá tempo e marcas a cada dia do mês', async () => {
    const { month, days } = await new GetStudyCalendar(ctx).execute(dec(20));
    expect(month).toEqual(dec(1, 0));
    expect(days).toHaveLength(31);
    expect(days[14]).toEqual({ date: dec(15, 0), totalMs: 35 * MIN, kinds: ['diary'] });
    expect(days[18]).toMatchObject({ totalMs: 36.75 * MIN, kinds: ['cards', 'diary', 'exam', 'challenge'] });
    expect(days[19]).toMatchObject({ totalMs: 0, kinds: ['exam'] });
    expect(days[1]).toMatchObject({ totalMs: 0, kinds: [] });
  });

  it('detalha o dia, com as frases do registro e só os treinos feitos', async () => {
    const plan = { id: 'p1' as TrainingPlanId, name: 'Kanji', deckIds: [], weekdays: [6 as const, 5 as const], time: '19:00', durationMinutes: 20, remindBeforeMinutes: null };
    await ctx.plans.save(plan);
    const day = (date: Date) => new GetDayActivity({ ...ctx, agenda: new GetAgenda(ctx) }).execute(date);
    const saturday = await day(dec(19, 22));
    expect(saturday).toMatchObject({
      totalMs: 36.75 * MIN,
      modes: [{ template: 'recognition', answers: 2, timeMs: 1.5 * MIN }, { template: 'listening', answers: 1 }],
      entries: [{ id: 'e2' }],
      phrases: [{ id: 'f1' }],
      exams: [{ id: 's1' }],
      sentences: [{ writtenAt: dec(19, 16) }],
      trainings: [plan],
    });
    expect(await day(dec(18))).toMatchObject({ totalMs: 0, modes: [], entries: [], trainings: [] });
  });
});

describe('sequência', () => {
  it('um dia só com diário a mantém em Hoje', async () => {
    const other = makeTestContext();
    await other.reviewLogs.append(aReviewLog(dec(18)));
    await other.immersion.save(anEntry('e', dec(19)));
    const today = new GetTodaySummary({ ...other, overviews: new GetDeckOverviews(other) });
    expect((await today.execute()).streak).toBe(2);
  });
});

describe('ExportStudyReport', () => {
  const csvLabels = {
    columns: ['Data', 'Tipo', 'Modo ou mídia', 'Título', 'Minutos', 'Respostas', 'Acertos'],
    kinds: { cards: 'Cards', diary: 'Diário', exam: 'Simulado', challenge: 'Desafio' },
    templates: { recognition: 'Reconhecer', recall: '', writing: '', speaking: '', building: '', listening: 'Ouvir', relating: '' },
    media: { anime: 'Anime', series: 'Série', video: 'Vídeo', live: 'Live', manga: 'Mangá', audio: '', book: '' },
  };
  const exporter = () => new ExportStudyReport({ ...ctx, csvLabels });
  beforeEach(async () => void (await ctx.cloud.auth.signUp({ email: 'ana@exemplo.com', password: 'mergulho-1' })));

  it('pede conta, mas não internet; num build sem servidor fica livre', async () => {
    ctx.cloud.server.offline = true;
    await exporter().execute(periodAt('month', dec(1)), 'csv');
    await ctx.cloud.auth.signOut();
    await expect(exporter().execute(periodAt('month', dec(1)), 'csv')).rejects.toMatchObject({ code: 'signed_out' });
    await new ExportStudyReport({ ...ctx, csvLabels, cloud: null }).execute(periodAt('month', dec(1)), 'csv');
    expect(ctx.files.delivered).toHaveLength(2);
  });

  it('CSV: uma linha por atividade, com acentos e sem fórmulas', async () => {
    await exporter().execute(periodAt('month', dec(1)), 'csv');
    const [file] = ctx.files.delivered;
    expect(file!.name).toBe('hitaru-2026-12-01-a-2026-12-20.csv');
    expect([...file!.bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder('utf-8', { ignoreBOM: false }).decode(file!.bytes).split('\r\n')).toEqual([
      'Data;Tipo;Modo ou mídia;Título;Minutos;Respostas;Acertos',
      '2026-12-01;Cards;Reconhecer;Kanji JLPT N5;0,5;1;1',
      '2026-12-15;Diário;Mangá;Yotsuba&!;35;;',
      '2026-12-19;Cards;Reconhecer;Kanji JLPT N5;1,5;2;1',
      '2026-12-19;Simulado;;N5;10;10;7',
      '2026-12-19;Desafio;;"見ました; ""はい""";;;',
      "2026-12-19;Diário;Série;'=Diner;25;;",
      '2026-12-19;Cards;Ouvir;Kanji JLPT N5;0,3;1;1',
      '2026-12-20;Simulado;;N4;;10;7',
      '',
    ]);
  });

  it('PDF: entrega o relatório, os meses do período e cada modo separado', async () => {
    await exporter().execute(periodAt('week', new Date(2026, 11, 1)), 'pdf');
    const [document] = ctx.printer.printed;
    expect(document!.calendars.map((c) => c.month)).toEqual([new Date(2026, 10, 1), dec(1, 0)]);
    expect(document!.modes).toMatchObject([{ template: 'recognition', answers: 2 }]);
    expect(document!.report.totals.activeDays).toBe(2);
  });
});
