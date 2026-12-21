import type { SqlDatabase } from './database';

export interface SerializedDatabase extends SqlDatabase {
  /**
   * Executa `work` numa transação, com o banco só para ela. `work` usa a conexão recebida;
   * chamar o banco de fora dali trava.
   */
  transaction<T>(work: (connection: SqlDatabase) => Promise<T>): Promise<T>;
}

/**
 * Põe em fila todo acesso à conexão. No SQLite a transação é da conexão: sem a fila, consultas
 * feitas ao mesmo tempo entrariam nela (e seriam desfeitas junto num ROLLBACK).
 */
export function serialize(connection: SqlDatabase): SerializedDatabase {
  let queue: Promise<unknown> = Promise.resolve();
  const enqueue = <T>(task: () => Promise<T>): Promise<T> => {
    const result = queue.then(task);
    queue = result.catch(() => undefined);
    return result;
  };

  return {
    exec: (sql) => enqueue(() => connection.exec(sql)),
    run: (sql, params) => enqueue(() => connection.run(sql, params)),
    all: <Row>(sql: string, params?: Parameters<SqlDatabase['all']>[1]) =>
      enqueue(() => connection.all<Row>(sql, params)),
    transaction: (work) => enqueue(() => inTransaction(connection, work)),
  };
}

async function inTransaction<T>(connection: SqlDatabase, work: (c: SqlDatabase) => Promise<T>): Promise<T> {
  await connection.exec('BEGIN');
  try {
    const value = await work(connection);
    await connection.exec('COMMIT');
    return value;
  } catch (error) {
    // Alguns erros já desfazem a transação sozinhos; o erro que importa é o original.
    await connection.exec('ROLLBACK').catch(() => undefined);
    throw error;
  }
}
