import { AnomalyRepo } from './anomaly.repo';
import { io } from '../../server';
export class AnomalyService {

  private repo: AnomalyRepo;

  constructor(repo: AnomalyRepo) {
    this.repo = repo;
  }

  async processBatch(readings: any[]) {

    readings.sort((a, b) =>
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const sensorIds = [...new Set(readings.map(r => r.sensor_id))];

    const [rules, suppressions] = await Promise.all([
      this.repo.getRulesForSensors(sensorIds),
      this.repo.getActiveSuppressions(sensorIds)
    ]);

    const ruleMap = new Map(rules.map(r => [r.sensor_id, r]));
    const suppressedSet = new Set(suppressions.map(s => s.sensor_id));

    for (const reading of readings) {

      const rule = ruleMap.get(reading.sensor_id);
      if (!rule) continue;

      let anomalies: any[] = [];

      // Rule A
      if (
        (rule.min_voltage && reading.voltage < rule.min_voltage) ||
        (rule.max_voltage && reading.voltage > rule.max_voltage) ||
        (rule.min_temperature && reading.temperature < rule.min_temperature) ||
        (rule.max_temperature && reading.temperature > rule.max_temperature)
      ) {
        anomalies.push({
          rule_type: 'A',
          severity: rule.rule_a_severity,
          message: 'Threshold breach detected'
        });
      }

      // Rule B
      const prevReadings = await this.repo.getLast3Readings( reading.sensor_id, reading.timestamp );

      if (prevReadings.length === 3) {
        const avgVoltage = prevReadings.reduce((s, r) => s + Number(r.voltage), 0) / 3;
        const avgTemp = prevReadings.reduce((s, r) => s + Number(r.temperature), 0) / 3;
        const zone_id = prevReadings[0].zone_id;

        if (avgVoltage > 0 && avgTemp > 0) {
          const voltageChange = Math.abs(reading.voltage - avgVoltage) / avgVoltage * 100;
          const tempChange = Math.abs(reading.temperature - avgTemp) / avgTemp * 100;

          if (
            voltageChange > rule.max_change_percent ||
            tempChange > rule.max_change_percent
          ) {
            anomalies.push({
              rule_type: 'B',
              severity: rule.rule_b_severity,
              message: `Rate spike: V=${voltageChange.toFixed(2)}%, T=${tempChange.toFixed(2)}%`,
              zone_id: zone_id
            });
          }
        }
      }

      const isSuppressed = suppressedSet.has(reading.sensor_id);

      for (const anomaly of anomalies) {
        

        const anomalyRes = await this.repo.insertAnomaly({
          sensor_id: reading.sensor_id,
          reading_id: reading.id,
          rule_type: anomaly.rule_type,
          severity: anomaly.severity,
          message: anomaly.message,
          zone_id: anomaly.zone_id
        });

        const anomalyId = anomalyRes.rows[0].id;
        const zone_id = anomalyRes.rows[0].zone_id;
        const alertRes = await this.repo.insertAlert({
          anomaly_id: anomalyId,
          sensor_id: reading.sensor_id,
          is_suppressed: isSuppressed,
          rule_type: anomalyRes.rows[0].rule_type,
          zone_id: zone_id,
        });
        const alert = alertRes.rows[0];
        const payload = {
        id: alert.id,
        sensor_id: alert.sensor_id,
        anomaly_id: alert.anomaly_id,
        status: alert.status,
        is_suppressed: alert.is_suppressed,
        assigned_to: alert.assigned_to,
        created_at: alert.created_at,
        updated_at: alert.updated_at,
        severity: anomaly.severity, 
        }
        console.log('📡 Emitting alert_created:', payload)
        io.to(`zone_${zone_id}`).emit('alert_created', payload);
      }
    }
  }
}