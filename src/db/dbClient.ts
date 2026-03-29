import { pool } from './connection';

export class DBClient {
  async query(text: string, params?: any[]) {
    return pool.query(text, params);
  }

 async transaction(callback: (client: DBClient) => Promise<any>) {
  const client = await pool.connect();

  console.log('\n🔁 TRANSACTION START ----------------');

  try {
    await client.query('BEGIN');

    const dbClient: DBClient = {
      query: async (text: string, params?: any[]) => {
        const start = Date.now();

        console.log('\n📦 TX QUERY ----------------------');
        console.log('SQL:', text);
        console.log('PARAMS:', params);

        const result = await client.query(text, params);

        const duration = Date.now() - start;

        console.log(`⏱️ ${duration}ms | Rows: ${result.rowCount}`);
        console.log('----------------------------------\n');

        return result;
      }
    } as DBClient;

    const result = await callback(dbClient);

    await client.query('COMMIT');

    console.log('✅ TRANSACTION COMMIT --------------\n');

    return result;

  } catch (err) {
    await client.query('ROLLBACK');

    console.error('❌ TRANSACTION ROLLBACK -----------');
    console.error(err);

    throw err;

  } finally {
    client.release();
  }
}
}