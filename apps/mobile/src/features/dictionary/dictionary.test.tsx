import { newDictionaryEntry } from '@hitaru/core';
import type { TestContext } from '@hitaru/core/testing';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { renderWithServices } from '@/testing/renderWithServices';
import { useDeckForm } from '../editing/useDeckForm';
import { DictionarySearch } from './DictionarySearch';
import { partsText } from './partLabels';

const magic = newDictionaryEntry({
  expression: '魔法', reading: 'まほう', common: true, forms: ['魔術'], antonyms: ['科学'],
  senses: [{ definitions: ['magic', 'witchcraft'], parts: ['Noun', "Noun which may take the genitive case particle 'no'"], notes: [] }],
});
const wizard = newDictionaryEntry({
  expression: '魔法使い', reading: 'まほうつかい', senses: [{ definitions: ['wizard', 'witch', 'mage', 'sorcerer'], parts: ['Noun'], notes: [] }],
});

async function open(ctx: TestContext, text: string) {
  await renderWithServices(<DictionarySearch />, ctx);
  await fireEvent.changeText(await screen.findByLabelText('Buscar palavra'), text);
}

async function addDecks(ctx: TestContext, ...titles: string[]) {
  for (const title of titles) {
    const form = await renderServiceHook(() => useDeckForm(), ctx);
    await waitFor(() => expect(form.result.current?.draft).toBeTruthy());
    await act(async () => form.result.current.patch({ title }));
    await act(async () => void (await form.result.current.save()));
  }
}

describe('dicionário', () => {
  let ctx: TestContext;
  let push: jest.SpyInstance;
  beforeEach(() => {
    ctx = newContext();
    ctx.onlineDictionary.entries = [magic, wizard];
    push = jest.spyOn(router, 'push').mockImplementation(() => undefined);
  });
  afterEach(() => push.mockRestore());

  it('completa a palavra do app com o dicionário online e mostra a fonte', async () => {
    await open(ctx, '魔法');
    // Com mais de uma palavra, todas vêm fechadas: uma aberta empurraria as outras quando a resposta chegasse.
    expect(await screen.findByText('wizard, witch, mage, sorcerer')).toBeTruthy();
    expect(screen.queryByText('1. magic, witchcraft')).toBeNull();
    await fireEvent.press(screen.getByLabelText('魔法, magia'));
    expect(await screen.findByText('1. magic, witchcraft')).toBeTruthy();
    expect(screen.getByText('substantivo, antes de substantivo')).toBeTruthy();
    expect(screen.getByText('Outras grafias: 魔術')).toBeTruthy();
    expect(screen.getByText(/JMdict \(EDRDG\)/)).toBeTruthy();
    expect(screen.queryByText(/^1\. wizard/)).toBeNull();
    expect(ctx.onlineDictionary.searches).toEqual(['魔法']);
  });

  it('sem conexão mostra as palavras do app e avisa', async () => {
    ctx.onlineDictionary.offline = true;
    await open(ctx, '魔法');
    expect(await screen.findByText(/Sem acesso ao dicionário completo/)).toBeTruthy();
    expect(screen.getByText('magia')).toBeTruthy();
    // As palavras do app também vêm do JMdict: o crédito aparece com ou sem internet.
    expect(screen.getByText(/JMdict \(EDRDG\)/)).toBeTruthy();
  });

  it('diz quando não acha nada, e uma palavra ligada vira a busca', async () => {
    ctx.onlineDictionary.entries = [];
    await open(ctx, 'zzz');
    expect(await screen.findByText('Nada encontrado')).toBeTruthy();
    ctx.onlineDictionary.entries = [magic];
    await fireEvent.changeText(screen.getByLabelText('Buscar palavra'), '魔法');
    await fireEvent.press(await screen.findByLabelText('Buscar 科学'));
    expect(screen.getByLabelText('Buscar palavra').props.value).toBe('科学');
  });

  it('quando não acha, sugere palavras parecidas; sem conexão, diz o motivo', async () => {
    ctx.onlineDictionary.entries = [];
    await open(ctx, 'viajou');
    expect(await screen.findByText('Não achamos “viajou”. Estas palavras são parecidas:')).toBeTruthy();
    expect(screen.getByLabelText('旅, viagem')).toBeTruthy();
    // Com sugestões na tela, "Nada encontrado" se contradiz.
    expect(screen.queryByText('Nada encontrado')).toBeNull();
    ctx.onlineDictionary.offline = true;
    await fireEvent.changeText(screen.getByLabelText('Buscar palavra'), 'zzz');
    expect(await screen.findByText(/esta palavra não está entre as que já vêm no app/)).toBeTruthy();
    expect(screen.queryByText('Você quis dizer…')).toBeNull();
  });

  it('leva a palavra ao único deck do usuário, com o significado preenchido', async () => {
    await addDecks(ctx, 'Meu');
    const [deck] = await ctx.decks.findAll();
    ctx.onlineDictionary.entries = [magic];
    await open(ctx, '魔法');
    // Uma palavra só já vem aberta.
    await fireEvent.press(await screen.findByText('Criar card'));
    const params = { deckId: deck!.id, expression: '魔法', reading: 'まほう', meaning: 'magia' };
    await waitFor(() => expect(push).toHaveBeenCalledWith({ pathname: '/note/form', params }));
  });

  it('com vários decks pergunta em qual; sem nenhum, propõe criar', async () => {
    ctx.onlineDictionary.entries = [wizard];
    await open(ctx, '魔法使い');
    await fireEvent.press(await screen.findByText('Criar card'));
    expect(await screen.findByText(/Crie um e volte/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Novo deck'));
    expect(push).toHaveBeenCalledWith('/deck/form');
  });

  it('escolhe entre os decks e leva só os primeiros sentidos em inglês', async () => {
    await addDecks(ctx, 'Um', 'Dois');
    ctx.onlineDictionary.entries = [wizard];
    await open(ctx, '魔法使い');
    await fireEvent.press(await screen.findByText('Criar card'));
    await fireEvent.press(await screen.findByText('Um'));
    const params = expect.objectContaining({ expression: '魔法使い', meaning: 'wizard, witch, mage' });
    expect(push).toHaveBeenCalledWith({ pathname: '/note/form', params });
  });
});

describe('classes de palavra', () => {
  it('em português, sem repetir e sem o que não conhecemos', () => {
    expect(partsText(["Godan verb with 'mu' ending", 'Transitive verb'])).toBe('verbo do grupo 1, transitivo');
    expect(partsText(['Ichidan verb', 'intransitive verb'])).toBe('verbo do grupo 2, intransitivo');
    expect(partsText(['Noun', 'Suru verb', 'Noun', 'Place'])).toBe('substantivo, verbo com する');
    expect(partsText(['I-adjective (keiyoushi)', 'Na-adjective (keiyodoshi)', 'Adverb (fukushi)'])).toBe('adjetivo い, adjetivo な, advérbio');
  });
});
