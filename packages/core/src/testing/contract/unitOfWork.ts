import { describe, expect, it } from 'vitest';
import { createOriginalDeck } from '../../decks/deckFactory';
import type { DeckId, UserId } from '../../shared/ids';
import type { TransactionalRepositories, UnitOfWork } from '../../shared/UnitOfWork';
import { AddCatalogDeck } from '../../usecases/AddCatalogDeck';
import { AnswerCard } from '../../usecases/AnswerCard';
import { CapturePhrase } from '../../usecases/CapturePhrase';
import { CreateDeckFromEntry } from '../../usecases/CreateDeckFromEntry';
import { ForkDeck } from '../../usecases/ForkDeck';
import { LogImmersion } from '../../usecases/LogImmersion';
import { FakeHandwriting } from '../fakeExercises';
import { FakeDictionary } from '../fakeImmersion';
import { FakeCatalog, FakeScheduler, FixedClock, SequentialIds } from '../fakes';
import { aDeckPackage, anOfficialDeck } from '../fixtures';
import type { MakeRepositories, Repositories } from './types';

const pkg = aDeckPackage(2);

function useCaseDeps(repositories: Repositories) {
  return {
    ...repositories,
    catalog: new FakeCatalog([pkg]),
    scheduler: new FakeScheduler(),
    dictionary: new FakeDictionary(),
    handwriting: new FakeHandwriting(),
    clock: new FixedClock(new Date(2026, 11, 20)),
    ids: new SequentialIds(),
  };
}

/** A mesma unidade de trabalho, mas com uma das gravações quebrada. */
function failingAt(real: UnitOfWork, broken: (repositories: TransactionalRepositories) => void): UnitOfWork {
  return {
    run: (work) =>
      real.run((repositories) => {
        broken(repositories);
        return work(repositories);
      }),
  };
}

const boom = async () => {
  throw new Error('falha no meio');
};

export function unitOfWorkContract(make: MakeRepositories): void {
  describe('unidade de trabalho', () => {
    isolation(make);
    useCaseRollback(make);
    captureRollback(make);
  });
}

function isolation(make: MakeRepositories): void {
  it('grava tudo quando termina bem e devolve o resultado', async () => {
    const { unitOfWork, decks } = await make();
    const result = await unitOfWork.run(async (tx) => {
      await tx.decks.save(anOfficialDeck());
      return (await tx.decks.findAll()).length;
    });

    expect(result).toBe(1);
    expect(await decks.findAll()).toHaveLength(1);
  });

  it('numa falha desfaz só o que era dela, e a próxima unidade funciona', async () => {
    const { unitOfWork, decks } = await make();
    const outside = anOfficialDeck({ id: 'fora' as DeckId });
    let during: Promise<unknown> = Promise.resolve();

    const failed = unitOfWork.run(async (tx) => {
      await tx.decks.save(anOfficialDeck());
      // Chegam com a unidade aberta: não veem o que ela gravou nem são desfeitas junto.
      during = Promise.all([decks.findById(anOfficialDeck().id), decks.save(outside)]);
      await boom();
    });

    await expect(failed).rejects.toThrow('falha no meio');
    expect(await during).toEqual([null, undefined]);
    expect(await decks.findAll()).toEqual([outside]);
    await unitOfWork.run((tx) => tx.decks.save(anOfficialDeck()));
    expect(await decks.findAll()).toHaveLength(2);
  });
}

function useCaseRollback(make: MakeRepositories): void {
  it('AddCatalogDeck não deixa deck pela metade e completa na nova tentativa', async () => {
    const deps = useCaseDeps(await make());
    const unitOfWork = failingAt(deps.unitOfWork, (tx) => (tx.cards.saveMany = boom));

    await expect(new AddCatalogDeck({ ...deps, unitOfWork }).execute(pkg.deck.id)).rejects.toThrow();
    expect(await deps.decks.findAll()).toEqual([]);
    expect(await deps.notes.findByDeck(pkg.deck.id)).toEqual([]);

    await new AddCatalogDeck(deps).execute(pkg.deck.id);
    expect(await deps.cards.findByDeck(pkg.deck.id)).toHaveLength(4);
  });

  it('ForkDeck não deixa cópia pela metade', async () => {
    const deps = useCaseDeps(await make());
    const unitOfWork = failingAt(deps.unitOfWork, (tx) => (tx.cards.saveMany = boom));
    const input = { sourceDeckId: pkg.deck.id, userId: 'u' as UserId };

    await expect(new ForkDeck({ ...deps, unitOfWork }).execute(input)).rejects.toThrow();
    expect(await deps.decks.findAll()).toEqual([]);
  });

  it('AnswerCard não reagenda o card sem gravar o histórico', async () => {
    const deps = useCaseDeps(await make());
    await new AddCatalogDeck(deps).execute(pkg.deck.id);
    const [card] = await deps.cards.findByDeck(pkg.deck.id);
    const unitOfWork = failingAt(deps.unitOfWork, (tx) => (tx.reviewLogs.append = boom));
    const input = { cardId: card!.id, rating: 'good' as const, durationMs: 1 };

    await expect(new AnswerCard({ ...deps, unitOfWork }).execute(input)).rejects.toThrow();
    expect(await deps.cards.findById(card!.id)).toEqual(card);
    expect(await deps.reviewLogs.listSince(new Date(0))).toEqual([]);
  });
}

function captureRollback(make: MakeRepositories): void {
  it('CreateDeckFromEntry não deixa deck, cards nem vínculo de frase pela metade', async () => {
    const deps = useCaseDeps(await make());
    const userId = 'u' as UserId;
    const entry = await new LogImmersion(deps).execute({ kind: 'anime', title: 'Obra', minutes: 24 });
    const phrase = await new CapturePhrase(deps).execute({ entryId: entry.id, text: '魔法' });
    const input = { entryId: entry.id, phraseIds: [phrase.id], userId };
    // Quebra na última gravação: tudo o que veio antes tem de ser desfeito.
    const unitOfWork = failingAt(deps.unitOfWork, (tx) => (tx.phrases.saveMany = boom));
    const failing = new CreateDeckFromEntry({ ...deps, unitOfWork });

    await expect(failing.execute(input)).rejects.toThrow('falha no meio');
    expect(await deps.decks.findAll()).toEqual([]);

    const id = 'meu' as DeckId;
    const info = { title: 'Meu', description: '', category: 'vocabulary' as const, tags: [] };
    const mine = createOriginalDeck({ ...info, id, ownerId: userId, now: deps.clock.now() });
    await deps.decks.save(mine);

    await expect(failing.execute({ ...input, deckId: id })).rejects.toThrow('falha no meio');
    expect(await deps.decks.findAll()).toEqual([mine]);
    expect(await deps.notes.findByDeck(id)).toEqual([]);
    expect(await deps.cards.findByDeck(id)).toEqual([]);
    expect(await deps.phrases.findByEntry(entry.id)).toEqual([phrase]);
  });
}
