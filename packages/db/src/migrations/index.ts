import { initialSchema } from './001_initial';

/**
 * Um arquivo por versão: a posição na lista é a versão do schema.
 * Nunca edite uma migração já publicada; acrescente a próxima.
 */
export const MIGRATIONS: readonly string[] = [initialSchema];
