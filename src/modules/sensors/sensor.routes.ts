import { Router } from 'express';
import { getSensorsController, updateSensorStatusController } from './sensor.controller';

const router = Router();

router.get('/', getSensorsController);
router.post('/update-status', updateSensorStatusController);

export default router;