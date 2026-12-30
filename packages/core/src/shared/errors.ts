export class DomainError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}

export class NotFoundError extends DomainError {
  constructor(
    entity: string,
    readonly id: string,
    found: 'encontrado' | 'encontrada' = 'encontrado',
  ) {
    super('not_found', `${entity} não ${found}.`);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string) {
    super('forbidden', message);
  }
}
