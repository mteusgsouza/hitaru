import type { Dictionary } from '../dictionary/Dictionary';
import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { PhraseRepository } from '../immersion/repositories';
import type { Clock } from '../shared/clock';
import { DomainError, NotFoundError } from '../shared/errors';
import type { CapturedPhraseId, IdGenerator, ImmersionEntryId } from '../shared/ids';

export interface CapturePhraseInput {
  /** Informado ao ajustar uma frase já capturada. */
  id?: CapturedPhraseId;
  entryId: ImmersionEntryId;
  text: string;
  /** Sem valor: o dicionário preenche. */
  reading?: string;
  meaning?: string;
  timestamp?: string | null;
}

export interface CapturePhraseDeps {
  phrases: PhraseRepository;
  dictionary: Dictionary;
  ids: IdGenerator;
  clock: Clock;
}

export class CapturePhrase {
  constructor(private readonly deps: CapturePhraseDeps) {}

  async execute(input: CapturePhraseInput): Promise<CapturedPhrase> {
    const text = input.text.trim();
    if (!text) throw new DomainError('text_required', 'Escreva a frase ou palavra.');
    const base = input.id ? await this.find(input.id) : await this.draft(input.entryId, text);
    const phrase: CapturedPhrase = {
      ...base,
      text,
      reading: input.reading?.trim() ?? base.reading,
      meaning: input.meaning?.trim() ?? base.meaning,
      timestamp: input.timestamp ?? base.timestamp,
    };
    await this.deps.phrases.saveMany([phrase]);
    return phrase;
  }

  /** Frase nova, com o que o dicionário souber. */
  private async draft(entryId: ImmersionEntryId, text: string): Promise<CapturedPhrase> {
    const { reading, meaning } = (await this.deps.dictionary.lookup(text)) ?? { reading: '', meaning: '' };
    const id = this.deps.ids.next() as CapturedPhraseId;
    const createdAt = this.deps.clock.now();
    return { id, entryId, text, reading, meaning, timestamp: null, noteId: null, createdAt };
  }

  private async find(id: CapturedPhraseId): Promise<CapturedPhrase> {
    const phrase = await this.deps.phrases.findById(id);
    if (!phrase) throw new NotFoundError('Frase', id);
    return phrase;
  }
}
