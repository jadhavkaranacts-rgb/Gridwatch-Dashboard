import { query } from '../../db/query';

export class AnomalyRepo {

  async getRulesForSensors(sensorIds: number[]) {
    const sql = `
      SELECT * FROM anomaly_rules
      WHERE sensor_id = ANY($1)
    `;
    const result = await query(sql, [sensorIds]);
    return result.rows;
  }

  async checkSuppression(sensorId: number) {
    const sql = `
      SELECT 1 FROM suppressions
      WHERE sensor_id = $1
      AND start_time <= NOW()
      AND end_time >= NOW()
      LIMIT 1
    `;
    const result = await query(sql, [sensorId]);
    return (result.rowCount ?? 0) > 0;
  }

  async insertAnomaly(data: any) {
    const sql = `
      INSERT INTO anomalies (sensor_id, reading_id, rule_type, severity, message, zone_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    return query(sql, [
      data.sensor_id,
      data.reading_id,
      data.rule_type,
      data.severity,
      data.message,
      data.zone_id
    ]);
  }

  async insertAlert(data: any) {
    const sql = `
      INSERT INTO alerts (anomaly_id, sensor_id, status, is_suppressed, rule_type, zone_id)
      VALUES ($1, $2, 'open', $3, $4, $5)
      RETURNING *
    `;
    return query(sql, [
      data.anomaly_id,
      data.sensor_id,
      data.is_suppressed,
      data.rule_type,
      data.zone_id
    ]);
  }

  async getLast3Readings(sensorId: number, timestamp: string) {
    const sql = `
      SELECT r.voltage, r.temperature, s.zone_id
        FROM readings r
        LEFT JOIN sensors s on s.id = r.sensor_id
        WHERE r.sensor_id = $1
        AND r.timestamp < $2
        ORDER BY r.timestamp DESC
        LIMIT 3
    `;
    const result = await query(sql, [sensorId, timestamp]);
    return result.rows;
  }

  async getActiveSuppressions(sensorIds: number[]) {
    const sql = `
        SELECT sensor_id
        FROM suppressions
        WHERE sensor_id = ANY($1)
        AND start_time <= NOW()
        AND end_time >= NOW()
    `;
    const result = await query(sql, [sensorIds]);
    return result.rows;
  }

  async getSilentSensors() {
    const sql = `
        SELECT 
        s.id AS sensor_id,
        MAX(r.timestamp) AS last_reading,
        ar.silence_threshold_seconds,
        ar.rule_c_severity,
        s.zone_id
        FROM sensors s
        LEFT JOIN readings r ON s.id = r.sensor_id
        JOIN anomaly_rules ar ON ar.sensor_id = s.id
        GROUP BY s.id, ar.silence_threshold_seconds, ar.rule_c_severity
        HAVING 
        MAX(r.timestamp) IS NULL OR
        MAX(r.timestamp) < NOW() - (ar.silence_threshold_seconds || ' seconds')::INTERVAL
    `;

    const result = await query(sql);
    return result.rows;
    }

    async isSilentAlertOpen(sensorId: number) {
    const sql = `
        SELECT 1
        FROM alerts a
        JOIN anomalies an ON a.anomaly_id = an.id
        WHERE an.sensor_id = $1
        AND an.rule_type = 'C'
        AND a.status = 'open'
        LIMIT 1
    `;
    const result = await query(sql, [sensorId]);
    return ( result.rowCount ?? 0 ) > 0;
    }

    async getAlertsForEscalation() {
    const sql = `
        SELECT 
        a.id AS alert_id,
        a.sensor_id,
        u.id AS supervisor_id
        FROM alerts a
        JOIN anomalies an ON a.anomaly_id = an.id
        JOIN users u ON u.role = 'supervisor'
        WHERE a.status = 'open'
        AND an.severity = 'critical'
        AND a.created_at < NOW() - INTERVAL '5 minutes'
        AND NOT EXISTS (
        SELECT 1 FROM escalation_log el WHERE el.alert_id = a.id
        )
    `;
    const result = await query(sql);
    return result.rows;
    }

    async assignAlert(alertId: number, userId: number) {
    const sql = `
        UPDATE alerts
        SET assigned_to = $2
        WHERE id = $1
    `;
    return query(sql, [alertId, userId]);
    }

    async insertEscalation(data: any) {
    const sql = `
        INSERT INTO escalation_log (alert_id, escalated_to, escalation_reason, created_at)
        VALUES ($1, $2, COALESCE($3, 'Unacknowledged critical alert after 5 minutes'), NOW())
        ON CONFLICT (alert_id) 
        DO UPDATE SET 
            escalated_to = EXCLUDED.escalated_to,
            created_at = NOW(),
            escalation_reason = EXCLUDED.escalation_reason || ' (updated)'
        RETURNING *
    `;
    return query(sql, [data.alert_id, data.escalated_to, data.escalation_reason]);
  }

}