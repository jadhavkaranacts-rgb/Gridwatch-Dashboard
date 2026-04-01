import { Router } from 'express';
import ingestRoutes from '../modules/ingest/ingest.routes';
import authRoutes from '../modules/auth/auth.routes';
import { authMiddleware } from '../../src/middlewares/auth.middleware';
import sensorRoutes from '../../src/modules/sensors/sensor.routes';
import alertsRoutes from '../../src/modules/alerts/alert.routes'
const router = Router();

// register all module routes here
router.use('/ingest', authMiddleware, ingestRoutes);
router.use('/auth', authRoutes);
router.use('/sensors',authMiddleware, sensorRoutes);
router.use('/alerts',authMiddleware, alertsRoutes);

export default router;