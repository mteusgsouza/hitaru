import { NotFoundError } from '../shared/errors';
import type { CapturedPhraseId, ImmersionEntryId } from '../shared/ids';
import type { UnitOfWork } from '../shared/UnitOfWork';

/** Apaga um registro do diário e as frases dele. Os cards já criados continuam nos decks. */
export class DeleteEntry {
  constructor(private readonly deps: { unitOfWork: UnitOfWork }) {}

  execute(id: ImmersionEntryId): Promise<void> {
    return this.deps.unitOfWork.run(async (tx) => {
      if (!(await tx.immersion.findById(id))) throw new NotFoundError('Registro', id);
      const phrases = await tx.phrases.findByEntry(id);
      await tx.phrases.deleteMany(phrases.map((p) => p.id));
      await tx.immersion.delete(id);
    });
  }
}

/** Tira uma frase do registro. O card criado dela, se houver, continua no deck. */
export class DeletePhrase {
  constructor(private readonly deps: { unitOfWork: UnitOfWork }) {}

  execute = (id: CapturedPhraseId): Promise<void> => this.deps.unitOfWork.run((tx) => tx.phrases.deleteMany([id]));
}
