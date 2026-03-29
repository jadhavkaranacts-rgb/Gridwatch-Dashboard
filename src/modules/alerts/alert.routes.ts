import { Router } from 'express';
import { AlertController } from './alert.controller';

const router = Router();

router.get('/', AlertController.getAlertsController);
router.patch('/:id', AlertController.updateAlertStatusController);

export default router;