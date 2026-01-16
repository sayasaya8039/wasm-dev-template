/**
 * SQL.js Wrapper
 * ブラウザ内SQLiteのためのラッパー
 */
import initSqlJs, { type Database, type SqlJsStatic, type SqlValue, type BindParams } from 'sql.js';

let SQL: SqlJsStatic | null = null;

/**
 * SQL.jsを初期化
 */
export async function initSQL(): Promise<SqlJsStatic> {
  if (SQL) return SQL;

  SQL = await initSqlJs({
    locateFile: (file: string) => 
      `https://sql.js.org/dist/${file}`
  });

  return SQL;
}

/**
 * 新しいデータベースを作成
 */
export async function createDatabase(): Promise<Database> {
  const sql = await initSQL();
  return new sql.Database();
}

/**
 * ファイルからデータベースを読み込む
 */
export async function loadDatabase(file: File | ArrayBuffer): Promise<Database> {
  const sql = await initSQL();
  
  let buffer: ArrayBuffer;
  if (file instanceof File) {
    buffer = await file.arrayBuffer();
  } else {
    buffer = file;
  }

  return new sql.Database(new Uint8Array(buffer));
}

/**
 * データベースをエクスポート
 */
export function exportDatabase(db: Database): Uint8Array {
  return db.export();
}

/**
 * データベースをBlobとして取得
 */
export function exportDatabaseAsBlob(db: Database): Blob {
  const data = exportDatabase(db);
  return new Blob([new Uint8Array(data)], { type: 'application/x-sqlite3' });
}

/**
 * SQLクエリを実行（結果なし）
 */
export function exec(db: Database, sql: string): void {
  db.run(sql);
}

/**
 * SQLクエリを実行（結果あり）
 */
export function query<T = Record<string, unknown>>(
  db: Database,
  sql: string,
  params?: BindParams
): T[] {
  const stmt = db.prepare(sql);
  if (params) {
    stmt.bind(params);
  }

  const results: T[] = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject() as T);
  }
  stmt.free();

  return results;
}

/**
 * プリペアドステートメントで挿入
 */
export function insert(
  db: Database,
  table: string,
  data: Record<string, SqlValue>
): void {
  const keys = Object.keys(data);
  const placeholders = keys.map(() => '?').join(', ');
  const values = Object.values(data);

  const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
  db.run(sql, values);
}

/**
 * テーブル一覧を取得
 */
export function getTables(db: Database): string[] {
  const results = query<{ name: string }>(
    db,
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
  );
  return results.map(r => r.name);
}

/**
 * テーブルのスキーマを取得
 */
export function getTableSchema(
  db: Database,
  tableName: string
): { cid: number; name: string; type: string; notnull: number; dflt_value: unknown; pk: number }[] {
  return query(db, `PRAGMA table_info(${tableName})`);
}

/**
 * トランザクション内で処理を実行
 */
export function transaction<T>(
  db: Database,
  fn: () => T
): T {
  db.run('BEGIN TRANSACTION');
  try {
    const result = fn();
    db.run('COMMIT');
    return result;
  } catch (error) {
    db.run('ROLLBACK');
    throw error;
  }
}

/**
 * データベースを閉じる
 */
export function closeDatabase(db: Database): void {
  db.close();
}
