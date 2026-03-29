import { Router } from 'express';
import ingestRoutes from '../modules/ingest/ingest.routes';
import authRoutes from '../modules/auth/auth.routes';
import { authMiddleware } from '../../src/middlewares/auth.middleware';

const router = Router();

// register all module routes here
router.use('/ingest', authMiddleware, ingestRoutes);
router.use('/auth', authRoutes);

export default router;