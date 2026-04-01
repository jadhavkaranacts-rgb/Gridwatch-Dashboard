import { query } from '../../db/query';

export class SensorRepo {
  // Fetch latest sensor status per zone
  async getSensors(zone_id?: number) {
    let sql = `
      SELECT s.id, s.name, s.zone_id,
             r.status_code, r."timestamp" AS last_updated
      FROM sensors s
      LEFT JOIN LATERAL (
        SELECT status_code, "timestamp"
        FROM readings
        WHERE sensor_id = s.id
        ORDER BY "timestamp" DESC
        LIMIT 1
      ) r ON true
    `;
    const params: any[] = [];
    if (zone_id) {
      sql += ' WHERE s.zone_id = $1';
      params.push(zone_id);
    }
    return query(sql, params);
  }

  // Insert new reading (status update)
  async updateSensorStatus(sensorId: number, status_code: string) {
    const sql = `
      INSERT INTO readings(sensor_id, status_code, "timestamp")
      VALUES ($1, $2, NOW())
      RETURNING *
    `;
    return query(sql, [sensorId, status_code]);
  }
}