import { SensorRepo } from './sensor.repo';
import { io } from '../../server';


export class SensorService {
  private repo: SensorRepo;

  constructor(repo: SensorRepo) {
    this.repo = repo;
  }

  async getSensors(zone_id?: number) {
    return this.repo.getSensors(zone_id);
  }

  async updateStatus(sensorId: number, status_code: string) {
    const updated = await this.repo.updateSensorStatus(sensorId, status_code);

    const sensor = updated.rows[0];

    return updated;
  }
}