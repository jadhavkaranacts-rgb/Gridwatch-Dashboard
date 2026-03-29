import { consumeQueue } from '../queue/inMemoryQueue';
import { AnomalyService } from '../modules/anomalies/anomaly.service';
import { AnomalyRepo } from '../modules/anomalies/anomaly.repo';

const service = new AnomalyService(new AnomalyRepo());

let isProcessing = false;

setInterval(async () => {

  if (isProcessing) {
    console.log('⏳ Worker busy, skipping tick...');
    return;
  }

  const batch = consumeQueue();

  if (!batch || batch.length === 0) return;

  isProcessing = true;

  const start = Date.now();

  console.log('\n⚙️ WORKER START =====================');
  console.log(`Batch Size: ${batch.length}`);

  try {
    await service.processBatch(batch);

    const duration = Date.now() - start;

    console.log(`✅ WORKER DONE in ${duration}ms`);
    console.log('====================================\n');

  } catch (err) {
    console.error('❌ WORKER ERROR:', err);
    throw err;
  } finally {
    isProcessing = false;
  }

}, 100);