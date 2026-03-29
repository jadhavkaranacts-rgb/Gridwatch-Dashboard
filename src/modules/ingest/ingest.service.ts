import { DBClient } from '../../db/dbClient';
import { pushToQueue } from '../../queue/inMemoryQueue';
import { insertReadingsWithTx } from './ingest.repo';

const db = new DBClient();

export const ingestService = async (readings: any[]) => {
  return db.transaction(async (tx) => {

    const inserted = await insertReadingsWithTx(tx, readings);

    // push AFTER commit
    process.nextTick(() => {
      pushToQueue(inserted.rows);
    });

    return inserted;
  });
};