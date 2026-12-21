import type { Comprehension, ImmersionEntry, ImmersionKind } from '../immersion/ImmersionEntry';
import type { ImmersionRepository } from '../immersion/repositories';
import type { Clock } from '../shared/clock';
import { DomainError, NotFoundError } from '../shared/errors';
import type { IdGenerator, ImmersionEntryId } from '../shared/ids';

export interface LogImmersionInput {
  /** Informado ao editar um registro existente. */
  id?: ImmersionEntryId;
  kind: ImmersionKind;
  title: string;
  episode?: number | null;
  minutes: number;
  comprehension?: Comprehension | null;
  /** Padrão: agora (ou a data atual do registro, ao editar). */
  consumedAt?: Date;
}

const MAX_MINUTES = 24 * 60;

function validate({ title, minutes, episode }: LogImmersionInput): void {
  if (!title.trim()) throw new DomainError('title_required', 'Dê um título ao registro.');
  if (!Number.isInteger(minutes) || minutes <= 0 || minutes > MAX_MINUTES) {
    throw new DomainError('invalid_minutes', 'Informe quantos minutos foram (número inteiro).');
  }
  if (episode != null && (!Number.isInteger(episode) || episode < 0)) {
    throw new DomainError('invalid_episode', 'O episódio precisa ser um número.');
  }
}

/** Registra (ou edita) algo visto, ouvido ou lido em japonês. */
export class LogImmersion {
  constructor(private readonly deps: { immersion: ImmersionRepository; ids: IdGenerator; clock: Clock }) {}

  async execute(input: LogImmersionInput): Promise<ImmersionEntry> {
    validate(input);
    const base = input.id ? await this.find(input.id) : this.blank();
    // O que não veio (ou veio undefined) mantém o valor anterior.
    const { consumedAt = base.consumedAt, comprehension = base.comprehension, episode = null } = input;
    const { kind, minutes } = input;
    const entry = { ...base, kind, minutes, episode, comprehension, consumedAt, title: input.title.trim() };
    await this.deps.immersion.save(entry);
    return entry;
  }

  private blank() {
    const now = this.deps.clock.now();
    const id = this.deps.ids.next() as ImmersionEntryId;
    return { id, comprehension: null, consumedAt: now, createdAt: now };
  }

  private async find(id: ImmersionEntryId): Promise<ImmersionEntry> {
    const entry = await this.deps.immersion.findById(id);
    if (!entry) throw new NotFoundError('Registro', id);
    return entry;
  }
}
