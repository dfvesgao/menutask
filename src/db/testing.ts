import type { Db } from './types';

type Value = string | number | null;
type Statement = {
  run: (...params: Value[]) => { changes: number; lastInsertRowid: number };
  all: (...params: Value[]) => unknown[];
};
type NodeSqlite = {
  DatabaseSync: new (path: string) => {
    exec: (sql: string) => void;
    prepare: (sql: string) => Statement;
  };
};

/** Solo para tests: base de datos en memoria con SQLite de verdad, el que trae Node. */
export function createTestDb(): Db {
  const { DatabaseSync } = jest.requireActual<NodeSqlite>('node:sqlite');
  const sqlite = new DatabaseSync(':memory:');
  const db = {
    execAsync: async (sql: string) => sqlite.exec(sql),
    runAsync: async (sql: string, params: Value[] = []) => {
      const { changes, lastInsertRowid } = sqlite.prepare(sql).run(...params);
      return { changes, lastInsertRowId: lastInsertRowid };
    },
    getAllAsync: async (sql: string, params: Value[] = []) => sqlite.prepare(sql).all(...params),
    getFirstAsync: async (sql: string, params: Value[] = []) =>
      sqlite.prepare(sql).all(...params)[0] ?? null,
    withTransactionAsync: async (task: () => Promise<void>) => {
      sqlite.exec('BEGIN');
      try {
        await task();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };
  return db as unknown as Db;
}
