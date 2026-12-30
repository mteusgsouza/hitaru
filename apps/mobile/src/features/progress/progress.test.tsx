import type { DeckId } from '@hitaru/core';
import { aReviewLog, anEntry, anExam, makeTestContext, type TestContext } from '@hitaru/core/testing';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderServiceHook } from '@/testing/renderServiceHook';
import { renderWithServices } from '@/testing/renderWithServices';
import { DayDetail } from './DayDetail';
import { ExportPanel } from './ExportPanel';
import { PeriodPicker } from './PeriodPicker';
import { ReportSections } from './ReportSections';
import { SummaryCard } from './SummaryCard';
import { useReport } from './useReport';

const dec = (day: number, hour = 9) => new Date(2026, 11, day, hour);

async function history(): Promise<TestContext> {
  const ctx = makeTestContext();
  await ctx.reviewLogs.appendMany([aReviewLog(dec(19)), aReviewLog(dec(20), { template: 'listening', deckId: 'x' as DeckId })]);
  await ctx.immersion.save(anEntry('e1', dec(19, 20)));
  await ctx.exams.save(anExam('s1', dec(19, 15)));
  await ctx.exams.save(anExam('s2', dec(20, 8), { durationMs: null, scores: [{ section: 'language', correct: 9, total: 10 }] }));
  return ctx;
}

function Report() {
  const state = useReport();
  if (!state.report) return null;
  return (
    <>
      <PeriodPicker state={state} />
      <SummaryCard report={state.report} now={state.now} />
      <ReportSections report={state.report} onMode={state.pickMode} />
    </>
  );
}

describe('useReport', () => {
  it('começa no mês atual, sem avançar para o futuro, e o calendário segue o período', async () => {
    const { result } = await renderServiceHook(useReport, await history());
    await waitFor(() => expect(result.current?.report).toBeTruthy());
    expect(result.current).toMatchObject({ canStepForward: false, canStepMonthForward: false });

    await act(async () => result.current.step(-1));
    await waitFor(() => expect(result.current.calendar?.month).toEqual(new Date(2026, 10, 1)));
    expect(result.current.canStepForward).toBe(true);
    expect(result.current.report?.totals.activeDays).toBe(0);

    await act(async () => result.current.pickPeriod('year'));
    await waitFor(() => expect(result.current.report?.totals.activeDays).toBe(2));
    expect(result.current.calendar?.month).toEqual(new Date(2026, 11, 1));
  });
});

describe('tela de relatórios', () => {
  it('mostra os totais e um modo por vez', async () => {
    await renderWithServices(<Report />, await history());
    expect(await screen.findByText('35 min')).toBeOnTheScreen();
    expect(screen.getByLabelText('Vocabulário e kanji: 19/12 70%, 20/12 90%')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Reconhecer' })).toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'Ouvir' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Ouvir' })).toBeSelected());
  });

  it('sem dados, cada bloco diz o que fazer', async () => {
    await renderWithServices(<Report />, makeTestContext());
    for (const action of ['Registrar no diário', 'Ver meus decks', 'Ir para Hoje', 'Abrir o Modo JLPT']) {
      expect(await screen.findByRole('button', { name: action })).toBeOnTheScreen();
    }
  });

  it('período personalizado recusa datas inválidas e aplica as válidas', async () => {
    await renderWithServices(<Report />, await history());
    await fireEvent.press(await screen.findByRole('button', { name: 'Outras datas' }));
    await fireEvent.changeText(await screen.findByLabelText('De'), '31/02/2026');
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar período' }));
    expect(screen.getByText('Escreva as datas como DD/MM/AAAA.')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('De'), '01/01/1900');
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar período' }));
    expect(screen.getByText('Escolha um começo a partir do ano 2000.')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('De'), '20/12/2026');
    await fireEvent.changeText(screen.getByLabelText('Até'), '31/12/9999');
    await fireEvent.press(screen.getByRole('button', { name: 'Mostrar período' }));
    expect(await screen.findByText('20 de dezembro')).toBeOnTheScreen();
  });
});

describe('detalhe do dia', () => {
  it('junta cards, diário e simulado; o antigo aparece sem tempo', async () => {
    const ctx = await history();
    await renderWithServices(<DayDetail date={dec(19)} now={ctx.clock.now()} />, ctx);
    expect(await screen.findByText('35 min de japonês')).toBeOnTheScreen();
    expect(screen.getByText('Frieren')).toBeOnTheScreen();
    expect(screen.getByText('Simulado N5 · 70%')).toBeOnTheScreen();
  });

  it('avisa quando não houve nada', async () => {
    const ctx = await history();
    await renderWithServices(<DayDetail date={dec(2)} now={ctx.clock.now()} />, ctx);
    expect(await screen.findByText('Nada registrado neste dia.')).toBeOnTheScreen();
  });
});

describe('exportar', () => {
  const span = { period: 'month' as const, start: dec(1, 0), end: new Date(2027, 0, 1) };

  const signedIn = async () => {
    const ctx = await history();
    await ctx.cloud.auth.signUp({ email: 'ana@exemplo.com', password: 'mergulho-1' });
    return ctx;
  };

  it('sem conta, convida a entrar em vez de exportar', async () => {
    await renderWithServices(<ExportPanel span={span} onDone={jest.fn()} />, await history());
    await fireEvent.press(await screen.findByText('Entrar ou criar conta'));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/account', params: { back: '1' } });
    expect(screen.queryByText('CSV')).toBeNull();
  });

  it('entrega o CSV e o PDF do período e fecha', async () => {
    const ctx = await signedIn();
    const onDone = jest.fn();
    await renderWithServices(<ExportPanel span={span} onDone={onDone} />, ctx);
    await fireEvent.press(await screen.findByText('CSV'));
    await waitFor(() => expect(ctx.files.delivered).toHaveLength(1));
    await fireEvent.press(screen.getByText('PDF'));
    await waitFor(() => expect(ctx.printer.printed).toHaveLength(1));
    expect(onDone).toHaveBeenCalledTimes(2);
  });

  it('se falhar, diz o motivo e continua aberto', async () => {
    const ctx = await signedIn();
    ctx.printer.print = () => Promise.reject(new Error('Sem impressora.'));
    const onDone = jest.fn();
    await renderWithServices(<ExportPanel span={span} onDone={onDone} />, ctx);
    await fireEvent.press(await screen.findByText('PDF'));
    expect(await screen.findByText('Não foi possível exportar. Sem impressora.')).toBeOnTheScreen();
    expect(onDone).not.toHaveBeenCalled();
  });
});
