import { query } from '../../db/query';

export class AlertRepo {

  async getAlerts(user: any, limit = 50, offset = 0) {
    let sql = `
      SELECT a.*, an.rule_type, an.severity
      FROM alerts a
      JOIN anomalies an ON a.anomaly_id = an.id
    `;

    const params: any[] = [];

    if (user.role === 'operator') {
      sql += ` WHERE a.sensor_id IN (
        SELECT id FROM sensors WHERE zone_id = $1
      )`;
      params.push(user.zone_id);
    }

    sql += ` ORDER BY a.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;

    params.push(limit, offset);

    return query(sql, params);
  }

  async getAlertById(alertId: number) {
    const sql = `SELECT * FROM alerts WHERE id = $1`;
    return query(sql, [alertId]);
  }

  async updateAlertStatus(alertId: number, status: string) {
    const sql = `
      UPDATE alerts
      SET status = $1
      WHERE id = $2
      RETURNING *
    `;
    return query(sql, [status, alertId]);
  }

  async insertAuditLog(data: any) {
  const sql = `
    INSERT INTO alert_logs
    (alert_id, from_status, to_status, changed_by, change_reason)
    VALUES ($1, $2, $3, $4, $5)
  `;

  return query(sql, [
    data.alert_id,
    data.from_status,
    data.to_status,
    data.changed_by,
    data.change_reason
  ]);
}
}