import { Request, Response } from 'express';
import { SensorService } from './sensor.service';
import { SensorRepo } from './sensor.repo';

const service = new SensorService(new SensorRepo());

export const getSensorsController = async (req: any, res: Response) => {
  try {
    const zoneId = req.user.role === 'operator' ? req.user.zone_id : undefined;
    const result = await service.getSensors(zoneId);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch sensors' });
  }
};

// For testing/status update (optional endpoint)
export const updateSensorStatusController = async (req: any, res: Response) => {
  try {
    const { sensorId, status_code } = req.body;
    const result = await service.updateStatus(sensorId, status_code);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update sensor' });
  }
};