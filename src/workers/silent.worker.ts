import { AnomalyRepo } from '../modules/anomalies/anomaly.repo';

const repo = new AnomalyRepo();

setInterval(async () => {
  console.log('\n🔍 RULE C WORKER START ==========');

  try {
    const silentSensors = await repo.getSilentSensors();

    for (const sensor of silentSensors) {

      const alreadyOpen = await repo.isSilentAlertOpen(sensor.sensor_id);

      if (alreadyOpen) continue;

      const isSuppressed = await repo.checkSuppression(sensor.sensor_id);

      // insert anomaly
      const anomalyRes = await repo.insertAnomaly({
        sensor_id: sensor.sensor_id,
        reading_id: null,
        rule_type: 'C',
        severity: sensor.rule_c_severity,
        message: 'Sensor not reporting (silent)',
        zone_id: sensor.zone_id
      });

      const anomalyId = anomalyRes.rows[0].id;

      // insert alert
      await repo.insertAlert({
        anomaly_id: anomalyId,
        sensor_id: sensor.sensor_id,
        is_suppressed: isSuppressed,
        rule_type: anomalyRes.rows[0].rule_type,
        zone_id: anomalyRes.rows[0].zone_id,
      });

      console.log(`🚨 Silent alert created for sensor ${sensor.sensor_id}`);
    }

  } catch (err) {
    console.error('Rule C Worker Error:', err);
  }

}, 10000); // every 10 sec