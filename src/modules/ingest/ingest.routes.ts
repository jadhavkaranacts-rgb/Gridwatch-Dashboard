import { Router } from 'express';
import { ingestController } from './ingest.controller';

const router = Router();

router.post('/', ingestController);

export default router;