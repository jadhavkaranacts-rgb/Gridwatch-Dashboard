import { pool } from './connection';

export const query = async (text: string, params?: any[]) => {
  const start = Date.now();

  console.log('\n📦 DB QUERY ----------------------');
  console.log('SQL:', text);
  console.log('PARAMS:', params);

  try {
    const result = await pool.query(text, params);

    const duration = Date.now() - start;

    console.log(`⏱️ ${duration}ms | Rows: ${result.rowCount}`);
    console.log('==================================\n');

    return result;

  } catch (err) {
    console.error('❌ QUERY ERROR:', err);
    throw err;
  }
};