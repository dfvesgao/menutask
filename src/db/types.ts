import type { SQLiteDatabase } from 'expo-sqlite';

/** La parte de expo-sqlite que usamos. Los tests la implementan con el SQLite de Node. */
export type Db = Pick<
  SQLiteDatabase,
  'execAsync' | 'runAsync' | 'getFirstAsync' | 'getAllAsync' | 'withTransactionAsync'
>;
