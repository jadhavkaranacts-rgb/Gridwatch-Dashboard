import { Request, Response } from 'express';
import { AlertService } from './alert.service';
import { AlertRepo } from './alert.repo';

const service = new AlertService(new AlertRepo());

export const getAlertsController = async (req: any, res: Response) => {
  try {
    const result = await service.getAlerts(req.user, req.query);
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch alerts' });
  }
};

export const updateAlertStatusController = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await service.updateStatus(Number(id), status, req.user);

    return res.json(result.rows[0]);
  } catch (err: any) {
    console.error(err);
    return res.status(400).json({ error: err.message });
  }
};

export const AlertController = {
  getAlertsController,
  updateAlertStatusController
};