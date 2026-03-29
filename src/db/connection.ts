import { Pool } from 'pg';

export const pool = new Pool({
  user: 'gridwatch_user',
  password: 'gridwatch_password',
  host: 'localhost',
  port: 5432,
  database: 'gridwatch_dev',
});

pool.connect()
  .then(() => console.log('DB Connected ✅'))
  .catch((err: unknown) => {
    console.error('DB Connection Error ❌', err);
  });